import { describe, expect, it } from "vitest";
import { buildEvolutionSetupDefaults } from "./setup-surface.js";
import { evolutionSetupAdapter } from "./setup-core.js";

describe("evolution setup", () => {
  it("requires baseUrl when env auth is not used", () => {
    if (!evolutionSetupAdapter.validateInput) {
      throw new Error("Expected evolutionSetupAdapter.validateInput to be defined");
    }
    expect(
      evolutionSetupAdapter.validateInput({
        accountId: "default",
        input: { useEnv: false, token: "abc", name: "main" },
      } as never),
    ).toBe("Evolution requires --base-url.");
  });

  it("requires token when env auth is not used", () => {
    if (!evolutionSetupAdapter.validateInput) {
      throw new Error("Expected evolutionSetupAdapter.validateInput to be defined");
    }
    expect(
      evolutionSetupAdapter.validateInput({
        accountId: "default",
        input: { useEnv: false, baseUrl: "http://localhost:8080", name: "main" },
      } as never),
    ).toBe("Evolution requires --token (used here as the API key).");
  });

  it("requires name when env auth is not used", () => {
    if (!evolutionSetupAdapter.validateInput) {
      throw new Error("Expected evolutionSetupAdapter.validateInput to be defined");
    }
    expect(
      evolutionSetupAdapter.validateInput({
        accountId: "default",
        input: { useEnv: false, baseUrl: "http://localhost:8080", token: "abc" },
      } as never),
    ).toBe("Evolution requires --name (used here as the instance name).");
  });

  it("builds a trimmed patch and enables the channel", () => {
    if (!evolutionSetupAdapter.applyAccountConfig) {
      throw new Error("Expected evolutionSetupAdapter.applyAccountConfig to be defined");
    }
    const result = evolutionSetupAdapter.applyAccountConfig({
      cfg: {},
      accountId: "default",
      input: {
        name: " Primary ",
        baseUrl: " http://localhost:8080/ ",
        token: " test-key ",
        webhookPath: " /webhook/evolution/main ",
      },
    } as never);

    expect(result).toEqual({
      channels: {
        evolution: {
          enabled: true,
          name: "Primary",
          baseUrl: "http://localhost:8080/",
          apiKey: "test-key",
          instanceName: "Primary",
          webhookPath: "/webhook/evolution/main",
        },
      },
    });
  });

  it("provides default webhook path", () => {
    expect(buildEvolutionSetupDefaults()).toEqual({
      webhookPath: "/webhook/evolution",
    });
  });
});
