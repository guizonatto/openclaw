import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "ollama",
        artifactBasename: "runtime-api.js",
    });
}
export const buildAssistantMessage = ((...args) => loadFacadeModule()["buildAssistantMessage"](...args));
export const buildOllamaChatRequest = ((...args) => loadFacadeModule()["buildOllamaChatRequest"](...args));
export const convertToOllamaMessages = ((...args) => loadFacadeModule()["convertToOllamaMessages"](...args));
export const createOllamaEmbeddingProvider = ((...args) => loadFacadeModule()["createOllamaEmbeddingProvider"](...args));
export const createConfiguredOllamaCompatNumCtxWrapper = ((...args) => loadFacadeModule()["createConfiguredOllamaCompatNumCtxWrapper"](...args));
export const createConfiguredOllamaCompatStreamWrapper = ((...args) => loadFacadeModule()["createConfiguredOllamaCompatStreamWrapper"](...args));
export const createConfiguredOllamaStreamFn = ((...args) => loadFacadeModule()["createConfiguredOllamaStreamFn"](...args));
export const createOllamaStreamFn = ((...args) => loadFacadeModule()["createOllamaStreamFn"](...args));
export const DEFAULT_OLLAMA_EMBEDDING_MODEL = loadFacadeModule()["DEFAULT_OLLAMA_EMBEDDING_MODEL"];
export const isOllamaCompatProvider = ((...args) => loadFacadeModule()["isOllamaCompatProvider"](...args));
export const OLLAMA_NATIVE_BASE_URL = loadFacadeModule()["OLLAMA_NATIVE_BASE_URL"];
export const parseNdjsonStream = ((...args) => loadFacadeModule()["parseNdjsonStream"](...args));
export const resolveOllamaBaseUrlForRun = ((...args) => loadFacadeModule()["resolveOllamaBaseUrlForRun"](...args));
export const resolveOllamaCompatNumCtxEnabled = ((...args) => loadFacadeModule()["resolveOllamaCompatNumCtxEnabled"](...args));
export const shouldInjectOllamaCompatNumCtx = ((...args) => loadFacadeModule()["shouldInjectOllamaCompatNumCtx"](...args));
export const wrapOllamaCompatNumCtx = ((...args) => loadFacadeModule()["wrapOllamaCompatNumCtx"](...args));
//# sourceMappingURL=ollama.js.map