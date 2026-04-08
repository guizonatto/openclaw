import { describe, expect, it, vi } from "vitest";
import {
  createEvolutionWebhookHandler,
  isEvolutionSelfMessage,
  normalizeEvolutionInboundPayload,
} from "./inbound.js";

vi.mock("../runtime-api.js", () => ({
  dispatchInboundDirectDmWithRuntime: vi.fn(async () => undefined),
}));

let runtimeConfig: unknown = {};

vi.mock("./runtime.js", () => ({
  getEvolutionRuntime: () => ({
    channel: {},
    config: { loadConfig: () => runtimeConfig },
    logger: { info: vi.fn() },
  }),
  patchEvolutionRuntimeState: vi.fn(),
}));

describe("evolution inbound helpers", () => {
  it("detects self-authored messages", () => {
    expect(
      isEvolutionSelfMessage({
        data: {
          key: { fromMe: true },
        },
      }),
    ).toBe(true);
  });

  it("normalizes webhook payloads from data envelopes", () => {
    const normalized = normalizeEvolutionInboundPayload({
      event: "MESSAGES_UPSERT",
      instance: "main",
      data: {
        key: {
          remoteJid: "5511999999999@s.whatsapp.net",
          fromMe: false,
          id: "abc-123",
        },
        pushName: "Test User",
        message: {
          conversation: "hello",
        },
        messageType: "conversation",
      },
    });

    expect(normalized.event).toBe("MESSAGES_UPSERT");
    expect(normalized.messageId).toBe("abc-123");
    expect(normalized.text).toBe("hello");
  });

  it("rejects unknown webhook paths", async () => {
    const handler = createEvolutionWebhookHandler({
      loadConfig: () =>
        ({
          channels: {
            evolution: {
              baseUrl: "http://localhost:8080",
              apiKey: "test-key",
              instanceName: "main",
              webhookPath: "/webhook/evolution/main",
            },
          },
        }) as never,
    });
    const req = {
      method: "POST",
      url: "/webhook/evolution/unknown",
      [Symbol.asyncIterator]: async function* () {
        yield Buffer.from("{}");
      },
    };
    const res = {
      statusCode: 200,
      headers: {},
      setHeader: vi.fn(),
      end: vi.fn(),
    };

    await handler(req as never, res as never);
    expect(res.statusCode).toBe(404);
  });

  it("acknowledges self-authored messages without dispatch", async () => {
    const handler = createEvolutionWebhookHandler({
      loadConfig: () =>
        ({
          channels: {
            evolution: {
              baseUrl: "http://localhost:8080",
              apiKey: "test-key",
              instanceName: "main",
              webhookPath: "/webhook/evolution/main",
            },
          },
        }) as never,
      logInfo: vi.fn(),
    });
    const req = {
      method: "POST",
      url: "/webhook/evolution/main",
      [Symbol.asyncIterator]: async function* () {
        yield Buffer.from(
          JSON.stringify({
            event: "MESSAGES_UPSERT",
            instance: "main",
            data: {
              key: {
                remoteJid: "5511999999999@s.whatsapp.net",
                fromMe: true,
                id: "self-1",
              },
              message: {
                conversation: "hello",
              },
            },
          }),
        );
      },
    };
    const writes: string[] = [];
    const res = {
      statusCode: 200,
      headers: {},
      setHeader: vi.fn(),
      end: vi.fn((value?: string) => {
        if (value) {
          writes.push(value);
        }
      }),
    };

    await handler(req as never, res as never);
    expect(res.statusCode).toBe(202);
    expect(writes[0]).toContain("\"reason\":\"fromMe\"");
  });

  it("rejects malformed payloads", async () => {
    const handler = createEvolutionWebhookHandler({
      loadConfig: () =>
        ({
          channels: {
            evolution: {
              baseUrl: "http://localhost:8080",
              apiKey: "test-key",
              instanceName: "main",
              webhookPath: "/webhook/evolution/main",
            },
          },
        }) as never,
    });
    const req = {
      method: "POST",
      url: "/webhook/evolution/main",
      [Symbol.asyncIterator]: async function* () {
        yield Buffer.from("{not-json}");
      },
    };
    const writes: string[] = [];
    const res = {
      statusCode: 200,
      headers: {} as Record<string, string>,
      setHeader: vi.fn(),
      end: vi.fn((value?: string) => {
        if (value) {
          writes.push(value);
        }
      }),
    };

    await handler(req as never, res as never);
    expect(res.statusCode).toBe(400);
    expect(writes[0]).toContain("\"ok\":false");
  });

  it("dedupes repeated inbound messages", async () => {
    runtimeConfig = {
      channels: {
        evolution: {
          baseUrl: "http://localhost:8080",
          apiKey: "test-key",
          instanceName: "main",
          webhookPath: "/webhook/evolution/main",
        },
      },
    };
    const handler = createEvolutionWebhookHandler();
    const makeReq = () => ({
      method: "POST",
      url: "/webhook/evolution/main",
      [Symbol.asyncIterator]: async function* () {
        yield Buffer.from(
          JSON.stringify({
            event: "MESSAGES_UPSERT",
            instance: "main",
            data: {
              key: {
                remoteJid: "5511999999999@s.whatsapp.net",
                fromMe: false,
                id: "dup-1",
              },
              message: {
                conversation: "hello",
              },
            },
          }),
        );
      },
    });
    const writes: string[] = [];
    const res = {
      statusCode: 200,
      headers: {} as Record<string, string>,
      setHeader: vi.fn(),
      end: vi.fn((value?: string) => {
        if (value) {
          writes.push(value);
        }
      }),
    };

    await handler(makeReq() as never, res as never);
    await handler(makeReq() as never, res as never);
    expect(writes[0]).toContain("\"accepted\":true");
    expect(writes[1]).toContain("\"reason\":\"duplicate\"");
  });

  it("acknowledges payloads missing a message body", async () => {
    const handler = createEvolutionWebhookHandler({
      loadConfig: () =>
        ({
          channels: {
            evolution: {
              baseUrl: "http://localhost:8080",
              apiKey: "test-key",
              instanceName: "main",
              webhookPath: "/webhook/evolution/main",
            },
          },
        }) as never,
    });
    const req = {
      method: "POST",
      url: "/webhook/evolution/main",
      [Symbol.asyncIterator]: async function* () {
        yield Buffer.from(
          JSON.stringify({
            event: "MESSAGES_UPSERT",
            instance: "main",
            data: {
              key: {
                remoteJid: "5511999999999@s.whatsapp.net",
                fromMe: false,
                id: "missing-1",
              },
            },
          }),
        );
      },
    };
    const writes: string[] = [];
    const res = {
      statusCode: 200,
      headers: {} as Record<string, string>,
      setHeader: vi.fn(),
      end: vi.fn((value?: string) => {
        if (value) {
          writes.push(value);
        }
      }),
    };

    await handler(req as never, res as never);
    expect(res.statusCode).toBe(202);
    expect(writes[0]).toContain("\"reason\":\"no-message\"");
  });
});
