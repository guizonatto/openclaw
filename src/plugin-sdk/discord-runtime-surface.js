import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "discord",
        artifactBasename: "runtime-api.js",
    });
}
export const addRoleDiscord = ((...args) => loadFacadeModule()["addRoleDiscord"](...args));
export const auditDiscordChannelPermissions = ((...args) => loadFacadeModule()["auditDiscordChannelPermissions"](...args));
export const banMemberDiscord = ((...args) => loadFacadeModule()["banMemberDiscord"](...args));
export const collectDiscordAuditChannelIds = ((...args) => loadFacadeModule()["collectDiscordAuditChannelIds"](...args));
export const createChannelDiscord = ((...args) => loadFacadeModule()["createChannelDiscord"](...args));
export const createScheduledEventDiscord = ((...args) => loadFacadeModule()["createScheduledEventDiscord"](...args));
export const createThreadDiscord = ((...args) => loadFacadeModule()["createThreadDiscord"](...args));
export const deleteChannelDiscord = ((...args) => loadFacadeModule()["deleteChannelDiscord"](...args));
export const deleteMessageDiscord = ((...args) => loadFacadeModule()["deleteMessageDiscord"](...args));
export const discordMessageActions = createLazyFacadeObjectValue(() => loadFacadeModule()["discordMessageActions"]);
export const editChannelDiscord = ((...args) => loadFacadeModule()["editChannelDiscord"](...args));
export const editDiscordComponentMessage = ((...args) => loadFacadeModule()["editDiscordComponentMessage"](...args));
export const editMessageDiscord = ((...args) => loadFacadeModule()["editMessageDiscord"](...args));
export const fetchChannelInfoDiscord = ((...args) => loadFacadeModule()["fetchChannelInfoDiscord"](...args));
export const fetchChannelPermissionsDiscord = ((...args) => loadFacadeModule()["fetchChannelPermissionsDiscord"](...args));
export const fetchMemberInfoDiscord = ((...args) => loadFacadeModule()["fetchMemberInfoDiscord"](...args));
export const fetchMessageDiscord = ((...args) => loadFacadeModule()["fetchMessageDiscord"](...args));
export const fetchReactionsDiscord = ((...args) => loadFacadeModule()["fetchReactionsDiscord"](...args));
export const fetchRoleInfoDiscord = ((...args) => loadFacadeModule()["fetchRoleInfoDiscord"](...args));
export const fetchVoiceStatusDiscord = ((...args) => loadFacadeModule()["fetchVoiceStatusDiscord"](...args));
export const getGateway = ((...args) => loadFacadeModule()["getGateway"](...args));
export const getPresence = ((...args) => loadFacadeModule()["getPresence"](...args));
export const hasAnyGuildPermissionDiscord = ((...args) => loadFacadeModule()["hasAnyGuildPermissionDiscord"](...args));
export const kickMemberDiscord = ((...args) => loadFacadeModule()["kickMemberDiscord"](...args));
export const listDiscordDirectoryGroupsLive = ((...args) => loadFacadeModule()["listDiscordDirectoryGroupsLive"](...args));
export const listDiscordDirectoryPeersLive = ((...args) => loadFacadeModule()["listDiscordDirectoryPeersLive"](...args));
export const listGuildChannelsDiscord = ((...args) => loadFacadeModule()["listGuildChannelsDiscord"](...args));
export const listGuildEmojisDiscord = ((...args) => loadFacadeModule()["listGuildEmojisDiscord"](...args));
export const listPinsDiscord = ((...args) => loadFacadeModule()["listPinsDiscord"](...args));
export const listScheduledEventsDiscord = ((...args) => loadFacadeModule()["listScheduledEventsDiscord"](...args));
export const listThreadsDiscord = ((...args) => loadFacadeModule()["listThreadsDiscord"](...args));
export const monitorDiscordProvider = ((...args) => loadFacadeModule()["monitorDiscordProvider"](...args));
export const moveChannelDiscord = ((...args) => loadFacadeModule()["moveChannelDiscord"](...args));
export const pinMessageDiscord = ((...args) => loadFacadeModule()["pinMessageDiscord"](...args));
export const probeDiscord = ((...args) => loadFacadeModule()["probeDiscord"](...args));
export const reactMessageDiscord = ((...args) => loadFacadeModule()["reactMessageDiscord"](...args));
export const readMessagesDiscord = ((...args) => loadFacadeModule()["readMessagesDiscord"](...args));
export const registerBuiltDiscordComponentMessage = ((...args) => loadFacadeModule()["registerBuiltDiscordComponentMessage"](...args));
export const removeChannelPermissionDiscord = ((...args) => loadFacadeModule()["removeChannelPermissionDiscord"](...args));
export const removeOwnReactionsDiscord = ((...args) => loadFacadeModule()["removeOwnReactionsDiscord"](...args));
export const removeReactionDiscord = ((...args) => loadFacadeModule()["removeReactionDiscord"](...args));
export const removeRoleDiscord = ((...args) => loadFacadeModule()["removeRoleDiscord"](...args));
export const resolveDiscordChannelAllowlist = ((...args) => loadFacadeModule()["resolveDiscordChannelAllowlist"](...args));
export const resolveDiscordOutboundSessionRoute = ((...args) => loadFacadeModule()["resolveDiscordOutboundSessionRoute"](...args));
export const resolveDiscordUserAllowlist = ((...args) => loadFacadeModule()["resolveDiscordUserAllowlist"](...args));
export const searchMessagesDiscord = ((...args) => loadFacadeModule()["searchMessagesDiscord"](...args));
export const sendDiscordComponentMessage = ((...args) => loadFacadeModule()["sendDiscordComponentMessage"](...args));
export const sendMessageDiscord = ((...args) => loadFacadeModule()["sendMessageDiscord"](...args));
export const sendPollDiscord = ((...args) => loadFacadeModule()["sendPollDiscord"](...args));
export const sendStickerDiscord = ((...args) => loadFacadeModule()["sendStickerDiscord"](...args));
export const sendTypingDiscord = ((...args) => loadFacadeModule()["sendTypingDiscord"](...args));
export const sendVoiceMessageDiscord = ((...args) => loadFacadeModule()["sendVoiceMessageDiscord"](...args));
export const setChannelPermissionDiscord = ((...args) => loadFacadeModule()["setChannelPermissionDiscord"](...args));
export const timeoutMemberDiscord = ((...args) => loadFacadeModule()["timeoutMemberDiscord"](...args));
export const unpinMessageDiscord = ((...args) => loadFacadeModule()["unpinMessageDiscord"](...args));
export const uploadEmojiDiscord = ((...args) => loadFacadeModule()["uploadEmojiDiscord"](...args));
export const uploadStickerDiscord = ((...args) => loadFacadeModule()["uploadStickerDiscord"](...args));
//# sourceMappingURL=discord-runtime-surface.js.map