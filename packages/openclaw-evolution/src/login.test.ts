import { afterEach, describe, expect, it, vi } from "vitest";
import { runEvolutionLogin } from "./login.js";
import { EvolutionClientError } from "./client.js";

// Minimal config helper
function cfg(overrides: Record<string, unknown> = {}) {
  return {
    channels: {
      evolution: {
        enabled: true,
        baseUrl: "http://localhost:8080",
        apiKey: "test-key",
        instanceName: "bot",
        ...overrides,
      },
    },
  } as never;
}

function stubFetch(stubs: Array<{ ok: boolean; status?: number; body?: string }>) {
  let call = 0;
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => {
      const s = stubs[call] ?? stubs[stubs.length - 1];
      call++;
      return {
        ok: s.ok,
        status: s.status ?? (s.ok ? 200 : 500),
        text: async () => s.body ?? "",
      };
    }),
  );
}

describe("runEvolutionLogin", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("reports connected when instance state is open", async () => {
    stubFetch([
      { ok: true, body: JSON.stringify({ instance: { state: "open" } }) }, // fetchConnectionState
    ]);
    const logs: string[] = [];
    const result = await runEvolutionLogin({
      cfg: cfg(),
      accountId: "default",
      log: (m) => logs.push(m),
    });
    expect(result.connected).toBe(true);
    expect(result.instanceName).toBe("bot");
  });

  it("creates instance and surfaces pairing code when instance is missing", async () => {
    stubFetch([
      { ok: false, status: 404, body: "" }, // fetchConnectionState → 404
      { ok: true, body: JSON.stringify({ instance: { instanceName: "bot" } }) }, // createEvolutionInstance
      { ok: true, body: JSON.stringify({ pairingCode: "XYZ-999", base64: null, count: 1 }) }, // fetchQrCode
    ]);
    const logs: string[] = [];
    const result = await runEvolutionLogin({
      cfg: cfg(),
      accountId: "default",
      log: (m) => logs.push(m),
    });
    expect(result.connected).toBe(false);
    expect(result.qrPairingCode).toBe("XYZ-999");
    expect(logs.some((l) => l.includes("XYZ-999"))).toBe(true);
  });

  it("handles 409 on instance create gracefully (idempotent)", async () => {
    stubFetch([
      { ok: false, status: 404, body: "" }, // fetchConnectionState → 404
      { ok: false, status: 409, body: "" }, // createEvolutionInstance → already exists
      { ok: true, body: JSON.stringify({ pairingCode: null, base64: "data:image/png;base64,..." }) }, // fetchQrCode
    ]);
    const logs: string[] = [];
    const result = await runEvolutionLogin({
      cfg: cfg(),
      accountId: "default",
      log: (m) => logs.push(m),
    });
    expect(result.connected).toBe(false);
    expect(result.qrBase64).toBe("data:image/png;base64,...");
  });

  it("throws when account is not configured", async () => {
    await expect(
      runEvolutionLogin({
        cfg: cfg({ baseUrl: undefined }),
        accountId: "default",
        log: () => {},
      }),
    ).rejects.toThrow(/not fully configured/u);
  });

  it("surfaces QR-less message when Evolution returns no QR data", async () => {
    stubFetch([
      { ok: false, status: 404, body: "" }, // fetchConnectionState → 404
      { ok: true, body: JSON.stringify({}) }, // createEvolutionInstance
      { ok: true, body: JSON.stringify({}) }, // fetchQrCode → empty
    ]);
    const logs: string[] = [];
    const result = await runEvolutionLogin({
      cfg: cfg(),
      accountId: "default",
      log: (m) => logs.push(m),
    });
    expect(result.connected).toBe(false);
    expect(result.qrPairingCode).toBeNull();
    expect(logs.some((l) => l.includes("web UI"))).toBe(true);
  });

  it("propagates unexpected fetch errors", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => ({
        ok: false,
        status: 500,
        text: async () => "internal error",
      })),
    );
    await expect(
      runEvolutionLogin({ cfg: cfg(), accountId: "default", log: () => {} }),
    ).rejects.toBeInstanceOf(EvolutionClientError);
  });
});
