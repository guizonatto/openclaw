import { resolveEnvelopeFormatOptions } from "../auto-reply/envelope.js";
import { readSessionUpdatedAt, resolveStorePath } from "../config/sessions.js";
export function resolveInboundSessionEnvelopeContext(params) {
    const storePath = resolveStorePath(params.cfg.session?.store, {
        agentId: params.agentId,
    });
    return {
        storePath,
        envelopeOptions: resolveEnvelopeFormatOptions(params.cfg),
        previousTimestamp: readSessionUpdatedAt({
            storePath,
            sessionKey: params.sessionKey,
        }),
    };
}
//# sourceMappingURL=session-envelope.js.map