/** Create an envelope formatter bound to one resolved route and session store. */
export function createInboundEnvelopeBuilder(params) {
    const storePath = params.resolveStorePath(params.sessionStore, {
        agentId: params.route.agentId,
    });
    const envelopeOptions = params.resolveEnvelopeFormatOptions(params.cfg);
    return (input) => {
        const previousTimestamp = params.readSessionUpdatedAt({
            storePath,
            sessionKey: params.route.sessionKey,
        });
        const body = params.formatAgentEnvelope({
            channel: input.channel,
            from: input.from,
            timestamp: input.timestamp,
            previousTimestamp,
            envelope: envelopeOptions,
            body: input.body,
        });
        return { storePath, body };
    };
}
/** Resolve a route first, then return both the route and a formatter for future inbound messages. */
export function resolveInboundRouteEnvelopeBuilder(params) {
    const route = params.resolveAgentRoute({
        cfg: params.cfg,
        channel: params.channel,
        accountId: params.accountId,
        peer: params.peer,
    });
    const buildEnvelope = createInboundEnvelopeBuilder({
        cfg: params.cfg,
        route,
        sessionStore: params.sessionStore,
        resolveStorePath: params.resolveStorePath,
        readSessionUpdatedAt: params.readSessionUpdatedAt,
        resolveEnvelopeFormatOptions: params.resolveEnvelopeFormatOptions,
        formatAgentEnvelope: params.formatAgentEnvelope,
    });
    return { route, buildEnvelope };
}
/** Runtime-driven variant of inbound envelope resolution for plugins that already expose grouped helpers. */
export function resolveInboundRouteEnvelopeBuilderWithRuntime(params) {
    return resolveInboundRouteEnvelopeBuilder({
        cfg: params.cfg,
        channel: params.channel,
        accountId: params.accountId,
        peer: params.peer,
        resolveAgentRoute: (routeParams) => params.runtime.routing.resolveAgentRoute(routeParams),
        sessionStore: params.sessionStore,
        resolveStorePath: params.runtime.session.resolveStorePath,
        readSessionUpdatedAt: params.runtime.session.readSessionUpdatedAt,
        resolveEnvelopeFormatOptions: params.runtime.reply.resolveEnvelopeFormatOptions,
        formatAgentEnvelope: params.runtime.reply.formatAgentEnvelope,
    });
}
//# sourceMappingURL=inbound-envelope.js.map