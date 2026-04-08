import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "imessage",
        artifactBasename: "runtime-api.js",
    });
}
export const monitorIMessageProvider = ((...args) => loadFacadeModule()["monitorIMessageProvider"](...args));
export const probeIMessage = ((...args) => loadFacadeModule()["probeIMessage"](...args));
export const sendMessageIMessage = ((...args) => loadFacadeModule()["sendMessageIMessage"](...args));
//# sourceMappingURL=imessage-runtime.js.map