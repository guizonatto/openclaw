export type EvolutionChannelStatus = {
  configured: boolean;
  connected: boolean;
  instanceName: string | null;
  baseUrl: string | null;
  webhookPath: string | null;
  probe?: unknown;
  lastWebhookEvent?: string | null;
  lastWebhookAt?: number | null;
  lastInboundMessageId?: string | null;
  lastError?: string | null;
};

export function buildEvolutionDraftStatus(params: {
  configured: boolean;
  connected?: boolean;
  instanceName: string | null;
  baseUrl: string | null;
  webhookPath: string | null;
  lastWebhookEvent?: string | null;
  lastWebhookAt?: number | null;
  lastInboundMessageId?: string | null;
  lastError?: string | null;
}): EvolutionChannelStatus {
  return {
    configured: params.configured,
    connected: params.connected ?? false,
    instanceName: params.instanceName,
    baseUrl: params.baseUrl,
    webhookPath: params.webhookPath,
    lastWebhookEvent: params.lastWebhookEvent ?? null,
    lastWebhookAt: params.lastWebhookAt ?? null,
    lastInboundMessageId: params.lastInboundMessageId ?? null,
    lastError: params.lastError ?? null,
  };
}

export function extractEvolutionConnected(probe: Record<string, unknown> | null): boolean {
  if (!probe) {
    return false;
  }
  const instance = probe.instance;
  if (instance && typeof instance === "object" && !Array.isArray(instance)) {
    const state = (instance as { state?: unknown }).state;
    if (typeof state === "string") {
      const normalized = state.toLowerCase();
      return normalized === "open" || normalized === "connected";
    }
  }
  const state = probe.state;
  if (typeof state === "string") {
    const normalized = state.toLowerCase();
    return normalized === "open" || normalized === "connected";
  }
  return false;
}
