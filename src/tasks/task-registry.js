import crypto from "node:crypto";
import { getAcpSessionManager } from "../acp/control-plane/manager.js";
import { killSubagentRunAdmin } from "../agents/subagent-control.js";
import { onAgentEvent } from "../infra/agent-events.js";
import { requestHeartbeatNow } from "../infra/heartbeat-wake.js";
import { enqueueSystemEvent } from "../infra/system-events.js";
import { createSubsystemLogger } from "../logging/subsystem.js";
import { parseAgentSessionKey } from "../routing/session-key.js";
import { normalizeDeliveryContext } from "../utils/delivery-context.js";
import { isDeliverableMessageChannel } from "../utils/message-channel.js";
import { getTaskRegistryHooks, getTaskRegistryStore, resetTaskRegistryRuntimeForTests, } from "./task-registry.store.js";
const log = createSubsystemLogger("tasks/registry");
const tasks = new Map();
const taskIdsByRunId = new Map();
const tasksWithPendingDelivery = new Set();
let listenerStarted = false;
let listenerStop = null;
let restoreAttempted = false;
let deliveryRuntimePromise = null;
function cloneTaskRecord(record) {
    return {
        ...record,
        ...(record.requesterOrigin ? { requesterOrigin: { ...record.requesterOrigin } } : {}),
        ...(record.recentEvents
            ? { recentEvents: record.recentEvents.map((event) => ({ ...event })) }
            : {}),
    };
}
function snapshotTaskRecords(source) {
    return [...source.values()].map((record) => cloneTaskRecord(record));
}
function emitTaskRegistryHookEvent(createEvent) {
    const hooks = getTaskRegistryHooks();
    if (!hooks?.onEvent) {
        return;
    }
    try {
        hooks.onEvent(createEvent());
    }
    catch (error) {
        log.warn("Task registry hook failed", {
            event: "task-registry",
            error,
        });
    }
}
function persistTaskRegistry() {
    getTaskRegistryStore().saveSnapshot(tasks);
}
function ensureDeliveryStatus(requesterSessionKey) {
    return requesterSessionKey.trim() ? "pending" : "parent_missing";
}
function ensureNotifyPolicy(params) {
    if (params.notifyPolicy) {
        return params.notifyPolicy;
    }
    const deliveryStatus = params.deliveryStatus ?? ensureDeliveryStatus(params.requesterSessionKey);
    return deliveryStatus === "not_applicable" ? "silent" : "done_only";
}
function normalizeTaskSummary(value) {
    const normalized = value?.replace(/\s+/g, " ").trim();
    return normalized || undefined;
}
const TASK_RECENT_EVENT_LIMIT = 12;
function appendTaskEvent(current, event) {
    const summary = normalizeTaskSummary(event.summary);
    const nextEvent = {
        at: event.at,
        kind: event.kind,
        ...(summary ? { summary } : {}),
    };
    const previous = current.recentEvents ?? [];
    const merged = [...previous, nextEvent];
    return merged.slice(-TASK_RECENT_EVENT_LIMIT);
}
function loadTaskRegistryDeliveryRuntime() {
    deliveryRuntimePromise ??= import("./task-registry-delivery-runtime.js");
    return deliveryRuntimePromise;
}
function addRunIdIndex(taskId, runId) {
    const trimmed = runId?.trim();
    if (!trimmed) {
        return;
    }
    let ids = taskIdsByRunId.get(trimmed);
    if (!ids) {
        ids = new Set();
        taskIdsByRunId.set(trimmed, ids);
    }
    ids.add(taskId);
}
function rebuildRunIdIndex() {
    taskIdsByRunId.clear();
    for (const [taskId, task] of tasks.entries()) {
        addRunIdIndex(taskId, task.runId);
    }
}
function getTasksByRunId(runId) {
    const ids = taskIdsByRunId.get(runId.trim());
    if (!ids || ids.size === 0) {
        return [];
    }
    return [...ids]
        .map((taskId) => tasks.get(taskId))
        .filter((task) => Boolean(task));
}
function taskLookupPriority(task) {
    const sourcePriority = task.source === "sessions_spawn" ? 0 : task.source === "background_cli" ? 1 : 2;
    const runtimePriority = task.runtime === "cli" ? 1 : 0;
    return sourcePriority * 10 + runtimePriority;
}
function pickPreferredRunIdTask(matches) {
    return [...matches].toSorted((left, right) => {
        const priorityDiff = taskLookupPriority(left) - taskLookupPriority(right);
        if (priorityDiff !== 0) {
            return priorityDiff;
        }
        return left.createdAt - right.createdAt;
    })[0];
}
function normalizeComparableText(value) {
    return value?.trim() ?? "";
}
function findExistingTaskForCreate(params) {
    const runId = params.runId?.trim();
    const exact = runId
        ? getTasksByRunId(runId).find((task) => task.source === params.source &&
            task.runtime === params.runtime &&
            normalizeComparableText(task.requesterSessionKey) ===
                normalizeComparableText(params.requesterSessionKey) &&
            normalizeComparableText(task.childSessionKey) ===
                normalizeComparableText(params.childSessionKey) &&
            normalizeComparableText(task.bindingTargetKind) ===
                normalizeComparableText(params.bindingTargetKind) &&
            normalizeComparableText(task.label) === normalizeComparableText(params.label) &&
            normalizeComparableText(task.task) === normalizeComparableText(params.task))
        : undefined;
    if (exact) {
        return exact;
    }
    if (!runId || params.runtime !== "acp") {
        return undefined;
    }
    const siblingMatches = getTasksByRunId(runId).filter((task) => task.runtime === params.runtime &&
        normalizeComparableText(task.requesterSessionKey) ===
            normalizeComparableText(params.requesterSessionKey) &&
        normalizeComparableText(task.childSessionKey) ===
            normalizeComparableText(params.childSessionKey));
    if (siblingMatches.length === 0) {
        return undefined;
    }
    return pickPreferredRunIdTask(siblingMatches);
}
function sourceUpgradePriority(source) {
    return source === "sessions_spawn" ? 0 : source === "background_cli" ? 1 : 2;
}
function mergeExistingTaskForCreate(existing, params) {
    const patch = {};
    if (sourceUpgradePriority(params.source) < sourceUpgradePriority(existing.source)) {
        patch.source = params.source;
    }
    const requesterOrigin = normalizeDeliveryContext(params.requesterOrigin);
    if (requesterOrigin && !existing.requesterOrigin) {
        patch.requesterOrigin = requesterOrigin;
    }
    if (params.bindingTargetKind && !existing.bindingTargetKind) {
        patch.bindingTargetKind = params.bindingTargetKind;
    }
    if (params.label?.trim() && !existing.label?.trim()) {
        patch.label = params.label.trim();
    }
    if (params.streamLogPath?.trim() && !existing.streamLogPath?.trim()) {
        patch.streamLogPath = params.streamLogPath.trim();
    }
    if (params.source === "sessions_spawn" && existing.source !== "sessions_spawn") {
        patch.task = params.task;
    }
    if (params.deliveryStatus === "pending" && existing.deliveryStatus !== "delivered") {
        patch.deliveryStatus = "pending";
    }
    const notifyPolicy = ensureNotifyPolicy({
        notifyPolicy: params.notifyPolicy,
        deliveryStatus: params.deliveryStatus,
        requesterSessionKey: existing.requesterSessionKey,
    });
    if (notifyPolicy !== existing.notifyPolicy && existing.notifyPolicy === "silent") {
        patch.notifyPolicy = notifyPolicy;
    }
    if (Object.keys(patch).length === 0) {
        return cloneTaskRecord(existing);
    }
    return updateTask(existing.taskId, patch) ?? cloneTaskRecord(existing);
}
function taskTerminalDeliveryIdempotencyKey(task) {
    return `task-terminal:${task.taskId}:${task.status}`;
}
function restoreTaskRegistryOnce() {
    if (restoreAttempted) {
        return;
    }
    restoreAttempted = true;
    try {
        const restored = getTaskRegistryStore().loadSnapshot();
        if (restored.size === 0) {
            return;
        }
        for (const [taskId, task] of restored.entries()) {
            tasks.set(taskId, task);
        }
        rebuildRunIdIndex();
        emitTaskRegistryHookEvent(() => ({
            kind: "restored",
            tasks: snapshotTaskRecords(tasks),
        }));
    }
    catch (error) {
        log.warn("Failed to restore task registry", { error });
    }
}
export function ensureTaskRegistryReady() {
    restoreTaskRegistryOnce();
    ensureListener();
}
function updateTask(taskId, patch) {
    const current = tasks.get(taskId);
    if (!current) {
        return null;
    }
    const next = { ...current, ...patch };
    tasks.set(taskId, next);
    if (patch.runId && patch.runId !== current.runId) {
        rebuildRunIdIndex();
    }
    persistTaskRegistry();
    emitTaskRegistryHookEvent(() => ({
        kind: "upserted",
        task: cloneTaskRecord(next),
        previous: cloneTaskRecord(current),
    }));
    return cloneTaskRecord(next);
}
function formatTaskTerminalEvent(task) {
    // User-facing task notifications stay intentionally terse. Detailed runtime chatter lives
    // in task metadata for inspection, not in the default channel ping.
    const title = task.label?.trim() ||
        (task.runtime === "acp"
            ? "ACP background task"
            : task.runtime === "subagent"
                ? "Subagent task"
                : task.task.trim() || "Background task");
    const runLabel = task.runId ? ` (run ${task.runId.slice(0, 8)})` : "";
    const summary = task.terminalSummary?.trim();
    if (task.status === "done") {
        return summary
            ? `Background task done: ${title}${runLabel}. ${summary}`
            : `Background task done: ${title}${runLabel}.`;
    }
    if (task.status === "timed_out") {
        return `Background task timed out: ${title}${runLabel}.`;
    }
    if (task.status === "lost") {
        return `Background task lost: ${title}${runLabel}. ${task.error ?? "Backing session disappeared."}`;
    }
    if (task.status === "cancelled") {
        return `Background task cancelled: ${title}${runLabel}.`;
    }
    const error = task.error?.trim();
    return error
        ? `Background task failed: ${title}${runLabel}. ${error}`
        : `Background task failed: ${title}${runLabel}.`;
}
function canDeliverTaskToRequesterOrigin(task) {
    const origin = normalizeDeliveryContext(task.requesterOrigin);
    const channel = origin?.channel?.trim();
    const to = origin?.to?.trim();
    return Boolean(channel && to && isDeliverableMessageChannel(channel));
}
function queueTaskSystemEvent(task, text) {
    const requesterSessionKey = task.requesterSessionKey.trim();
    if (!requesterSessionKey) {
        return false;
    }
    enqueueSystemEvent(text, {
        sessionKey: requesterSessionKey,
        contextKey: `task:${task.taskId}`,
        deliveryContext: task.requesterOrigin,
    });
    requestHeartbeatNow({
        reason: "background-task",
        sessionKey: requesterSessionKey,
    });
    return true;
}
function formatTaskStateChangeEvent(task, event) {
    const title = task.label?.trim() ||
        (task.runtime === "acp"
            ? "ACP background task"
            : task.runtime === "subagent"
                ? "Subagent task"
                : task.task.trim() || "Background task");
    if (event.kind === "running") {
        return `Background task started: ${title}.`;
    }
    if (event.kind === "progress") {
        return event.summary ? `Background task update: ${title}. ${event.summary}` : null;
    }
    return null;
}
function shouldAutoDeliverTaskUpdate(task) {
    if (task.notifyPolicy === "silent") {
        return false;
    }
    if (task.runtime === "subagent" && task.status !== "cancelled") {
        return false;
    }
    if (task.status !== "done" &&
        task.status !== "failed" &&
        task.status !== "timed_out" &&
        task.status !== "lost" &&
        task.status !== "cancelled") {
        return false;
    }
    return task.deliveryStatus === "pending";
}
function shouldAutoDeliverTaskStateChange(task) {
    return (task.notifyPolicy === "state_changes" &&
        task.deliveryStatus === "pending" &&
        task.status !== "done" &&
        task.status !== "failed" &&
        task.status !== "timed_out" &&
        task.status !== "lost" &&
        task.status !== "cancelled");
}
function shouldSuppressDuplicateTerminalDelivery(task) {
    if (task.runtime !== "acp" || !task.runId?.trim()) {
        return false;
    }
    const preferred = pickPreferredRunIdTask(getTasksByRunId(task.runId));
    return Boolean(preferred && preferred.taskId !== task.taskId);
}
export async function maybeDeliverTaskTerminalUpdate(taskId) {
    ensureTaskRegistryReady();
    const current = tasks.get(taskId);
    if (!current || !shouldAutoDeliverTaskUpdate(current)) {
        return current ? cloneTaskRecord(current) : null;
    }
    if (tasksWithPendingDelivery.has(taskId)) {
        return cloneTaskRecord(current);
    }
    tasksWithPendingDelivery.add(taskId);
    try {
        const latest = tasks.get(taskId);
        if (!latest || !shouldAutoDeliverTaskUpdate(latest)) {
            return latest ? cloneTaskRecord(latest) : null;
        }
        if (shouldSuppressDuplicateTerminalDelivery(latest)) {
            return updateTask(taskId, {
                deliveryStatus: "not_applicable",
                lastEventAt: Date.now(),
            });
        }
        if (!latest.requesterSessionKey.trim()) {
            return updateTask(taskId, {
                deliveryStatus: "parent_missing",
                lastEventAt: Date.now(),
            });
        }
        const eventText = formatTaskTerminalEvent(latest);
        if (!canDeliverTaskToRequesterOrigin(latest)) {
            try {
                queueTaskSystemEvent(latest, eventText);
                return updateTask(taskId, {
                    deliveryStatus: "session_queued",
                    lastEventAt: Date.now(),
                });
            }
            catch (error) {
                log.warn("Failed to queue background task session delivery", {
                    taskId,
                    requesterSessionKey: latest.requesterSessionKey,
                    error,
                });
                return updateTask(taskId, {
                    deliveryStatus: "failed",
                    lastEventAt: Date.now(),
                });
            }
        }
        try {
            const { sendMessage } = await loadTaskRegistryDeliveryRuntime();
            const origin = normalizeDeliveryContext(latest.requesterOrigin);
            const requesterAgentId = parseAgentSessionKey(latest.requesterSessionKey)?.agentId;
            await sendMessage({
                channel: origin?.channel,
                to: origin?.to ?? "",
                accountId: origin?.accountId,
                threadId: origin?.threadId,
                content: eventText,
                agentId: requesterAgentId,
                idempotencyKey: taskTerminalDeliveryIdempotencyKey(latest),
                mirror: {
                    sessionKey: latest.requesterSessionKey,
                    agentId: requesterAgentId,
                    idempotencyKey: taskTerminalDeliveryIdempotencyKey(latest),
                },
            });
            return updateTask(taskId, {
                deliveryStatus: "delivered",
                lastEventAt: Date.now(),
            });
        }
        catch (error) {
            log.warn("Failed to deliver background task update", {
                taskId,
                requesterSessionKey: latest.requesterSessionKey,
                requesterOrigin: latest.requesterOrigin,
                error,
            });
            try {
                queueTaskSystemEvent(latest, eventText);
            }
            catch (fallbackError) {
                log.warn("Failed to queue background task fallback event", {
                    taskId,
                    requesterSessionKey: latest.requesterSessionKey,
                    error: fallbackError,
                });
            }
            return updateTask(taskId, {
                deliveryStatus: "failed",
                lastEventAt: Date.now(),
            });
        }
    }
    finally {
        tasksWithPendingDelivery.delete(taskId);
    }
}
export async function maybeDeliverTaskStateChangeUpdate(taskId) {
    ensureTaskRegistryReady();
    const current = tasks.get(taskId);
    if (!current || !shouldAutoDeliverTaskStateChange(current)) {
        return current ? cloneTaskRecord(current) : null;
    }
    const latestEvent = current.recentEvents?.at(-1);
    if (!latestEvent || (current.lastNotifiedEventAt ?? 0) >= latestEvent.at) {
        return cloneTaskRecord(current);
    }
    const eventText = formatTaskStateChangeEvent(current, latestEvent);
    if (!eventText) {
        return cloneTaskRecord(current);
    }
    try {
        if (!canDeliverTaskToRequesterOrigin(current)) {
            queueTaskSystemEvent(current, eventText);
            return updateTask(taskId, {
                lastNotifiedEventAt: latestEvent.at,
                lastEventAt: Date.now(),
            });
        }
        const { sendMessage } = await loadTaskRegistryDeliveryRuntime();
        const origin = normalizeDeliveryContext(current.requesterOrigin);
        const requesterAgentId = parseAgentSessionKey(current.requesterSessionKey)?.agentId;
        await sendMessage({
            channel: origin?.channel,
            to: origin?.to ?? "",
            accountId: origin?.accountId,
            threadId: origin?.threadId,
            content: eventText,
            agentId: requesterAgentId,
            idempotencyKey: `task-event:${current.taskId}:${latestEvent.at}:${latestEvent.kind}`,
            mirror: {
                sessionKey: current.requesterSessionKey,
                agentId: requesterAgentId,
                idempotencyKey: `task-event:${current.taskId}:${latestEvent.at}:${latestEvent.kind}`,
            },
        });
        return updateTask(taskId, {
            lastNotifiedEventAt: latestEvent.at,
            lastEventAt: Date.now(),
        });
    }
    catch (error) {
        log.warn("Failed to deliver background task state change", {
            taskId,
            requesterSessionKey: current.requesterSessionKey,
            error,
        });
        return cloneTaskRecord(current);
    }
}
export function updateTaskRecordById(taskId, patch) {
    ensureTaskRegistryReady();
    return updateTask(taskId, patch);
}
function updateTasksByRunId(runId, patch) {
    const ids = taskIdsByRunId.get(runId.trim());
    if (!ids || ids.size === 0) {
        return [];
    }
    const updated = [];
    for (const taskId of ids) {
        const task = updateTask(taskId, patch);
        if (task) {
            updated.push(task);
        }
    }
    return updated;
}
function ensureListener() {
    if (listenerStarted) {
        return;
    }
    listenerStarted = true;
    listenerStop = onAgentEvent((evt) => {
        restoreTaskRegistryOnce();
        const ids = taskIdsByRunId.get(evt.runId);
        if (!ids || ids.size === 0) {
            return;
        }
        const now = evt.ts || Date.now();
        for (const taskId of ids) {
            const current = tasks.get(taskId);
            if (!current) {
                continue;
            }
            const patch = {
                lastEventAt: now,
            };
            if (evt.stream === "lifecycle") {
                const phase = typeof evt.data?.phase === "string" ? evt.data.phase : undefined;
                const startedAt = typeof evt.data?.startedAt === "number" ? evt.data.startedAt : current.startedAt;
                const endedAt = typeof evt.data?.endedAt === "number" ? evt.data.endedAt : undefined;
                if (startedAt) {
                    patch.startedAt = startedAt;
                }
                if (phase === "start") {
                    patch.status = "running";
                }
                else if (phase === "end") {
                    patch.status = evt.data?.aborted === true ? "timed_out" : "done";
                    patch.endedAt = endedAt ?? now;
                }
                else if (phase === "error") {
                    patch.status = "failed";
                    patch.endedAt = endedAt ?? now;
                    patch.error = typeof evt.data?.error === "string" ? evt.data.error : current.error;
                }
            }
            else if (evt.stream === "error") {
                patch.error = typeof evt.data?.error === "string" ? evt.data.error : current.error;
            }
            if (patch.status && patch.status !== current.status) {
                patch.recentEvents = appendTaskEvent(current, {
                    at: now,
                    kind: patch.status,
                    summary: patch.status === "failed"
                        ? (patch.error ?? current.error)
                        : patch.status === "done"
                            ? current.terminalSummary
                            : undefined,
                });
            }
            const updated = updateTask(taskId, patch);
            if (updated) {
                void maybeDeliverTaskStateChangeUpdate(taskId);
                void maybeDeliverTaskTerminalUpdate(taskId);
            }
        }
    });
}
export function createTaskRecord(params) {
    ensureTaskRegistryReady();
    const existing = findExistingTaskForCreate(params);
    if (existing) {
        return mergeExistingTaskForCreate(existing, params);
    }
    const now = Date.now();
    const taskId = crypto.randomUUID();
    const status = params.status ?? "accepted";
    const deliveryStatus = params.deliveryStatus ?? ensureDeliveryStatus(params.requesterSessionKey);
    const notifyPolicy = ensureNotifyPolicy({
        notifyPolicy: params.notifyPolicy,
        deliveryStatus,
        requesterSessionKey: params.requesterSessionKey,
    });
    const lastEventAt = params.lastEventAt ?? params.startedAt ?? now;
    const record = {
        taskId,
        source: params.source,
        runtime: params.runtime,
        requesterSessionKey: params.requesterSessionKey,
        requesterOrigin: normalizeDeliveryContext(params.requesterOrigin),
        childSessionKey: params.childSessionKey,
        runId: params.runId?.trim() || undefined,
        bindingTargetKind: params.bindingTargetKind,
        label: params.label?.trim() || undefined,
        task: params.task,
        status,
        deliveryStatus,
        notifyPolicy,
        createdAt: now,
        startedAt: params.startedAt,
        lastEventAt,
        progressSummary: normalizeTaskSummary(params.progressSummary),
        terminalSummary: normalizeTaskSummary(params.terminalSummary),
        recentEvents: appendTaskEvent({
            taskId,
            source: params.source,
            runtime: params.runtime,
            requesterSessionKey: params.requesterSessionKey,
            task: params.task,
            status,
            deliveryStatus,
            notifyPolicy,
            createdAt: now,
        }, {
            at: lastEventAt,
            kind: status,
        }),
        transcriptPath: params.transcriptPath,
        streamLogPath: params.streamLogPath,
        backend: params.backend,
        agentSessionId: params.agentSessionId,
        backendSessionId: params.backendSessionId,
    };
    tasks.set(taskId, record);
    addRunIdIndex(taskId, record.runId);
    persistTaskRegistry();
    emitTaskRegistryHookEvent(() => ({
        kind: "upserted",
        task: cloneTaskRecord(record),
    }));
    return cloneTaskRecord(record);
}
export function updateTaskStateByRunId(params) {
    ensureTaskRegistryReady();
    const ids = taskIdsByRunId.get(params.runId.trim());
    if (!ids || ids.size === 0) {
        return [];
    }
    const updated = [];
    for (const taskId of ids) {
        const current = tasks.get(taskId);
        if (!current) {
            continue;
        }
        const patch = {};
        const nextStatus = params.status ?? current.status;
        const eventAt = params.lastEventAt ?? params.endedAt ?? Date.now();
        if (params.status) {
            patch.status = params.status;
        }
        if (params.startedAt != null) {
            patch.startedAt = params.startedAt;
        }
        if (params.endedAt != null) {
            patch.endedAt = params.endedAt;
        }
        if (params.lastEventAt != null) {
            patch.lastEventAt = params.lastEventAt;
        }
        if (params.error !== undefined) {
            patch.error = params.error;
        }
        if (params.progressSummary !== undefined) {
            patch.progressSummary = normalizeTaskSummary(params.progressSummary);
        }
        if (params.terminalSummary !== undefined) {
            patch.terminalSummary = normalizeTaskSummary(params.terminalSummary);
        }
        const eventSummary = normalizeTaskSummary(params.eventSummary) ??
            (nextStatus === "failed"
                ? normalizeTaskSummary(params.error ?? current.error)
                : nextStatus === "done"
                    ? normalizeTaskSummary(params.terminalSummary ?? current.terminalSummary)
                    : undefined);
        const shouldAppendEvent = (params.status && params.status !== current.status) ||
            Boolean(normalizeTaskSummary(params.eventSummary));
        if (shouldAppendEvent) {
            patch.recentEvents = appendTaskEvent(current, {
                at: eventAt,
                kind: params.status && params.status !== current.status ? params.status : "progress",
                summary: eventSummary,
            });
        }
        const task = updateTask(taskId, patch);
        if (task) {
            updated.push(task);
        }
    }
    for (const task of updated) {
        void maybeDeliverTaskStateChangeUpdate(task.taskId);
        void maybeDeliverTaskTerminalUpdate(task.taskId);
    }
    return updated;
}
export function updateTaskDeliveryByRunId(params) {
    ensureTaskRegistryReady();
    return updateTasksByRunId(params.runId, {
        deliveryStatus: params.deliveryStatus,
    });
}
export function updateTaskNotifyPolicyById(params) {
    ensureTaskRegistryReady();
    return updateTask(params.taskId, {
        notifyPolicy: params.notifyPolicy,
        lastEventAt: Date.now(),
    });
}
export async function cancelTaskById(params) {
    ensureTaskRegistryReady();
    const task = tasks.get(params.taskId.trim());
    if (!task) {
        return { found: false, cancelled: false, reason: "Task not found." };
    }
    if (task.status === "done" ||
        task.status === "failed" ||
        task.status === "timed_out" ||
        task.status === "lost" ||
        task.status === "cancelled") {
        return {
            found: true,
            cancelled: false,
            reason: "Task is already terminal.",
            task: cloneTaskRecord(task),
        };
    }
    const childSessionKey = task.childSessionKey?.trim();
    if (!childSessionKey) {
        return {
            found: true,
            cancelled: false,
            reason: "Task has no cancellable child session.",
            task: cloneTaskRecord(task),
        };
    }
    try {
        if (task.runtime === "acp") {
            await getAcpSessionManager().cancelSession({
                cfg: params.cfg,
                sessionKey: childSessionKey,
                reason: "task-cancel",
            });
        }
        else if (task.runtime === "subagent") {
            const result = await killSubagentRunAdmin({
                cfg: params.cfg,
                sessionKey: childSessionKey,
            });
            if (!result.found || !result.killed) {
                return {
                    found: true,
                    cancelled: false,
                    reason: result.found ? "Subagent was not running." : "Subagent task not found.",
                    task: cloneTaskRecord(task),
                };
            }
        }
        else {
            return {
                found: true,
                cancelled: false,
                reason: "Task runtime does not support cancellation yet.",
                task: cloneTaskRecord(task),
            };
        }
        const updated = updateTask(task.taskId, {
            status: "cancelled",
            endedAt: Date.now(),
            lastEventAt: Date.now(),
            error: "Cancelled by operator.",
            recentEvents: appendTaskEvent(task, {
                at: Date.now(),
                kind: "cancelled",
                summary: "Cancelled by operator.",
            }),
        });
        if (updated) {
            void maybeDeliverTaskTerminalUpdate(updated.taskId);
        }
        return {
            found: true,
            cancelled: true,
            task: updated ?? cloneTaskRecord(task),
        };
    }
    catch (error) {
        return {
            found: true,
            cancelled: false,
            reason: error instanceof Error ? error.message : String(error),
            task: cloneTaskRecord(task),
        };
    }
}
export function listTaskRecords() {
    ensureTaskRegistryReady();
    return [...tasks.values()]
        .map((task) => cloneTaskRecord(task))
        .toSorted((a, b) => b.createdAt - a.createdAt);
}
export function getTaskRegistrySnapshot() {
    return {
        tasks: listTaskRecords(),
    };
}
export function getTaskById(taskId) {
    ensureTaskRegistryReady();
    const task = tasks.get(taskId.trim());
    return task ? cloneTaskRecord(task) : undefined;
}
export function findTaskByRunId(runId) {
    ensureTaskRegistryReady();
    const task = pickPreferredRunIdTask(getTasksByRunId(runId));
    return task ? cloneTaskRecord(task) : undefined;
}
export function findLatestTaskForSessionKey(sessionKey) {
    const key = sessionKey.trim();
    if (!key) {
        return undefined;
    }
    return listTaskRecords().find((task) => task.childSessionKey === key || task.requesterSessionKey === key);
}
export function resolveTaskForLookupToken(token) {
    const lookup = token.trim();
    if (!lookup) {
        return undefined;
    }
    return getTaskById(lookup) ?? findTaskByRunId(lookup) ?? findLatestTaskForSessionKey(lookup);
}
export function deleteTaskRecordById(taskId) {
    ensureTaskRegistryReady();
    const current = tasks.get(taskId);
    if (!current) {
        return false;
    }
    tasks.delete(taskId);
    rebuildRunIdIndex();
    persistTaskRegistry();
    emitTaskRegistryHookEvent(() => ({
        kind: "deleted",
        taskId: current.taskId,
        previous: cloneTaskRecord(current),
    }));
    return true;
}
export function resetTaskRegistryForTests(opts) {
    tasks.clear();
    taskIdsByRunId.clear();
    restoreAttempted = false;
    resetTaskRegistryRuntimeForTests();
    if (listenerStop) {
        listenerStop();
        listenerStop = null;
    }
    listenerStarted = false;
    if (opts?.persist !== false) {
        persistTaskRegistry();
    }
}
//# sourceMappingURL=task-registry.js.map