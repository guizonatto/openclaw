import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "slack",
        artifactBasename: "api.js",
    });
}
export const parseSlackTarget = ((...args) => loadFacadeModule()["parseSlackTarget"](...args));
export const resolveSlackChannelId = ((...args) => loadFacadeModule()["resolveSlackChannelId"](...args));
//# sourceMappingURL=slack-target-parser.js.map