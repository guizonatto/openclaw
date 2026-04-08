import { createChatChannelPlugin, createDefaultChannelRuntimeState, type OpenClawConfig } from "openclaw/plugin-sdk";
import { createComputedAccountStatusAdapter } from "openclaw/plugin-sdk/status-helpers";
import { EvolutionChannelConfigSchema } from "./config-schema.js";
import {
  DEFAULT_EVOLUTION_ACCOUNT_ID,
  listEvolutionAccountIds,
  resolveEvolutionAccount,
  type ResolvedEvolutionAccount,
} from "./accounts.js";
import { EvolutionClient } from "./client.js";
import { sendEvolutionText } from "./outbound.js";
import { evolutionSetupAdapter } from "./setup-core.js";
import { runEvolutionLogin } from "./login.js";
import { buildEvolutionDraftStatus, extractEvolutionConnected } from "./status.js";

export const evolutionPlugin = createChatChannelPlugin<ResolvedEvolutionAccount>({
  base: {
    id: "evolution",
    meta: {
      id: "evolution",
      label: "Evolution",
      selectionLabel: "Evolution (API bridge)",
      docsLabel: "evolution",
      docsPath: "https://docs.openclaw.ai/plugins/sdk-channel-plugins",
      blurb: "Draft Evolution API channel plugin.",
      aliases: ["evo", "evolution-api"],
      order: 90,
    },
    setup: evolutionSetupAdapter,
    capabilities: {
      chatTypes: ["direct"],
      media: false,
      reactions: false,
      threads: false,
      polls: false,
      nativeCommands: false,
      blockStreaming: false,
    },
    reload: { configPrefixes: ["channels.evolution"] },
    configSchema: EvolutionChannelConfigSchema,
    config: {
      listAccountIds: (cfg) => listEvolutionAccountIds(cfg),
      resolveAccount: (cfg, accountId) => resolveEvolutionAccount(cfg, accountId),
      defaultAccountId: () => DEFAULT_EVOLUTION_ACCOUNT_ID,
      isConfigured: (account) =>
        Boolean(account.baseUrl && account.apiKey && account.instanceName),
      describeAccount: (account) => ({
        accountId: account.accountId,
        name: account.instanceName ?? account.accountId,
        enabled: account.enabled,
        configured: Boolean(account.baseUrl && account.apiKey && account.instanceName),
        extra: {
          baseUrl: account.baseUrl,
          webhookPath: account.webhookPath,
        },
      }),
    },
    status: createComputedAccountStatusAdapter({
      defaultRuntime: createDefaultChannelRuntimeState(DEFAULT_EVOLUTION_ACCOUNT_ID),
      buildChannelSummary: ({ snapshot }: { snapshot: any }) =>
        buildEvolutionDraftStatus({
          configured: snapshot.configured ?? false,
          instanceName: snapshot.instanceName ?? null,
          baseUrl: snapshot.baseUrl ?? null,
          webhookPath: snapshot.webhookPath ?? null,
          connected: snapshot.connected ?? false,
        }),
      probeAccount: async ({ account }: { account: any }) => {
        if (!account.baseUrl || !account.apiKey || !account.instanceName) {
          return {};
        }
        const client = new EvolutionClient({
          baseUrl: account.baseUrl,
          apiKey: account.apiKey,
        });
        return await client.fetchConnectionState(account.instanceName);
      },
      resolveAccountSnapshot: ({ account, probe }: { account: any; probe: any }) => {
        const connected = extractEvolutionConnected((probe as Record<string, unknown> | null) ?? null);
        return {
          accountId: account.accountId,
          name: account.instanceName ?? account.accountId,
          enabled: account.enabled,
          configured: Boolean(account.baseUrl && account.apiKey && account.instanceName),
          instanceName: account.instanceName ?? null,
          baseUrl: account.baseUrl ?? null,
          webhookPath: account.webhookPath ?? null,
          connected,
          probe,
        };
      },
    }),
  },
  pairing: {
    idLabel: "remoteJid",
  },
  threading: {
    topLevelReplyToMode: "reply",
  },
  // auth removido, ajuste conforme SDK se necessário
  outbound: {
    deliveryMode: "direct",
    sendText: async ({ cfg, accountId, to, text }) => {
      const account = resolveEvolutionAccount(cfg, accountId);
      return await sendEvolutionText({
        account,
        to,
        text,
      });
    },
  },
});
