import { hasControlCommand } from "../auto-reply/command-detection.js";
import { createInboundDebouncer, resolveInboundDebounceMs, } from "../auto-reply/inbound-debounce.js";
export function shouldDebounceTextInbound(params) {
    if (params.allowDebounce === false) {
        return false;
    }
    if (params.hasMedia) {
        return false;
    }
    const text = params.text?.trim() ?? "";
    if (!text) {
        return false;
    }
    return !hasControlCommand(text, params.cfg, params.commandOptions);
}
export function createChannelInboundDebouncer(params) {
    const debounceMs = resolveInboundDebounceMs({
        cfg: params.cfg,
        channel: params.channel,
        overrideMs: params.debounceMsOverride,
    });
    const { cfg: _cfg, channel: _channel, debounceMsOverride: _override, ...rest } = params;
    const debouncer = createInboundDebouncer({
        debounceMs,
        ...rest,
    });
    return { debounceMs, debouncer };
}
//# sourceMappingURL=inbound-debounce-policy.js.map