import { describe, expect, it } from "vitest";
import { EvolutionChannelConfigSchema } from "./config-schema.js";

describe("EvolutionChannelConfigSchema", () => {
  it("accepts valid config", () => {
    const result = EvolutionChannelConfigSchema.runtime?.safeParse({
      baseUrl: "http://localhost:8080",
      apiKey: "test-key",
      instanceName: "main",
      webhookPath: "/webhook/evolution",
      dmPolicy: "pairing",
      allowFrom: ["5511999999999"],
      groupPolicy: "allowlist",
    });

    expect(result?.success).toBe(true);
  });

  it("rejects invalid baseUrl", () => {
    const result = EvolutionChannelConfigSchema.runtime?.safeParse({
      baseUrl: "not-a-url",
    });

    expect(result?.success).toBe(false);
  });
});
