import type { OpenClawConfig } from "openclaw/plugin-sdk/core";
import type { EvolutionAccountConfig, EvolutionConfigSection } from "./types.js";

export type ResolvedEvolutionAccount = {
  accountId: string;
  enabled: boolean;
  config: EvolutionAccountConfig;
  baseUrl: string | null;
  apiKey: string | null;
  instanceName: string | null;
  webhookPath: string | null;
};

export const DEFAULT_EVOLUTION_ACCOUNT_ID = "default";

function getSection(cfg: OpenClawConfig): EvolutionConfigSection {
  const pluginConfig =
    (cfg.plugins?.entries?.evolution?.config as EvolutionConfigSection | undefined) ?? {};
  if (Object.keys(pluginConfig).length > 0) {
    return pluginConfig;
  }
  return (cfg.channels?.evolution as EvolutionConfigSection | undefined) ?? {};
}

export function listEvolutionAccountIds(cfg: OpenClawConfig): string[] {
  const section = getSection(cfg);
  const ids = Object.keys(section.accounts ?? {});
  return ids.length > 0 ? ids : [DEFAULT_EVOLUTION_ACCOUNT_ID];
}

export function resolveEvolutionAccount(
  cfg: OpenClawConfig,
  accountId?: string | null,
): ResolvedEvolutionAccount {
  const section = getSection(cfg);
  const resolvedAccountId = (accountId?.trim() || DEFAULT_EVOLUTION_ACCOUNT_ID) as string;
  const scoped =
    resolvedAccountId === DEFAULT_EVOLUTION_ACCOUNT_ID
      ? section
      : { ...section, ...(section.accounts?.[resolvedAccountId] ?? {}) };

  return {
    accountId: resolvedAccountId,
    enabled: true,
    config: scoped,
    baseUrl: scoped.baseUrl?.trim() || null,
    apiKey: scoped.apiKey?.trim() || null,
    instanceName: scoped.instanceName?.trim() || null,
    webhookPath: scoped.webhookPath?.trim() || null,
  };
}
