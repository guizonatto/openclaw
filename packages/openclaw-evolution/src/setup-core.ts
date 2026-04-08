import {
  createPatchedAccountSetupAdapter,
  createSetupInputPresenceValidator,
} from "openclaw/plugin-sdk/setup";

export const evolutionSetupAdapter = createPatchedAccountSetupAdapter({
  channelKey: "evolution",
  validateInput: createSetupInputPresenceValidator({
    whenNotUseEnv: [
      {
        someOf: ["baseUrl"],
        message: "Evolution requires --base-url.",
      },
      {
        someOf: ["token"],
        message: "Evolution requires --token (used here as the API key).",
      },
      {
        someOf: ["name"],
        message: "Evolution requires --name (used here as the instance name).",
      },
    ],
  }),
  buildPatch: (input) => {
    const baseUrl = input.baseUrl?.trim();
    const apiKey = input.token?.trim();
    const instanceName = input.name?.trim();
    const webhookPath = input.webhookPath?.trim();

    return {
      ...(baseUrl ? { baseUrl } : {}),
      ...(apiKey ? { apiKey } : {}),
      ...(instanceName ? { instanceName } : {}),
      ...(webhookPath ? { webhookPath } : {}),
    };
  },
});
