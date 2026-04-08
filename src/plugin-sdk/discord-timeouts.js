import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "discord",
        artifactBasename: "timeouts.js",
    });
}
export const DISCORD_DEFAULT_INBOUND_WORKER_TIMEOUT_MS = loadFacadeModule()["DISCORD_DEFAULT_INBOUND_WORKER_TIMEOUT_MS"];
export const DISCORD_DEFAULT_LISTENER_TIMEOUT_MS = loadFacadeModule()["DISCORD_DEFAULT_LISTENER_TIMEOUT_MS"];
//# sourceMappingURL=discord-timeouts.js.map