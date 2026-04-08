export type EvolutionAccountConfig = {
  baseUrl?: string;
  apiKey?: string;
  instanceName?: string;
  webhookPath?: string;
  dmPolicy?: string;
  allowFrom?: string[];
  groupPolicy?: string;
};

export type EvolutionConfigSection = EvolutionAccountConfig & {
  accounts?: Record<string, EvolutionAccountConfig>;
};

export type EvolutionInstanceCreateRequest = {
  instanceName: string;
  token?: string;
  number?: string;
  qrcode: boolean;
  integration: "EVOLUTION";
};

export type EvolutionWebhookEvent =
  | "CONNECTION_UPDATE"
  | "MESSAGES_DELETE"
  | "MESSAGES_UPDATE"
  | "MESSAGES_UPSERT"
  | "QRCODE_UPDATED"
  | "SEND_MESSAGE";

export type EvolutionWebhookConfig = {
  enabled: boolean;
  url: string;
  webhookByEvents?: boolean;
  webhookBase64?: boolean;
  events?: EvolutionWebhookEvent[];
  headers?: Record<string, string>;
};

export type EvolutionSetWebhookRequest = {
  webhook: EvolutionWebhookConfig;
};

export type EvolutionTextSendRequest = {
  number: string;
  text: string;
  delay?: number;
  linkPreview?: boolean;
};

export type EvolutionSendMessageResponse = {
  key?: {
    remoteJid?: string;
    fromMe?: boolean;
    id?: string;
  };
  messageTimestamp?: string;
  status?: string;
};

export type EvolutionQrCodeResponse = {
  pairingCode?: string | null;
  code?: string | null;
  base64?: string | null;
  count?: number | null;
};
