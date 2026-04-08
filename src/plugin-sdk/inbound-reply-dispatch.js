import { withReplyDispatcher } from "../auto-reply/dispatch.js";
import { dispatchReplyFromConfig, } from "../auto-reply/reply/dispatch-from-config.js";
import { createChannelReplyPipeline } from "./channel-reply-pipeline.js";
import { createNormalizedOutboundDeliverer } from "./reply-payload.js";
/** Run `dispatchReplyFromConfig` with a dispatcher that always gets its settled callback. */
export async function dispatchReplyFromConfigWithSettledDispatcher(params) {
    return await withReplyDispatcher({
        dispatcher: params.dispatcher,
        onSettled: params.onSettled,
        run: () => dispatchReplyFromConfig({
            ctx: params.ctxPayload,
            cfg: params.cfg,
            dispatcher: params.dispatcher,
            replyOptions: params.replyOptions,
            configOverride: params.configOverride,
        }),
    });
}
/** Assemble the common inbound reply dispatch dependencies for a resolved route. */
export function buildInboundReplyDispatchBase(params) {
    return {
        cfg: params.cfg,
        channel: params.channel,
        accountId: params.accountId,
        agentId: params.route.agentId,
        routeSessionKey: params.route.sessionKey,
        storePath: params.storePath,
        ctxPayload: params.ctxPayload,
        recordInboundSession: params.core.channel.session.recordInboundSession,
        dispatchReplyWithBufferedBlockDispatcher: params.core.channel.reply.dispatchReplyWithBufferedBlockDispatcher,
    };
}
/** Resolve the shared dispatch base and immediately record + dispatch one inbound reply turn. */
export async function dispatchInboundReplyWithBase(params) {
    const dispatchBase = buildInboundReplyDispatchBase(params);
    await recordInboundSessionAndDispatchReply({
        ...dispatchBase,
        deliver: params.deliver,
        onRecordError: params.onRecordError,
        onDispatchError: params.onDispatchError,
        replyOptions: params.replyOptions,
    });
}
/** Record the inbound session first, then dispatch the reply using normalized outbound delivery. */
export async function recordInboundSessionAndDispatchReply(params) {
    await params.recordInboundSession({
        storePath: params.storePath,
        sessionKey: params.ctxPayload.SessionKey ?? params.routeSessionKey,
        ctx: params.ctxPayload,
        onRecordError: params.onRecordError,
    });
    const { onModelSelected, ...replyPipeline } = createChannelReplyPipeline({
        cfg: params.cfg,
        agentId: params.agentId,
        channel: params.channel,
        accountId: params.accountId,
    });
    const deliver = createNormalizedOutboundDeliverer(params.deliver);
    await params.dispatchReplyWithBufferedBlockDispatcher({
        ctx: params.ctxPayload,
        cfg: params.cfg,
        dispatcherOptions: {
            ...replyPipeline,
            deliver,
            onError: params.onDispatchError,
        },
        replyOptions: {
            ...params.replyOptions,
            onModelSelected,
        },
    });
}
//# sourceMappingURL=inbound-reply-dispatch.js.map