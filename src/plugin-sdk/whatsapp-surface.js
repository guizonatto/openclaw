import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "whatsapp",
        artifactBasename: "api.js",
    });
}
function loadFacadeModule2() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "whatsapp",
        artifactBasename: "constants.js",
    });
}
export const DEFAULT_WEB_MEDIA_BYTES = loadFacadeModule2()["DEFAULT_WEB_MEDIA_BYTES"];
export const hasAnyWhatsAppAuth = ((...args) => loadFacadeModule()["hasAnyWhatsAppAuth"](...args));
export const listEnabledWhatsAppAccounts = ((...args) => loadFacadeModule()["listEnabledWhatsAppAccounts"](...args));
export const listWhatsAppDirectoryGroupsFromConfig = ((...args) => loadFacadeModule()["listWhatsAppDirectoryGroupsFromConfig"](...args));
export const listWhatsAppDirectoryPeersFromConfig = ((...args) => loadFacadeModule()["listWhatsAppDirectoryPeersFromConfig"](...args));
export const resolveWhatsAppAccount = ((...args) => loadFacadeModule()["resolveWhatsAppAccount"](...args));
export const resolveWhatsAppGroupRequireMention = ((...args) => loadFacadeModule()["resolveWhatsAppGroupRequireMention"](...args));
export const resolveWhatsAppGroupToolPolicy = ((...args) => loadFacadeModule()["resolveWhatsAppGroupToolPolicy"](...args));
export const resolveWhatsAppOutboundTarget = ((...args) => loadFacadeModule()["resolveWhatsAppOutboundTarget"](...args));
export const whatsappAccessControlTesting = createLazyFacadeObjectValue(() => loadFacadeModule()["whatsappAccessControlTesting"]);
//# sourceMappingURL=whatsapp-surface.js.map