import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "slack",
        artifactBasename: "api.js",
    });
}
export const buildSlackThreadingToolContext = ((...args) => loadFacadeModule()["buildSlackThreadingToolContext"](...args));
export const createSlackWebClient = ((...args) => loadFacadeModule()["createSlackWebClient"](...args));
export const deleteSlackMessage = ((...args) => loadFacadeModule()["deleteSlackMessage"](...args));
export const downloadSlackFile = ((...args) => loadFacadeModule()["downloadSlackFile"](...args));
export const editSlackMessage = ((...args) => loadFacadeModule()["editSlackMessage"](...args));
export const extractSlackToolSend = ((...args) => loadFacadeModule()["extractSlackToolSend"](...args));
export const getSlackMemberInfo = ((...args) => loadFacadeModule()["getSlackMemberInfo"](...args));
export const handleSlackHttpRequest = ((...args) => loadFacadeModule()["handleSlackHttpRequest"](...args));
export const inspectSlackAccount = ((...args) => loadFacadeModule()["inspectSlackAccount"](...args));
export const isSlackInteractiveRepliesEnabled = ((...args) => loadFacadeModule()["isSlackInteractiveRepliesEnabled"](...args));
export const listEnabledSlackAccounts = ((...args) => loadFacadeModule()["listEnabledSlackAccounts"](...args));
export const listSlackAccountIds = ((...args) => loadFacadeModule()["listSlackAccountIds"](...args));
export const listSlackDirectoryGroupsFromConfig = ((...args) => loadFacadeModule()["listSlackDirectoryGroupsFromConfig"](...args));
export const listSlackDirectoryPeersFromConfig = ((...args) => loadFacadeModule()["listSlackDirectoryPeersFromConfig"](...args));
export const listSlackEmojis = ((...args) => loadFacadeModule()["listSlackEmojis"](...args));
export const listSlackMessageActions = ((...args) => loadFacadeModule()["listSlackMessageActions"](...args));
export const listSlackPins = ((...args) => loadFacadeModule()["listSlackPins"](...args));
export const listSlackReactions = ((...args) => loadFacadeModule()["listSlackReactions"](...args));
export const normalizeAllowListLower = ((...args) => loadFacadeModule()["normalizeAllowListLower"](...args));
export const parseSlackBlocksInput = ((...args) => loadFacadeModule()["parseSlackBlocksInput"](...args));
export const recordSlackThreadParticipation = ((...args) => loadFacadeModule()["recordSlackThreadParticipation"](...args));
export const resolveDefaultSlackAccountId = ((...args) => loadFacadeModule()["resolveDefaultSlackAccountId"](...args));
export const resolveSlackAutoThreadId = ((...args) => loadFacadeModule()["resolveSlackAutoThreadId"](...args));
export const resolveSlackGroupRequireMention = ((...args) => loadFacadeModule()["resolveSlackGroupRequireMention"](...args));
export const resolveSlackRuntimeGroupPolicy = ((...args) => loadFacadeModule()["resolveSlackRuntimeGroupPolicy"](...args));
export const resolveSlackGroupToolPolicy = ((...args) => loadFacadeModule()["resolveSlackGroupToolPolicy"](...args));
export const resolveSlackReplyToMode = ((...args) => loadFacadeModule()["resolveSlackReplyToMode"](...args));
export const sendSlackMessage = ((...args) => loadFacadeModule()["sendSlackMessage"](...args));
export const pinSlackMessage = ((...args) => loadFacadeModule()["pinSlackMessage"](...args));
export const reactSlackMessage = ((...args) => loadFacadeModule()["reactSlackMessage"](...args));
export const readSlackMessages = ((...args) => loadFacadeModule()["readSlackMessages"](...args));
export const removeOwnSlackReactions = ((...args) => loadFacadeModule()["removeOwnSlackReactions"](...args));
export const removeSlackReaction = ((...args) => loadFacadeModule()["removeSlackReaction"](...args));
export const unpinSlackMessage = ((...args) => loadFacadeModule()["unpinSlackMessage"](...args));
//# sourceMappingURL=slack-surface.js.map