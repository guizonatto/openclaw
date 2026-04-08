import type { IncomingMessage, ServerResponse } from "node:http";
import type { OpenClawConfig } from "openclaw/plugin-sdk/core";
import { dispatchInboundDirectDmWithRuntime } from "../runtime-api.js";
import { listEvolutionAccountIds, resolveEvolutionAccount } from "./accounts.js";
import { sendEvolutionText } from "./outbound.js";
import { getEvolutionRuntime, patchEvolutionRuntimeState } from "./runtime.js";
import { matchesEvolutionWebhookPath } from "./webhook-auth.js";

export type EvolutionWebhookPayload = {
  event?: string;
  instance?: string;
  data?: {
    key?: {
      remoteJid?: string;
      fromMe?: boolean;
      id?: string;
    };
    pushName?: string;
    message?: {
      conversation?: string;
    };
    messageType?: string;
  };
  key?: {
    remoteJid?: string;
    fromMe?: boolean;
    id?: string;
  };
  pushName?: string;
  message?: {
    conversation?: string;
  };
  messageType?: string;
};

export type NormalizedEvolutionInboundMessage = {
  event: string;
  instanceName: string | null;
  messageId: string | null;
  remoteJid: string | null;
  fromMe: boolean;
  text: string | null;
  pushName: string | null;
  messageType: string | null;
};

const inboundDedupe = new Map<string, number>();
const DEDUPE_TTL_MS = 5 * 60_000;

function getPayloadBody(payload: EvolutionWebhookPayload) {
  return payload.data ?? payload;
}

export function isEvolutionSelfMessage(payload: {
  key?: { fromMe?: boolean };
  data?: { key?: { fromMe?: boolean } };
}): boolean {
  return getPayloadBody(payload as EvolutionWebhookPayload)?.key?.fromMe === true;
}

export function normalizeEvolutionInboundPayload(
  payload: EvolutionWebhookPayload,
): NormalizedEvolutionInboundMessage {
  const body = getPayloadBody(payload);
  return {
    event: payload.event ?? "UNKNOWN",
    instanceName: payload.instance ?? null,
    messageId: body.key?.id ?? null,
    remoteJid: body.key?.remoteJid ?? null,
    fromMe: body.key?.fromMe === true,
    text: body.message?.conversation ?? null,
    pushName: body.pushName ?? null,
    messageType: body.messageType ?? null,
  };
}

function isDuplicateInbound(messageId: string | null): boolean {
  if (!messageId) {
    return false;
  }
  const now = Date.now();
  for (const [key, expiresAt] of inboundDedupe) {
    if (expiresAt <= now) {
      inboundDedupe.delete(key);
    }
  }
  if (inboundDedupe.has(messageId)) {
    return true;
  }
  inboundDedupe.set(messageId, now + DEDUPE_TTL_MS);
  return false;
}

async function readJson(req: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}

function resolveAccountForWebhookPath(pathname: string, cfg: OpenClawConfig) {
  for (const accountId of listEvolutionAccountIds(cfg)) {
    const account = resolveEvolutionAccount(cfg, accountId);
    const instanceName = account.instanceName ?? account.accountId;
    if (
      matchesEvolutionWebhookPath({
        pathname,
        instanceName,
        configuredPath: account.webhookPath,
      })
    ) {
      return account;
    }
  }
  return null;
}

export function createEvolutionWebhookHandler(deps?: {
  loadConfig?: () => OpenClawConfig;
  logInfo?: (message: string) => void;
}) {
  return async function evolutionWebhookHandler(
    req: IncomingMessage,
    res: ServerResponse,
  ): Promise<boolean> {
    if (req.method !== "POST") {
      res.statusCode = 405;
      res.end("method not allowed");
      return true;
    }

    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const runtime = deps
      ? null
      : getEvolutionRuntime();
    const cfg = deps?.loadConfig ? deps.loadConfig() : runtime!.config.loadConfig();
    const logInfo = deps?.logInfo ?? console.log;
    const account = resolveAccountForWebhookPath(url.pathname, cfg);
    if (!account) {
      res.statusCode = 404;
      res.end("unknown evolution webhook path");
      return true;
    }

    try {
      const parsed = (await readJson(req)) as EvolutionWebhookPayload;
      const normalized = normalizeEvolutionInboundPayload(parsed);
      if (normalized.fromMe) {
        res.statusCode = 202;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ ok: true, accepted: false, reason: "fromMe" }));
        return true;
      }
      if (!normalized.remoteJid || !normalized.text) {
        res.statusCode = 202;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ ok: true, accepted: false, reason: "no-message" }));
        return true;
      }
      if (isDuplicateInbound(normalized.messageId)) {
        res.statusCode = 202;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ ok: true, accepted: false, reason: "duplicate" }));
        return true;
      }
      patchEvolutionRuntimeState({
        lastWebhookEvent: normalized.event,
        lastWebhookAt: Date.now(),
        lastInboundMessageId: normalized.messageId,
        lastError: null,
      });

      const deliver = async (payload: any) => {
        const text = payload.text?.trim();
        if (!text) {
          return;
        }
        await sendEvolutionText({
          account,
          to: normalized.remoteJid!,
          text,
        });
      };

      await dispatchInboundDirectDmWithRuntime({
        cfg,
        runtime: runtime!.channel ? runtime! : getEvolutionRuntime(),
        channel: "evolution",
        channelLabel: "Evolution",
        accountId: account.accountId,
        peer: {
          kind: "direct",
          id: normalized.remoteJid,
        },
        senderId: normalized.remoteJid,
        senderAddress: `evolution:${normalized.remoteJid}`,
        recipientAddress: `evolution:${account.instanceName ?? account.accountId}`,
        conversationLabel: normalized.pushName || normalized.remoteJid,
        rawBody: normalized.text,
        messageId: normalized.messageId ?? `${normalized.remoteJid}:${Date.now()}`,
        timestamp: Date.now(),
        provider: "evolution",
        surface: "evolution",
        originatingChannel: "evolution",
        originatingTo: `evolution:${account.instanceName ?? account.accountId}`,
        extraContext: {
          SenderName: normalized.pushName ?? undefined,
          MessageType: normalized.messageType ?? undefined,
        },
        deliver,
        onRecordError: (err: unknown) => {
          patchEvolutionRuntimeState({
            lastError: err instanceof Error ? err.message : String(err),
          });
        },
        onDispatchError: (err: unknown) => {
          patchEvolutionRuntimeState({
            lastError: err instanceof Error ? err.message : String(err),
          });
        },
      });

      logInfo?.(
        `[evolution:${account.accountId}] webhook event=${normalized.event} from=${normalized.remoteJid ?? "unknown"} messageId=${normalized.messageId ?? "none"}`,
      );

      res.statusCode = 202;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: true, accepted: true, event: normalized.event }));
      return true;
    } catch (error) {
      patchEvolutionRuntimeState({
        lastError: error instanceof Error ? error.message : String(error),
      });
      res.statusCode = 400;
      res.setHeader("Content-Type", "application/json");
      res.end(JSON.stringify({ ok: false, error: "invalid evolution webhook payload" }));
      return true;
    }
  };
}
