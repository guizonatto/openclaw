import { describe, expect, it, vi } from "vitest";
import type { ResolvedEvolutionAccount } from "./accounts.js";
import { normalizeEvolutionTarget, sendEvolutionText } from "./outbound.js";

let lastClientConfig: { baseUrl: string; apiKey: string } | null = null;
let sendTextSpy: ReturnType<typeof vi.fn> | null = null;

vi.mock("./client.js", () => ({
  EvolutionClient: class EvolutionClientMock {
    constructor(config: { baseUrl: string; apiKey: string }) {
      lastClientConfig = config;
    }
    async sendText(_instance: string, _payload: unknown) {
      if (!sendTextSpy) {
        sendTextSpy = vi.fn();
      }
      sendTextSpy(_instance, _payload);
      return {
        key: {
          id: "msg-1",
          remoteJid: "5511999999999@s.whatsapp.net",
          fromMe: true,
        },
        status: "sent",
      };
    }
  },
}));

const baseAccount: ResolvedEvolutionAccount = {
  accountId: "default",
  enabled: true,
  config: {},
  baseUrl: "http://localhost:8080",
  apiKey: "test-key",
  instanceName: "main",
  webhookPath: "/webhook/evolution/main",
};

describe("evolution outbound helpers", () => {
  it("normalizes targets", () => {
    expect(normalizeEvolutionTarget(" 5511@s.whatsapp.net ")).toBe("5511@s.whatsapp.net");
    expect(normalizeEvolutionTarget("   ")).toBeNull();
  });

  it("rejects empty targets", async () => {
    await expect(
      sendEvolutionText({
        account: baseAccount,
        to: "   ",
        text: "hello",
      }),
    ).rejects.toThrow("Evolution target is required.");
  });

  it("requires a fully configured account", async () => {
    await expect(
      sendEvolutionText({
        account: {
          ...baseAccount,
          apiKey: null,
        },
        to: "5511@s.whatsapp.net",
        text: "hello",
      }),
    ).rejects.toThrow("Evolution account is not fully configured.");
  });

  it("sends text through the Evolution client", async () => {
    sendTextSpy = vi.fn();
    const result = await sendEvolutionText({
      account: baseAccount,
      to: "5511999999999@s.whatsapp.net",
      text: "hello",
    });

    expect(lastClientConfig).toEqual({
      baseUrl: "http://localhost:8080",
      apiKey: "test-key",
    });
    expect(sendTextSpy).toHaveBeenCalledWith("main", {
      number: "5511999999999@s.whatsapp.net",
      text: "hello",
      delay: 0,
      linkPreview: true,
    });
    expect(result.messageId).toBe("msg-1");
    expect(result.chatId).toBe("5511999999999@s.whatsapp.net");
  });
});
