import { createLazyFacadeObjectValue, loadBundledPluginPublicSurfaceModuleSync, } from "./facade-runtime.js";
function loadFacadeModule() {
    return loadBundledPluginPublicSurfaceModuleSync({
        dirName: "speech-core",
        artifactBasename: "runtime-api.js",
    });
}
export const _test = createLazyFacadeObjectValue(() => loadFacadeModule()["_test"]);
export const buildTtsSystemPromptHint = ((...args) => loadFacadeModule()["buildTtsSystemPromptHint"](...args));
export const getLastTtsAttempt = ((...args) => loadFacadeModule()["getLastTtsAttempt"](...args));
export const getResolvedSpeechProviderConfig = ((...args) => loadFacadeModule()["getResolvedSpeechProviderConfig"](...args));
export const getTtsMaxLength = ((...args) => loadFacadeModule()["getTtsMaxLength"](...args));
export const getTtsProvider = ((...args) => loadFacadeModule()["getTtsProvider"](...args));
export const isSummarizationEnabled = ((...args) => loadFacadeModule()["isSummarizationEnabled"](...args));
export const isTtsEnabled = ((...args) => loadFacadeModule()["isTtsEnabled"](...args));
export const isTtsProviderConfigured = ((...args) => loadFacadeModule()["isTtsProviderConfigured"](...args));
export const listSpeechVoices = ((...args) => loadFacadeModule()["listSpeechVoices"](...args));
export const maybeApplyTtsToPayload = ((...args) => loadFacadeModule()["maybeApplyTtsToPayload"](...args));
export const resolveTtsAutoMode = ((...args) => loadFacadeModule()["resolveTtsAutoMode"](...args));
export const resolveTtsConfig = ((...args) => loadFacadeModule()["resolveTtsConfig"](...args));
export const resolveTtsPrefsPath = ((...args) => loadFacadeModule()["resolveTtsPrefsPath"](...args));
export const resolveTtsProviderOrder = ((...args) => loadFacadeModule()["resolveTtsProviderOrder"](...args));
export const setLastTtsAttempt = ((...args) => loadFacadeModule()["setLastTtsAttempt"](...args));
export const setSummarizationEnabled = ((...args) => loadFacadeModule()["setSummarizationEnabled"](...args));
export const setTtsAutoMode = ((...args) => loadFacadeModule()["setTtsAutoMode"](...args));
export const setTtsEnabled = ((...args) => loadFacadeModule()["setTtsEnabled"](...args));
export const setTtsMaxLength = ((...args) => loadFacadeModule()["setTtsMaxLength"](...args));
export const setTtsProvider = ((...args) => loadFacadeModule()["setTtsProvider"](...args));
export const synthesizeSpeech = ((...args) => loadFacadeModule()["synthesizeSpeech"](...args));
export const textToSpeech = ((...args) => loadFacadeModule()["textToSpeech"](...args));
export const textToSpeechTelephony = ((...args) => loadFacadeModule()["textToSpeechTelephony"](...args));
//# sourceMappingURL=speech-runtime.js.map