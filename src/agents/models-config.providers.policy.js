import { applyProviderNativeStreamingUsageCompatWithPlugin, normalizeProviderConfigWithPlugin, resolveProviderConfigApiKeyWithPlugin, resolveProviderRuntimePlugin, } from "../plugins/provider-runtime.js";
export function applyNativeStreamingUsageCompat(providers) {
    let changed = false;
    const nextProviders = {};
    for (const [providerKey, provider] of Object.entries(providers)) {
        const nextProvider = applyProviderNativeStreamingUsageCompatWithPlugin({
            provider: providerKey,
            context: {
                provider: providerKey,
                providerConfig: provider,
            },
        }) ?? provider;
        nextProviders[providerKey] = nextProvider;
        changed ||= nextProvider !== provider;
    }
    return changed ? nextProviders : providers;
}
export function normalizeProviderSpecificConfig(providerKey, provider) {
    return (normalizeProviderConfigWithPlugin({
        provider: providerKey,
        context: {
            provider: providerKey,
            providerConfig: provider,
        },
    }) ?? provider);
}
export function resolveProviderConfigApiKeyResolver(providerKey) {
    if (!resolveProviderRuntimePlugin({ provider: providerKey })?.resolveConfigApiKey) {
        return undefined;
    }
    return (env) => {
        const resolved = resolveProviderConfigApiKeyWithPlugin({
            provider: providerKey,
            env,
            context: {
                provider: providerKey,
                env,
            },
        });
        return resolved?.trim() || undefined;
    };
}
//# sourceMappingURL=models-config.providers.policy.js.map