import { describe, expect, it } from "vitest";
import { buildEvolutionDraftStatus, extractEvolutionConnected } from "./status.js";

describe("extractEvolutionConnected", () => {
  it("returns true when instance.state is open", () => {
    expect(extractEvolutionConnected({ instance: { state: "open" } })).toBe(true);
  });

  it("returns true when instance.state is connected", () => {
    expect(extractEvolutionConnected({ instance: { state: "connected" } })).toBe(true);
  });

  it("returns true when top-level state is open", () => {
    expect(extractEvolutionConnected({ state: "open" })).toBe(true);
  });

  it("returns false when state is close", () => {
    expect(extractEvolutionConnected({ instance: { state: "close" } })).toBe(false);
  });

  it("returns false for null probe", () => {
    expect(extractEvolutionConnected(null)).toBe(false);
  });

  it("returns false for empty probe", () => {
    expect(extractEvolutionConnected({})).toBe(false);
  });
});

describe("buildEvolutionDraftStatus", () => {
  it("reflects connected=true when passed", () => {
    const status = buildEvolutionDraftStatus({
      configured: true,
      connected: true,
      instanceName: "bot",
      baseUrl: "http://localhost:8080",
      webhookPath: "/webhook/evolution/bot",
    });
    expect(status.connected).toBe(true);
    expect(status.configured).toBe(true);
    expect(status.instanceName).toBe("bot");
  });

  it("defaults connected to false when omitted", () => {
    const status = buildEvolutionDraftStatus({
      configured: false,
      instanceName: null,
      baseUrl: null,
      webhookPath: null,
    });
    expect(status.connected).toBe(false);
  });

  it("preserves lastError", () => {
    const status = buildEvolutionDraftStatus({
      configured: true,
      instanceName: "bot",
      baseUrl: "http://x",
      webhookPath: "/w",
      lastError: "timeout",
    });
    expect(status.lastError).toBe("timeout");
  });
});
