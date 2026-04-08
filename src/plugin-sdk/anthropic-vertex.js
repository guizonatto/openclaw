import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "anthropic-vertex",
        artifactBasename: "api.js",
    });
}
export const ANTHROPIC_VERTEX_DEFAULT_MODEL_ID = loadFacadeModule()["ANTHROPIC_VERTEX_DEFAULT_MODEL_ID"];
export const buildAnthropicVertexProvider = ((...args) => loadFacadeModule()["buildAnthropicVertexProvider"](...args));
export const hasAnthropicVertexAvailableAuth = ((...args) => loadFacadeModule()["hasAnthropicVertexAvailableAuth"](...args));
export const hasAnthropicVertexCredentials = ((...args) => loadFacadeModule()["hasAnthropicVertexCredentials"](...args));
export const mergeImplicitAnthropicVertexProvider = ((...args) => loadFacadeModule()["mergeImplicitAnthropicVertexProvider"](...args));
export const resolveAnthropicVertexClientRegion = ((...args) => loadFacadeModule()["resolveAnthropicVertexClientRegion"](...args));
export const resolveAnthropicVertexConfigApiKey = ((...args) => loadFacadeModule()["resolveAnthropicVertexConfigApiKey"](...args));
export const resolveImplicitAnthropicVertexProvider = ((...args) => loadFacadeModule()["resolveImplicitAnthropicVertexProvider"](...args));
export const resolveAnthropicVertexProjectId = ((...args) => loadFacadeModule()["resolveAnthropicVertexProjectId"](...args));
export const resolveAnthropicVertexRegion = ((...args) => loadFacadeModule()["resolveAnthropicVertexRegion"](...args));
export const resolveAnthropicVertexRegionFromBaseUrl = ((...args) => loadFacadeModule()["resolveAnthropicVertexRegionFromBaseUrl"](...args));
//# sourceMappingURL=anthropic-vertex.js.map