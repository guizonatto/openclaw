import { createLazyFacadeArrayValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "matrix",
        artifactBasename: "api.js",
    });
}
export const createMatrixThreadBindingManager = ((...args) => loadFacadeModule()["createMatrixThreadBindingManager"](...args));
export const matrixSessionBindingAdapterChannels = createLazyFacadeArrayValue(() => loadFacadeModule()["matrixSessionBindingAdapterChannels"]);
export const resetMatrixThreadBindingsForTests = ((...args) => loadFacadeModule()["resetMatrixThreadBindingsForTests"](...args));
//# sourceMappingURL=matrix-surface.js.map