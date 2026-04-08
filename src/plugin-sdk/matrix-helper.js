import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "matrix",
        artifactBasename: "api.js",
    });
}
export const findMatrixAccountEntry = ((...args) => loadFacadeModule()["findMatrixAccountEntry"](...args));
export const getMatrixScopedEnvVarNames = ((...args) => loadFacadeModule()["getMatrixScopedEnvVarNames"](...args));
export const requiresExplicitMatrixDefaultAccount = ((...args) => loadFacadeModule()["requiresExplicitMatrixDefaultAccount"](...args));
export const resolveConfiguredMatrixAccountIds = ((...args) => loadFacadeModule()["resolveConfiguredMatrixAccountIds"](...args));
export const resolveMatrixAccountStorageRoot = ((...args) => loadFacadeModule()["resolveMatrixAccountStorageRoot"](...args));
export const resolveMatrixChannelConfig = ((...args) => loadFacadeModule()["resolveMatrixChannelConfig"](...args));
export const resolveMatrixCredentialsDir = ((...args) => loadFacadeModule()["resolveMatrixCredentialsDir"](...args));
export const resolveMatrixCredentialsPath = ((...args) => loadFacadeModule()["resolveMatrixCredentialsPath"](...args));
export const resolveMatrixDefaultOrOnlyAccountId = ((...args) => loadFacadeModule()["resolveMatrixDefaultOrOnlyAccountId"](...args));
export const resolveMatrixLegacyFlatStoragePaths = ((...args) => loadFacadeModule()["resolveMatrixLegacyFlatStoragePaths"](...args));
//# sourceMappingURL=matrix-helper.js.map