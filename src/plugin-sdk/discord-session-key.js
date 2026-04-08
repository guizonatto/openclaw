import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "discord",
        artifactBasename: "session-key-api.js",
    });
}
export const normalizeExplicitDiscordSessionKey = ((...args) => loadFacadeModule()["normalizeExplicitDiscordSessionKey"](...args));
//# sourceMappingURL=discord-session-key.js.map