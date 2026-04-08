import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "discord",
        artifactBasename: "runtime-api.js",
    });
}
export const autoBindSpawnedDiscordSubagent = ((...args) => loadFacadeModule()["autoBindSpawnedDiscordSubagent"](...args));
export const createThreadBindingManager = ((...args) => loadFacadeModule()["createThreadBindingManager"](...args));
export const getThreadBindingManager = ((...args) => loadFacadeModule()["getThreadBindingManager"](...args));
export const listThreadBindingsBySessionKey = ((...args) => loadFacadeModule()["listThreadBindingsBySessionKey"](...args));
export const resolveThreadBindingIdleTimeoutMs = ((...args) => loadFacadeModule()["resolveThreadBindingIdleTimeoutMs"](...args));
export const resolveThreadBindingInactivityExpiresAt = ((...args) => loadFacadeModule()["resolveThreadBindingInactivityExpiresAt"](...args));
export const resolveThreadBindingMaxAgeExpiresAt = ((...args) => loadFacadeModule()["resolveThreadBindingMaxAgeExpiresAt"](...args));
export const resolveThreadBindingMaxAgeMs = ((...args) => loadFacadeModule()["resolveThreadBindingMaxAgeMs"](...args));
export const setThreadBindingIdleTimeoutBySessionKey = ((...args) => loadFacadeModule()["setThreadBindingIdleTimeoutBySessionKey"](...args));
export const setThreadBindingMaxAgeBySessionKey = ((...args) => loadFacadeModule()["setThreadBindingMaxAgeBySessionKey"](...args));
export const unbindThreadBindingsBySessionKey = ((...args) => loadFacadeModule()["unbindThreadBindingsBySessionKey"](...args));
//# sourceMappingURL=discord-thread-bindings.js.map