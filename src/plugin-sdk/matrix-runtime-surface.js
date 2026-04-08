import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "matrix",
        artifactBasename: "runtime-api.js",
    });
}
export const resolveMatrixAccountStringValues = ((...args) => loadFacadeModule()["resolveMatrixAccountStringValues"](...args));
export const setMatrixRuntime = createLazyFacadeObjectValue(() => loadFacadeModule()["setMatrixRuntime"]);
//# sourceMappingURL=matrix-runtime-surface.js.map