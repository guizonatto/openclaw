import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "telegram",
        artifactBasename: "api.js",
    });
}
export const buildBrowseProvidersButton = ((...args) => loadFacadeModule()["buildBrowseProvidersButton"](...args));
export const buildModelsKeyboard = ((...args) => loadFacadeModule()["buildModelsKeyboard"](...args));
export const buildProviderKeyboard = ((...args) => loadFacadeModule()["buildProviderKeyboard"](...args));
export const buildTelegramGroupPeerId = ((...args) => loadFacadeModule()["buildTelegramGroupPeerId"](...args));
export const calculateTotalPages = ((...args) => loadFacadeModule()["calculateTotalPages"](...args));
export const createTelegramActionGate = ((...args) => loadFacadeModule()["createTelegramActionGate"](...args));
export const fetchTelegramChatId = ((...args) => loadFacadeModule()["fetchTelegramChatId"](...args));
export const getCacheStats = ((...args) => loadFacadeModule()["getCacheStats"](...args));
export const getModelsPageSize = ((...args) => loadFacadeModule()["getModelsPageSize"](...args));
export const inspectTelegramAccount = ((...args) => loadFacadeModule()["inspectTelegramAccount"](...args));
export const isTelegramExecApprovalApprover = ((...args) => loadFacadeModule()["isTelegramExecApprovalApprover"](...args));
export const isTelegramExecApprovalAuthorizedSender = ((...args) => loadFacadeModule()["isTelegramExecApprovalAuthorizedSender"](...args));
export const isTelegramExecApprovalClientEnabled = ((...args) => loadFacadeModule()["isTelegramExecApprovalClientEnabled"](...args));
export const isTelegramExecApprovalTargetRecipient = ((...args) => loadFacadeModule()["isTelegramExecApprovalTargetRecipient"](...args));
export const listTelegramAccountIds = ((...args) => loadFacadeModule()["listTelegramAccountIds"](...args));
export const listTelegramDirectoryGroupsFromConfig = ((...args) => loadFacadeModule()["listTelegramDirectoryGroupsFromConfig"](...args));
export const listTelegramDirectoryPeersFromConfig = ((...args) => loadFacadeModule()["listTelegramDirectoryPeersFromConfig"](...args));
export const looksLikeTelegramTargetId = ((...args) => loadFacadeModule()["looksLikeTelegramTargetId"](...args));
export const lookupTelegramChatId = ((...args) => loadFacadeModule()["lookupTelegramChatId"](...args));
export const normalizeTelegramMessagingTarget = ((...args) => loadFacadeModule()["normalizeTelegramMessagingTarget"](...args));
export const parseTelegramReplyToMessageId = ((...args) => loadFacadeModule()["parseTelegramReplyToMessageId"](...args));
export const parseTelegramTarget = ((...args) => loadFacadeModule()["parseTelegramTarget"](...args));
export const parseTelegramThreadId = ((...args) => loadFacadeModule()["parseTelegramThreadId"](...args));
export const resolveTelegramAutoThreadId = ((...args) => loadFacadeModule()["resolveTelegramAutoThreadId"](...args));
export const resolveTelegramGroupRequireMention = ((...args) => loadFacadeModule()["resolveTelegramGroupRequireMention"](...args));
export const resolveTelegramGroupToolPolicy = ((...args) => loadFacadeModule()["resolveTelegramGroupToolPolicy"](...args));
export const resolveTelegramInlineButtonsScope = ((...args) => loadFacadeModule()["resolveTelegramInlineButtonsScope"](...args));
export const resolveTelegramPollActionGateState = ((...args) => loadFacadeModule()["resolveTelegramPollActionGateState"](...args));
export const resolveTelegramReactionLevel = ((...args) => loadFacadeModule()["resolveTelegramReactionLevel"](...args));
export const resolveTelegramTargetChatType = ((...args) => loadFacadeModule()["resolveTelegramTargetChatType"](...args));
export const searchStickers = ((...args) => loadFacadeModule()["searchStickers"](...args));
export const sendTelegramPayloadMessages = ((...args) => loadFacadeModule()["sendTelegramPayloadMessages"](...args));
//# sourceMappingURL=telegram-surface.js.map