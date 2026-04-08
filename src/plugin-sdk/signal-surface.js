import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "signal",
        artifactBasename: "api.js",
    });
}
export const isSignalSenderAllowed = ((...args) => loadFacadeModule()["isSignalSenderAllowed"](...args));
export const listEnabledSignalAccounts = ((...args) => loadFacadeModule()["listEnabledSignalAccounts"](...args));
export const listSignalAccountIds = ((...args) => loadFacadeModule()["listSignalAccountIds"](...args));
export const monitorSignalProvider = ((...args) => loadFacadeModule()["monitorSignalProvider"](...args));
export const probeSignal = ((...args) => loadFacadeModule()["probeSignal"](...args));
export const removeReactionSignal = ((...args) => loadFacadeModule()["removeReactionSignal"](...args));
export const resolveDefaultSignalAccountId = ((...args) => loadFacadeModule()["resolveDefaultSignalAccountId"](...args));
export const resolveSignalReactionLevel = ((...args) => loadFacadeModule()["resolveSignalReactionLevel"](...args));
export const sendMessageSignal = ((...args) => loadFacadeModule()["sendMessageSignal"](...args));
export const sendReactionSignal = ((...args) => loadFacadeModule()["sendReactionSignal"](...args));
export const signalMessageActions = createLazyFacadeObjectValue(() => loadFacadeModule()["signalMessageActions"]);
//# sourceMappingURL=signal-surface.js.map