import { buildChannelConfigSchema } from "openclaw/plugin-sdk/core";
import type { ChannelConfigSchema } from "openclaw/plugin-sdk";
import { z } from "zod";

const EvolutionAccountConfigSchema = z
  .object({
    baseUrl: z.string().url().optional(),
    apiKey: z.string().min(1).optional(),
    instanceName: z.string().min(1).optional(),
    webhookPath: z.string().min(1).optional(),
    dmPolicy: z.enum(["allowlist", "disabled", "open", "pairing"]).optional(),
    allowFrom: z.array(z.string().min(1)).optional(),
    groupPolicy: z.enum(["allowlist", "disabled", "open"]).optional(),
  })
  .strict();

export const EvolutionConfigSchema = EvolutionAccountConfigSchema.extend({
  accounts: z.record(z.string().min(1), EvolutionAccountConfigSchema).optional(),
}).strict();

export const EvolutionChannelConfigSchema: ChannelConfigSchema = buildChannelConfigSchema(EvolutionConfigSchema as any);
