import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "imessage",
        artifactBasename: "api.js",
    });
}
export const normalizeIMessageHandle = ((...args) => loadFacadeModule()["normalizeIMessageHandle"](...args));
export const resolveIMessageRuntimeGroupPolicy = ((...args) => loadFacadeModule()["resolveIMessageRuntimeGroupPolicy"](...args));
export const resolveIMessageGroupRequireMention = ((...args) => loadFacadeModule()["resolveIMessageGroupRequireMention"](...args));
export const resolveIMessageGroupToolPolicy = ((...args) => loadFacadeModule()["resolveIMessageGroupToolPolicy"](...args));
//# sourceMappingURL=imessage-policy.js.map