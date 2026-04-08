import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "telegram",
        artifactBasename: "runtime-api.js",
    });
}
export const auditTelegramGroupMembership = ((...args) => loadFacadeModule()["auditTelegramGroupMembership"](...args));
export const buildTelegramExecApprovalPendingPayload = ((...args) => loadFacadeModule()["buildTelegramExecApprovalPendingPayload"](...args));
export const collectTelegramUnmentionedGroupIds = ((...args) => loadFacadeModule()["collectTelegramUnmentionedGroupIds"](...args));
export const createTelegramThreadBindingManager = ((...args) => loadFacadeModule()["createTelegramThreadBindingManager"](...args));
export const createForumTopicTelegram = ((...args) => loadFacadeModule()["createForumTopicTelegram"](...args));
export const deleteMessageTelegram = ((...args) => loadFacadeModule()["deleteMessageTelegram"](...args));
export const editForumTopicTelegram = ((...args) => loadFacadeModule()["editForumTopicTelegram"](...args));
export const editMessageReplyMarkupTelegram = ((...args) => loadFacadeModule()["editMessageReplyMarkupTelegram"](...args));
export const editMessageTelegram = ((...args) => loadFacadeModule()["editMessageTelegram"](...args));
export const monitorTelegramProvider = ((...args) => loadFacadeModule()["monitorTelegramProvider"](...args));
export const pinMessageTelegram = ((...args) => loadFacadeModule()["pinMessageTelegram"](...args));
export const probeTelegram = ((...args) => loadFacadeModule()["probeTelegram"](...args));
export const reactMessageTelegram = ((...args) => loadFacadeModule()["reactMessageTelegram"](...args));
export const renameForumTopicTelegram = ((...args) => loadFacadeModule()["renameForumTopicTelegram"](...args));
export const resetTelegramThreadBindingsForTests = ((...args) => loadFacadeModule()["resetTelegramThreadBindingsForTests"](...args));
export const resolveTelegramRuntimeGroupPolicy = ((...args) => loadFacadeModule()["resolveTelegramRuntimeGroupPolicy"](...args));
export const resolveTelegramToken = ((...args) => loadFacadeModule()["resolveTelegramToken"](...args));
export const sendMessageTelegram = ((...args) => loadFacadeModule()["sendMessageTelegram"](...args));
export const sendPollTelegram = ((...args) => loadFacadeModule()["sendPollTelegram"](...args));
export const sendStickerTelegram = ((...args) => loadFacadeModule()["sendStickerTelegram"](...args));
export const sendTypingTelegram = ((...args) => loadFacadeModule()["sendTypingTelegram"](...args));
export const setTelegramThreadBindingIdleTimeoutBySessionKey = ((...args) => loadFacadeModule()["setTelegramThreadBindingIdleTimeoutBySessionKey"](...args));
export const setTelegramThreadBindingMaxAgeBySessionKey = ((...args) => loadFacadeModule()["setTelegramThreadBindingMaxAgeBySessionKey"](...args));
export const shouldSuppressTelegramExecApprovalForwardingFallback = ((...args) => loadFacadeModule()["shouldSuppressTelegramExecApprovalForwardingFallback"](...args));
export const telegramMessageActions = createLazyFacadeObjectValue(() => loadFacadeModule()["telegramMessageActions"]);
export const unpinMessageTelegram = ((...args) => loadFacadeModule()["unpinMessageTelegram"](...args));
//# sourceMappingURL=telegram-runtime-surface.js.map