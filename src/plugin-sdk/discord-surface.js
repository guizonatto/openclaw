import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "discord",
        artifactBasename: "api.js",
    });
}
export const buildDiscordComponentMessage = ((...args) => loadFacadeModule()["buildDiscordComponentMessage"](...args));
export const collectDiscordStatusIssues = ((...args) => loadFacadeModule()["collectDiscordStatusIssues"](...args));
export const createDiscordActionGate = ((...args) => loadFacadeModule()["createDiscordActionGate"](...args));
export const handleDiscordMessageAction = ((...args) => loadFacadeModule()["handleDiscordMessageAction"](...args));
export const inspectDiscordAccount = ((...args) => loadFacadeModule()["inspectDiscordAccount"](...args));
export const isDiscordExecApprovalApprover = ((...args) => loadFacadeModule()["isDiscordExecApprovalApprover"](...args));
export const isDiscordExecApprovalClientEnabled = ((...args) => loadFacadeModule()["isDiscordExecApprovalClientEnabled"](...args));
export const listDiscordAccountIds = ((...args) => loadFacadeModule()["listDiscordAccountIds"](...args));
export const listDiscordDirectoryGroupsFromConfig = ((...args) => loadFacadeModule()["listDiscordDirectoryGroupsFromConfig"](...args));
export const listDiscordDirectoryPeersFromConfig = ((...args) => loadFacadeModule()["listDiscordDirectoryPeersFromConfig"](...args));
export const looksLikeDiscordTargetId = ((...args) => loadFacadeModule()["looksLikeDiscordTargetId"](...args));
export const normalizeDiscordMessagingTarget = ((...args) => loadFacadeModule()["normalizeDiscordMessagingTarget"](...args));
export const normalizeDiscordOutboundTarget = ((...args) => loadFacadeModule()["normalizeDiscordOutboundTarget"](...args));
export const readDiscordComponentSpec = ((...args) => loadFacadeModule()["readDiscordComponentSpec"](...args));
export const resolveDefaultDiscordAccountId = ((...args) => loadFacadeModule()["resolveDefaultDiscordAccountId"](...args));
export const resolveDiscordAccount = ((...args) => loadFacadeModule()["resolveDiscordAccount"](...args));
export const resolveDiscordChannelId = ((...args) => loadFacadeModule()["resolveDiscordChannelId"](...args));
export const resolveDiscordRuntimeGroupPolicy = ((...args) => loadFacadeModule()["resolveDiscordRuntimeGroupPolicy"](...args));
export const resolveDiscordGroupRequireMention = ((...args) => loadFacadeModule()["resolveDiscordGroupRequireMention"](...args));
export const resolveDiscordGroupToolPolicy = ((...args) => loadFacadeModule()["resolveDiscordGroupToolPolicy"](...args));
//# sourceMappingURL=discord-surface.js.map