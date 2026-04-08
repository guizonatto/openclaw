import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "whatsapp",
        artifactBasename: "api.js",
    });
}
export const isWhatsAppGroupJid = ((...args) => loadFacadeModule()["isWhatsAppGroupJid"](...args));
export const isWhatsAppUserTarget = ((...args) => loadFacadeModule()["isWhatsAppUserTarget"](...args));
export const normalizeWhatsAppTarget = ((...args) => loadFacadeModule()["normalizeWhatsAppTarget"](...args));
//# sourceMappingURL=whatsapp-targets.js.map