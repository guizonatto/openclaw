import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "line",
        artifactBasename: "runtime-api.js",
    });
}
export const createActionCard = ((...args) => loadFacadeModule()["createActionCard"](...args));
export const createAgendaCard = ((...args) => loadFacadeModule()["createAgendaCard"](...args));
export const createAppleTvRemoteCard = ((...args) => loadFacadeModule()["createAppleTvRemoteCard"](...args));
export const createDeviceControlCard = ((...args) => loadFacadeModule()["createDeviceControlCard"](...args));
export const createEventCard = ((...args) => loadFacadeModule()["createEventCard"](...args));
export const createImageCard = ((...args) => loadFacadeModule()["createImageCard"](...args));
export const createInfoCard = ((...args) => loadFacadeModule()["createInfoCard"](...args));
export const createListCard = ((...args) => loadFacadeModule()["createListCard"](...args));
export const createMediaPlayerCard = ((...args) => loadFacadeModule()["createMediaPlayerCard"](...args));
export const createReceiptCard = ((...args) => loadFacadeModule()["createReceiptCard"](...args));
export const LineConfigSchema = createLazyFacadeObjectValue(() => loadFacadeModule()["LineConfigSchema"]);
export const listLineAccountIds = ((...args) => loadFacadeModule()["listLineAccountIds"](...args));
export const normalizeAccountId = ((...args) => loadFacadeModule()["normalizeAccountId"](...args));
export const processLineMessage = ((...args) => loadFacadeModule()["processLineMessage"](...args));
export const resolveDefaultLineAccountId = ((...args) => loadFacadeModule()["resolveDefaultLineAccountId"](...args));
export const resolveExactLineGroupConfigKey = ((...args) => loadFacadeModule()["resolveExactLineGroupConfigKey"](...args));
export const resolveLineAccount = ((...args) => loadFacadeModule()["resolveLineAccount"](...args));
//# sourceMappingURL=line-surface.js.map