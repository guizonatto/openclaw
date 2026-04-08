import { loadTaskRegistrySnapshotFromJson, saveTaskRegistrySnapshotToJson, } from "./task-registry.store.json.js";
const defaultTaskRegistryStore = {
    loadSnapshot: loadTaskRegistrySnapshotFromJson,
    saveSnapshot: saveTaskRegistrySnapshotToJson,
};
let configuredTaskRegistryStore = defaultTaskRegistryStore;
let configuredTaskRegistryHooks = null;
export function getTaskRegistryStore() {
    return configuredTaskRegistryStore;
}
export function getTaskRegistryHooks() {
    return configuredTaskRegistryHooks;
}
export function configureTaskRegistryRuntime(params) {
    if (params.store) {
        configuredTaskRegistryStore = params.store;
    }
    if ("hooks" in params) {
        configuredTaskRegistryHooks = params.hooks ?? null;
    }
}
export function resetTaskRegistryRuntimeForTests() {
    configuredTaskRegistryStore = defaultTaskRegistryStore;
    configuredTaskRegistryHooks = null;
}
//# sourceMappingURL=task-registry.store.js.map