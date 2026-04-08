import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "image-generation-core",
        artifactBasename: "runtime-api.js",
    });
}
export const generateImage = ((...args) => loadFacadeModule()["generateImage"](...args));
export const listRuntimeImageGenerationProviders = ((...args) => loadFacadeModule()["listRuntimeImageGenerationProviders"](...args));
//# sourceMappingURL=image-generation-runtime.js.map