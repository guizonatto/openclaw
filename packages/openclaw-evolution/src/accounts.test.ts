import { describe, expect, it } from "vitest";
import {
  DEFAULT_EVOLUTION_ACCOUNT_ID,
  listEvolutionAccountIds,
  resolveEvolutionAccount,
} from "./accounts.js";

describe("evolution accounts", () => {
  it("uses the default account when no scoped accounts exist", () => {
    const cfg = {
      channels: {
        evolution: {
          baseUrl: "http://localhost:8080",
          apiKey: "test-key",
          instanceName: "main",
        },
      },
    } as const;

    expect(listEvolutionAccountIds(cfg as never)).toEqual([DEFAULT_EVOLUTION_ACCOUNT_ID]);

    const account = resolveEvolutionAccount(cfg as never);
    expect(account.accountId).toBe(DEFAULT_EVOLUTION_ACCOUNT_ID);
    expect(account.baseUrl).toBe("http://localhost:8080");
    expect(account.instanceName).toBe("main");
  });

  it("resolves a named account by merging the base section", () => {
    const cfg = {
      channels: {
        evolution: {
          webhookPath: "/webhook/evolution",
          accounts: {
            work: {
              baseUrl: "https://evo.example.com",
              apiKey: "work-key",
              instanceName: "work-instance",
            },
          },
        },
      },
    } as const;

    const account = resolveEvolutionAccount(cfg as never, "work");
    expect(account.accountId).toBe("work");
    expect(account.baseUrl).toBe("https://evo.example.com");
    expect(account.apiKey).toBe("work-key");
    expect(account.instanceName).toBe("work-instance");
    expect(account.webhookPath).toBe("/webhook/evolution");
  });
});
