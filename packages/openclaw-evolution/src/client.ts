import type {
  EvolutionInstanceCreateRequest,
  EvolutionQrCodeResponse,
  EvolutionSendMessageResponse,
  EvolutionWebhookConfig,
  EvolutionTextSendRequest,
} from "./types.js";

export type EvolutionClientConfig = {
  baseUrl: string;
  apiKey: string;
  timeoutMs?: number;
};

export class EvolutionClientError extends Error {
  readonly status: number;
  readonly body: string;

  constructor(message: string, status: number, body: string) {
    super(message);
    this.name = "EvolutionClientError";
    this.status = status;
    this.body = body;
  }
}

export class EvolutionClient {
  readonly baseUrl: string;
  readonly apiKey: string;
  readonly timeoutMs: number;

  constructor(config: EvolutionClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/u, "");
    this.apiKey = config.apiKey;
    this.timeoutMs = config.timeoutMs ?? 10_000;
  }

  private async request<T>(path: string, init: RequestInit): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => { controller.abort(); }, this.timeoutMs);
    let response: Response;
    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          apikey: this.apiKey,
          ...(init.headers ?? {}),
        },
      });
    } finally {
      clearTimeout(timer);
    }

    const body = await response.text();
    if (!response.ok) {
      throw new EvolutionClientError(
        `Evolution request failed for ${path}`,
        response.status,
        body,
      );
    }

    return body ? (JSON.parse(body) as T) : ({} as T);
  }

  async createEvolutionInstance(
    payload: EvolutionInstanceCreateRequest,
  ): Promise<Record<string, unknown>> {
    return await this.request("/instance/create", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async fetchConnectionState(instanceName: string): Promise<Record<string, unknown>> {
    return await this.request(`/instance/connectionState/${instanceName}`, {
      method: "GET",
    });
  }

  async setInstanceWebhook(
    instanceName: string,
    payload: EvolutionWebhookConfig,
  ): Promise<Record<string, unknown>> {
    return await this.request(`/webhook/set/${instanceName}`, {
      method: "POST",
      body: JSON.stringify({ webhook: payload }),
    });
  }

  async findInstanceWebhook(instanceName: string): Promise<Record<string, unknown>> {
    return await this.request(`/webhook/find/${instanceName}`, {
      method: "GET",
    });
  }

  async fetchQrCode(instanceName: string): Promise<EvolutionQrCodeResponse> {
    return await this.request(`/instance/connect/${instanceName}`, {
      method: "GET",
    });
  }

  async sendText(
    instanceName: string,
    payload: EvolutionTextSendRequest,
  ): Promise<EvolutionSendMessageResponse> {
    return await this.request(`/message/sendText/${instanceName}`, {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }
}
