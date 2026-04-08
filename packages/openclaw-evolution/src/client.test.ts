import { afterEach, describe, expect, it, vi } from "vitest";
import { EvolutionClient, EvolutionClientError } from "./client.js";

function makeFetch(opts: { ok: boolean; status?: number; body?: string }) {
  return vi.fn(async () => ({
    ok: opts.ok,
    status: opts.status ?? (opts.ok ? 200 : 500),
    text: async () => opts.body ?? "",
  }));
}

describe("EvolutionClient", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("sends text using the documented endpoint", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      text: async () =>
        JSON.stringify({
          key: {
            remoteJid: "5511999999999",
            fromMe: true,
            id: "abc-123",
          },
          status: "PENDING",
        }),
    }));
    vi.stubGlobal("fetch", fetchMock);

    const client = new EvolutionClient({
      baseUrl: "http://localhost:8080/",
      apiKey: "test-key",
    });
    const result = await client.sendText("main", {
      number: "5511999999999",
      text: "hello",
    });

    expect(result.key?.id).toBe("abc-123");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/message/sendText/main",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          apikey: "test-key",
        }),
      }),
    );
  });

  it("throws a typed error on non-2xx responses", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 401,
        text: async () => "unauthorized",
      })),
    );

    const client = new EvolutionClient({
      baseUrl: "http://localhost:8080",
      apiKey: "bad-key",
    });

    await expect(
      client.fetchConnectionState("main"),
    ).rejects.toMatchObject({
      name: "EvolutionClientError",
      status: 401,
    });
  });

  it("strips trailing slash from baseUrl", () => {
    const client = new EvolutionClient({ baseUrl: "http://localhost:8080///", apiKey: "k" });
    expect(client.baseUrl).toBe("http://localhost:8080");
  });

  it("uses the default 10s timeout", () => {
    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k" });
    expect(client.timeoutMs).toBe(10_000);
  });

  it("respects a custom timeoutMs", () => {
    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k", timeoutMs: 3_000 });
    expect(client.timeoutMs).toBe(3_000);
  });

  it("createEvolutionInstance posts to /instance/create", async () => {
    const fetchMock = makeFetch({ ok: true, body: JSON.stringify({ instance: { instanceName: "bot" } }) });
    vi.stubGlobal("fetch", fetchMock);

    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k" });
    const result = await client.createEvolutionInstance({
      instanceName: "bot",
      qrcode: true,
      integration: "EVOLUTION",
    });

    expect(result).toMatchObject({ instance: { instanceName: "bot" } });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/instance/create",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("fetchConnectionState GETs /instance/connectionState/:name", async () => {
    const fetchMock = makeFetch({ ok: true, body: JSON.stringify({ instance: { state: "open" } }) });
    vi.stubGlobal("fetch", fetchMock);

    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k" });
    const result = await client.fetchConnectionState("bot");

    expect(result).toMatchObject({ instance: { state: "open" } });
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/instance/connectionState/bot",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("setInstanceWebhook wraps payload in a webhook key", async () => {
    const fetchMock = makeFetch({ ok: true, body: JSON.stringify({ webhook: { enabled: true } }) });
    vi.stubGlobal("fetch", fetchMock);

    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k" });
    await client.setInstanceWebhook("bot", {
      enabled: true,
      url: "http://127.0.0.1:18790/webhook/evolution/bot",
    });

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const sent = JSON.parse(init.body as string) as Record<string, unknown>;
    expect(sent).toHaveProperty("webhook");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/webhook/set/bot",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("findInstanceWebhook GETs /webhook/find/:name", async () => {
    const fetchMock = makeFetch({ ok: true, body: JSON.stringify({ webhook: { url: "http://x" } }) });
    vi.stubGlobal("fetch", fetchMock);

    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k" });
    await client.findInstanceWebhook("bot");

    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/webhook/find/bot",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("fetchQrCode GETs /instance/connect/:name", async () => {
    const fetchMock = makeFetch({
      ok: true,
      body: JSON.stringify({ pairingCode: "ABC-123", base64: null, count: 1 }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k" });
    const result = await client.fetchQrCode("bot");

    expect(result.pairingCode).toBe("ABC-123");
    expect(fetchMock).toHaveBeenCalledWith(
      "http://localhost:8080/instance/connect/bot",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("injects apikey header on all requests", async () => {
    const fetchMock = makeFetch({ ok: true, body: "{}" });
    vi.stubGlobal("fetch", fetchMock);

    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "secret-key" });
    await client.fetchConnectionState("bot");

    const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>)["apikey"]).toBe("secret-key");
  });

  it("EvolutionClientError carries status and body", async () => {
    vi.stubGlobal("fetch", makeFetch({ ok: false, status: 422, body: "unprocessable" }));

    const client = new EvolutionClient({ baseUrl: "http://localhost:8080", apiKey: "k" });
    let thrown: unknown;
    try {
      await client.fetchConnectionState("bot");
    } catch (err: unknown) {
      thrown = err;
    }
    expect(thrown).toBeInstanceOf(EvolutionClientError);
    const e = thrown as EvolutionClientError;
    expect(e.status).toBe(422);
    expect(e.body).toBe("unprocessable");
  });
});
