import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "imessage",
        artifactBasename: "api.js",
    });
}
export const normalizeIMessageHandle = ((...args) => loadFacadeModule()["normalizeIMessageHandle"](...args));
export const parseChatAllowTargetPrefixes = ((...args) => loadFacadeModule()["parseChatAllowTargetPrefixes"](...args));
export const parseChatTargetPrefixesOrThrow = ((...args) => loadFacadeModule()["parseChatTargetPrefixesOrThrow"](...args));
export const resolveServicePrefixedAllowTarget = ((...args) => loadFacadeModule()["resolveServicePrefixedAllowTarget"](...args));
export const resolveServicePrefixedTarget = ((...args) => loadFacadeModule()["resolveServicePrefixedTarget"](...args));
//# sourceMappingURL=imessage-targets.js.map