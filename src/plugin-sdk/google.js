import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "google",
        artifactBasename: "api.js",
    });
}
export const applyGoogleGeminiModelDefault = ((...args) => loadFacadeModule()["applyGoogleGeminiModelDefault"](...args));
export const DEFAULT_GOOGLE_API_BASE_URL = loadFacadeModule()["DEFAULT_GOOGLE_API_BASE_URL"];
export const GOOGLE_GEMINI_DEFAULT_MODEL = loadFacadeModule()["GOOGLE_GEMINI_DEFAULT_MODEL"];
export const isGoogleGenerativeAiApi = ((...args) => loadFacadeModule()["isGoogleGenerativeAiApi"](...args));
export const normalizeAntigravityModelId = ((...args) => loadFacadeModule()["normalizeAntigravityModelId"](...args));
export const normalizeGoogleApiBaseUrl = ((...args) => loadFacadeModule()["normalizeGoogleApiBaseUrl"](...args));
export const normalizeGoogleGenerativeAiBaseUrl = ((...args) => loadFacadeModule()["normalizeGoogleGenerativeAiBaseUrl"](...args));
export const normalizeGoogleModelId = ((...args) => loadFacadeModule()["normalizeGoogleModelId"](...args));
export const normalizeGoogleProviderConfig = ((...args) => loadFacadeModule()["normalizeGoogleProviderConfig"](...args));
export const parseGeminiAuth = ((...args) => loadFacadeModule()["parseGeminiAuth"](...args));
export const resolveGoogleGenerativeAiApiOrigin = ((...args) => loadFacadeModule()["resolveGoogleGenerativeAiApiOrigin"](...args));
export const resolveGoogleGenerativeAiTransport = ((...args) => loadFacadeModule()["resolveGoogleGenerativeAiTransport"](...args));
export const shouldNormalizeGoogleProviderConfig = ((...args) => loadFacadeModule()["shouldNormalizeGoogleProviderConfig"](...args));
export const shouldNormalizeGoogleGenerativeAiProviderConfig = ((...args) => loadFacadeModule()["shouldNormalizeGoogleGenerativeAiProviderConfig"](...args));
//# sourceMappingURL=google.js.map