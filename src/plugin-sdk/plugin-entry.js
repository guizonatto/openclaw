import { emptyPluginConfigSchema } from "../plugins/config-schema.js";
export { emptyPluginConfigSchema } from "../plugins/config-schema.js";
/** Resolve either a concrete config schema or a lazy schema factory. */
function resolvePluginConfigSchema(configSchema = emptyPluginConfigSchema) {
    return typeof configSchema === "function" ? configSchema() : configSchema;
}
/**
 * Canonical entry helper for non-channel plugins.
 *
 * Use this for provider, tool, command, service, memory, and context-engine
 * plugins. Channel plugins should use `defineChannelPluginEntry(...)` from
 * `openclaw/plugin-sdk/core` so they inherit the channel capability wiring.
 */
export function definePluginEntry({ id, name, description, kind, configSchema = emptyPluginConfigSchema, register, }) {
    return {
        id,
        name,
        description,
        ...(kind ? { kind } : {}),
        configSchema: resolvePluginConfigSchema(configSchema),
        register,
    };
}
//# sourceMappingURL=plugin-entry.js.map