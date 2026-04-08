import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "media-understanding-core",
        artifactBasename: "runtime-api.js",
    });
}
export const describeImageFile = ((...args) => loadFacadeModule()["describeImageFile"](...args));
export const describeImageFileWithModel = ((...args) => loadFacadeModule()["describeImageFileWithModel"](...args));
export const describeVideoFile = ((...args) => loadFacadeModule()["describeVideoFile"](...args));
export const runMediaUnderstandingFile = ((...args) => loadFacadeModule()["runMediaUnderstandingFile"](...args));
export const transcribeAudioFile = ((...args) => loadFacadeModule()["transcribeAudioFile"](...args));
//# sourceMappingURL=media-understanding-runtime.js.map