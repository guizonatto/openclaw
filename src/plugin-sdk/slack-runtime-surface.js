import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "slack",
        artifactBasename: "runtime-api.js",
    });
}
export const handleSlackAction = ((...args) => loadFacadeModule()["handleSlackAction"](...args));
export const listSlackDirectoryGroupsLive = ((...args) => loadFacadeModule()["listSlackDirectoryGroupsLive"](...args));
export const listSlackDirectoryPeersLive = ((...args) => loadFacadeModule()["listSlackDirectoryPeersLive"](...args));
export const monitorSlackProvider = ((...args) => loadFacadeModule()["monitorSlackProvider"](...args));
export const probeSlack = ((...args) => loadFacadeModule()["probeSlack"](...args));
export const resolveSlackChannelAllowlist = ((...args) => loadFacadeModule()["resolveSlackChannelAllowlist"](...args));
export const resolveSlackUserAllowlist = ((...args) => loadFacadeModule()["resolveSlackUserAllowlist"](...args));
export const sendMessageSlack = ((...args) => loadFacadeModule()["sendMessageSlack"](...args));
//# sourceMappingURL=slack-runtime-surface.js.map