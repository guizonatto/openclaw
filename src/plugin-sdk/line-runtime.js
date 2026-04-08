import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "line",
        artifactBasename: "runtime-api.js",
    });
}
export const buildTemplateMessageFromPayload = ((...args) => loadFacadeModule()["buildTemplateMessageFromPayload"](...args));
export const cancelDefaultRichMenu = ((...args) => loadFacadeModule()["cancelDefaultRichMenu"](...args));
export const createActionCard = ((...args) => loadFacadeModule()["createActionCard"](...args));
export const createAgendaCard = ((...args) => loadFacadeModule()["createAgendaCard"](...args));
export const createAppleTvRemoteCard = ((...args) => loadFacadeModule()["createAppleTvRemoteCard"](...args));
export const createCarousel = ((...args) => loadFacadeModule()["createCarousel"](...args));
export const createDefaultMenuConfig = ((...args) => loadFacadeModule()["createDefaultMenuConfig"](...args));
export const createDeviceControlCard = ((...args) => loadFacadeModule()["createDeviceControlCard"](...args));
export const createEventCard = ((...args) => loadFacadeModule()["createEventCard"](...args));
export const createGridLayout = ((...args) => loadFacadeModule()["createGridLayout"](...args));
export const createImageCard = ((...args) => loadFacadeModule()["createImageCard"](...args));
export const createInfoCard = ((...args) => loadFacadeModule()["createInfoCard"](...args));
export const createListCard = ((...args) => loadFacadeModule()["createListCard"](...args));
export const createMediaPlayerCard = ((...args) => loadFacadeModule()["createMediaPlayerCard"](...args));
export const createNotificationBubble = ((...args) => loadFacadeModule()["createNotificationBubble"](...args));
export const createQuickReplyItems = ((...args) => loadFacadeModule()["createQuickReplyItems"](...args));
export const createReceiptCard = ((...args) => loadFacadeModule()["createReceiptCard"](...args));
export const createRichMenu = ((...args) => loadFacadeModule()["createRichMenu"](...args));
export const createRichMenuAlias = ((...args) => loadFacadeModule()["createRichMenuAlias"](...args));
export const datetimePickerAction = ((...args) => loadFacadeModule()["datetimePickerAction"](...args));
export const deleteRichMenu = ((...args) => loadFacadeModule()["deleteRichMenu"](...args));
export const deleteRichMenuAlias = ((...args) => loadFacadeModule()["deleteRichMenuAlias"](...args));
export const downloadLineMedia = ((...args) => loadFacadeModule()["downloadLineMedia"](...args));
export const firstDefined = createLazyFacadeObjectValue(() => loadFacadeModule()["firstDefined"]);
export const getDefaultRichMenuId = ((...args) => loadFacadeModule()["getDefaultRichMenuId"](...args));
export const getRichMenu = ((...args) => loadFacadeModule()["getRichMenu"](...args));
export const getRichMenuIdOfUser = ((...args) => loadFacadeModule()["getRichMenuIdOfUser"](...args));
export const getRichMenuList = ((...args) => loadFacadeModule()["getRichMenuList"](...args));
export const isSenderAllowed = ((...args) => loadFacadeModule()["isSenderAllowed"](...args));
export const linkRichMenuToUser = ((...args) => loadFacadeModule()["linkRichMenuToUser"](...args));
export const linkRichMenuToUsers = ((...args) => loadFacadeModule()["linkRichMenuToUsers"](...args));
export const messageAction = ((...args) => loadFacadeModule()["messageAction"](...args));
export const monitorLineProvider = ((...args) => loadFacadeModule()["monitorLineProvider"](...args));
export const normalizeAllowFrom = ((...args) => loadFacadeModule()["normalizeAllowFrom"](...args));
export const normalizeDmAllowFromWithStore = ((...args) => loadFacadeModule()["normalizeDmAllowFromWithStore"](...args));
export const postbackAction = ((...args) => loadFacadeModule()["postbackAction"](...args));
export const probeLineBot = ((...args) => loadFacadeModule()["probeLineBot"](...args));
export const pushFlexMessage = ((...args) => loadFacadeModule()["pushFlexMessage"](...args));
export const pushLocationMessage = ((...args) => loadFacadeModule()["pushLocationMessage"](...args));
export const pushMessageLine = ((...args) => loadFacadeModule()["pushMessageLine"](...args));
export const pushMessagesLine = ((...args) => loadFacadeModule()["pushMessagesLine"](...args));
export const pushTemplateMessage = ((...args) => loadFacadeModule()["pushTemplateMessage"](...args));
export const pushTextMessageWithQuickReplies = ((...args) => loadFacadeModule()["pushTextMessageWithQuickReplies"](...args));
export const sendMessageLine = ((...args) => loadFacadeModule()["sendMessageLine"](...args));
export const setDefaultRichMenu = ((...args) => loadFacadeModule()["setDefaultRichMenu"](...args));
export const toFlexMessage = ((...args) => loadFacadeModule()["toFlexMessage"](...args));
export const unlinkRichMenuFromUser = ((...args) => loadFacadeModule()["unlinkRichMenuFromUser"](...args));
export const unlinkRichMenuFromUsers = ((...args) => loadFacadeModule()["unlinkRichMenuFromUsers"](...args));
export const uploadRichMenuImage = ((...args) => loadFacadeModule()["uploadRichMenuImage"](...args));
export const uriAction = ((...args) => loadFacadeModule()["uriAction"](...args));
//# sourceMappingURL=line-runtime.js.map