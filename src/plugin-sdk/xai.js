import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "xai",
        artifactBasename: "api.js",
    });
}
export const applyXaiConfig = ((...args) => loadFacadeModule()["applyXaiConfig"](...args));
export const applyXaiProviderConfig = ((...args) => loadFacadeModule()["applyXaiProviderConfig"](...args));
export const applyXaiModelCompat = ((...args) => loadFacadeModule()["applyXaiModelCompat"](...args));
export const buildXaiCatalogModels = ((...args) => loadFacadeModule()["buildXaiCatalogModels"](...args));
export const buildXaiModelDefinition = ((...args) => loadFacadeModule()["buildXaiModelDefinition"](...args));
export const buildXaiProvider = ((...args) => loadFacadeModule()["buildXaiProvider"](...args));
export const HTML_ENTITY_TOOL_CALL_ARGUMENTS_ENCODING = loadFacadeModule()["HTML_ENTITY_TOOL_CALL_ARGUMENTS_ENCODING"];
export const isModernXaiModel = ((...args) => loadFacadeModule()["isModernXaiModel"](...args));
export const normalizeXaiModelId = ((...args) => loadFacadeModule()["normalizeXaiModelId"](...args));
export const resolveXaiCatalogEntry = ((...args) => loadFacadeModule()["resolveXaiCatalogEntry"](...args));
export const resolveXaiForwardCompatModel = ((...args) => loadFacadeModule()["resolveXaiForwardCompatModel"](...args));
export const XAI_BASE_URL = loadFacadeModule()["XAI_BASE_URL"];
export const XAI_DEFAULT_CONTEXT_WINDOW = loadFacadeModule()["XAI_DEFAULT_CONTEXT_WINDOW"];
export const XAI_DEFAULT_MODEL_ID = loadFacadeModule()["XAI_DEFAULT_MODEL_ID"];
export const XAI_DEFAULT_MODEL_REF = loadFacadeModule()["XAI_DEFAULT_MODEL_REF"];
export const XAI_DEFAULT_MAX_TOKENS = loadFacadeModule()["XAI_DEFAULT_MAX_TOKENS"];
export const XAI_TOOL_SCHEMA_PROFILE = loadFacadeModule()["XAI_TOOL_SCHEMA_PROFILE"];
//# sourceMappingURL=xai.js.map