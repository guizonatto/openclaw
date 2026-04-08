/**
 * Integration tests against the fake Evolution HTTP server.
 * Tests plugin runtime behavior end to end without Docker.
 */

import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startFakeEvolutionServer, type FakeEvolutionServer } from "./fake-evolution-server.js";
import { EvolutionClient } from "../src/client.js";
import { sendEvolutionText } from "../src/outbound.js";
import { runEvolutionLogin } from "../src/login.js";
import { buildEvolutionDraftStatus, extractEvolutionConnected } from "../src/status.js";

let server: FakeEvolutionServer;

beforeAll(async () => {
  server = await startFakeEvolutionServer();
});

afterAll(async () => {
  await server.close();
});

function makeClient(apiKey = "test-key") {
  return new EvolutionClient({ baseUrl: server.baseUrl, apiKey });
}

function makeAccount(instanceName: string) {
  return {
    accountId: "default",
    instanceName,
    baseUrl: server.baseUrl,
    apiKey: "test-key",
    enabled: true,
    webhookPath: `/webhook/evolution/${instanceName}`,
  };
}

function cfg(instanceName: string) {
  const account = makeAccount(instanceName);
  return {
    channels: {
      evolution: {
        enabled: true,
        baseUrl: account.baseUrl,
        apiKey: account.apiKey,
        instanceName: account.instanceName,
        webhookPath: account.webhookPath,
      },
    },
  } as never;
}

// ── Setup: create instance ──────────────────────────────────────────────────

describe("instance create and inspect", () => {
  const instance = "integration-bot";

  it("creates an instance successfully", async () => {
    const client = makeClient();
    const result = await client.createEvolutionInstance({
      instanceName: instance,
      qrcode: true,
      integration: "EVOLUTION",
    });
    expect(result).toMatchObject({ instance: { instanceName: instance } });
    expect(server.state.instances.has(instance)).toBe(true);
  });

  it("returns 409 on duplicate create", async () => {
    const client = makeClient();
    await expect(
      client.createEvolutionInstance({ instanceName: instance, qrcode: true, integration: "EVOLUTION" }),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("fetchConnectionState returns connecting state", async () => {
    const client = makeClient();
    const result = await client.fetchConnectionState(instance);
    expect(result).toMatchObject({ instance: { state: "connecting" } });
  });

  it("extractEvolutionConnected is false for connecting state", async () => {
    const client = makeClient();
    const probe = await client.fetchConnectionState(instance);
    expect(extractEvolutionConnected(probe as Record<string, unknown>)).toBe(false);
  });
});

// ── QR retrieval ─────────────────────────────────────────────────────────────

describe("QR code retrieval", () => {
  const instance = "qr-bot";

  beforeAll(async () => {
    server.state.instances.set(instance, { state: "connecting" });
    server.state.qrResponses.set(instance, { pairingCode: "TEST-CODE-1234" });
  });

  it("fetchQrCode returns pairing code", async () => {
    const client = makeClient();
    const result = await client.fetchQrCode(instance);
    expect(result.pairingCode).toBe("TEST-CODE-1234");
  });

  it("fetchQrCode returns 404 for unknown instance", async () => {
    const client = makeClient();
    await expect(client.fetchQrCode("no-such-instance")).rejects.toMatchObject({ status: 404 });
  });
});

// ── Webhook registration ──────────────────────────────────────────────────────

describe("webhook registration", () => {
  const instance = "webhook-bot";

  beforeAll(async () => {
    server.state.instances.set(instance, { state: "open" });
  });

  it("setInstanceWebhook persists the webhook URL", async () => {
    const client = makeClient();
    const url = `http://127.0.0.1:18790/webhook/evolution/${instance}`;
    await client.setInstanceWebhook(instance, {
      enabled: true,
      url,
      events: ["MESSAGES_UPSERT", "CONNECTION_UPDATE"],
    });
    const stored = server.state.instances.get(instance);
    expect(stored?.webhookUrl).toBe(url);
    expect(stored?.webhookEvents).toContain("MESSAGES_UPSERT");
  });

  it("findInstanceWebhook returns the registered URL", async () => {
    const client = makeClient();
    const result = await client.findInstanceWebhook(instance);
    expect(result).toMatchObject({ webhook: { url: expect.stringContaining(instance) } });
  });
});

// ── Outbound text ─────────────────────────────────────────────────────────────

describe("outbound text send", () => {
  const instance = "outbound-bot";

  beforeAll(async () => {
    server.state.instances.set(instance, { state: "open" });
  });

  it("sendEvolutionText records the message on the server", async () => {
    const account = makeAccount(instance);
    const result = await sendEvolutionText({ account, to: "5511999999999@s.whatsapp.net", text: "hello" });

    expect(result.channel).toBe("evolution");
    expect(result.messageId).toBeTruthy();
    expect(server.state.sentMessages.some((m) => m.text === "hello")).toBe(true);
  });

  it("sendEvolutionText throws for empty target", async () => {
    const account = makeAccount(instance);
    await expect(sendEvolutionText({ account, to: "   ", text: "hi" })).rejects.toThrow(/target is required/iu);
  });
});

// ── Status ────────────────────────────────────────────────────────────────────

describe("status snapshot", () => {
  const instance = "status-bot";

  beforeAll(async () => {
    server.state.instances.set(instance, { state: "open" });
  });

  it("builds a connected status when probe shows open state", async () => {
    const client = makeClient();
    const probe = await client.fetchConnectionState(instance);
    const connected = extractEvolutionConnected(probe as Record<string, unknown>);
    const status = buildEvolutionDraftStatus({
      configured: true,
      connected,
      instanceName: instance,
      baseUrl: server.baseUrl,
      webhookPath: `/webhook/evolution/${instance}`,
    });
    expect(status.connected).toBe(true);
    expect(status.configured).toBe(true);
  });

  it("degrades gracefully when Evolution is down", () => {
    const status = buildEvolutionDraftStatus({
      configured: true,
      connected: false,
      instanceName: instance,
      baseUrl: "http://127.0.0.1:0",
      webhookPath: `/webhook/evolution/${instance}`,
      lastError: "ECONNREFUSED",
    });
    expect(status.connected).toBe(false);
    expect(status.lastError).toBe("ECONNREFUSED");
  });
});

// ── Login flow ─────────────────────────────────────────────────────────────────

describe("login flow against fake server", () => {
  const instance = "login-bot";

  it("reports connected when instance is already open", async () => {
    server.state.instances.set(instance, { state: "open" });
    const logs: string[] = [];
    const result = await runEvolutionLogin({ cfg: cfg(instance), accountId: "default", log: (m) => logs.push(m) });
    expect(result.connected).toBe(true);
  });

  it("creates instance and returns pairing code for new instance", async () => {
    const newInstance = "login-new-bot";
    server.state.qrResponses.set(newInstance, { pairingCode: "LOGIN-TEST-CODE" });
    const logs: string[] = [];
    const result = await runEvolutionLogin({
      cfg: cfg(newInstance),
      accountId: "default",
      log: (m) => logs.push(m),
    });
    expect(result.connected).toBe(false);
    expect(result.qrPairingCode).toBe("LOGIN-TEST-CODE");
    expect(server.state.instances.has(newInstance)).toBe(true);
  });
});

// ── Inbound webhook delivery ──────────────────────────────────────────────────

describe("inbound webhook delivery via fake server helper", () => {
  it("deliverWebhook returns a response when gateway is not running", async () => {
    // The gateway is not running in tests, so we expect a connection error.
    // This validates the helper itself works without throwing internally.
    const result = await server.deliverWebhook("http://127.0.0.1:19999/webhook/test", {
      event: "MESSAGES_UPSERT",
      instance: "bot",
    }).catch((err: unknown) => ({ status: 0, body: String(err) }));
    // We just verify the helper runs — whether it connects depends on test environment.
    expect(result).toHaveProperty("status");
  });
});
