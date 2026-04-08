import { loadBundledPluginPublicSurfaceModuleSync } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "anthropic",
        artifactBasename: "api.js",
    });
}
export const CLAUDE_CLI_BACKEND_ID = loadFacadeModule()["CLAUDE_CLI_BACKEND_ID"];
export const isClaudeCliProvider = ((...args) => loadFacadeModule()["isClaudeCliProvider"](...args));
//# sourceMappingURL=anthropic-cli.js.map