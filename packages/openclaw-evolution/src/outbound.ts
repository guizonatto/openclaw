// OutboundDeliveryResult não existe mais no SDK, usar tipo genérico
import type { ResolvedEvolutionAccount } from "./accounts.js";
import { EvolutionClient } from "./client.js";

export function normalizeEvolutionTarget(raw: string): string | null {
  const normalized = raw.trim();
  return normalized.length > 0 ? normalized : null;
}

export async function sendEvolutionText(params: {
  account: ResolvedEvolutionAccount;
  to: string;
  text: string;
}): Promise<any> {
  const normalizedTarget = normalizeEvolutionTarget(params.to);
  if (!normalizedTarget) {
    throw new Error("Evolution target is required.");
  }
  if (!params.account.baseUrl || !params.account.apiKey || !params.account.instanceName) {
    throw new Error("Evolution account is not fully configured.");
  }

  const client = new EvolutionClient({
    baseUrl: params.account.baseUrl,
    apiKey: params.account.apiKey,
  });
  const result = await client.sendText(params.account.instanceName, {
    number: normalizedTarget,
    text: params.text,
    delay: 0,
    linkPreview: true,
  });

  return {
    channel: "evolution",
    messageId: result.key?.id ?? `evolution:${Date.now()}`,
    chatId: result.key?.remoteJid ?? normalizedTarget,
    meta: {
      fromMe: result.key?.fromMe ?? true,
      status: result.status ?? null,
    },
  };
}
