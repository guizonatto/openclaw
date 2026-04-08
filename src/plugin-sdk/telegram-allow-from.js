import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "telegram",
        artifactBasename: "api.js",
    });
}
export const isNumericTelegramUserId = ((...args) => loadFacadeModule()["isNumericTelegramUserId"](...args));
export const normalizeTelegramAllowFromEntry = ((...args) => loadFacadeModule()["normalizeTelegramAllowFromEntry"](...args));
//# sourceMappingURL=telegram-allow-from.js.map