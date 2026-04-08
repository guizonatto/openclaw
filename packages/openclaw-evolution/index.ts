import type { ChannelPlugin } from "openclaw/plugin-sdk/core";
import { defineChannelPluginEntry } from "openclaw/plugin-sdk/core";
import { registerEvolutionCli } from "./src/commands.js";
import { evolutionPlugin } from "./src/channel.js";
import { createEvolutionWebhookHandler } from "./src/inbound.js";
import { setEvolutionRuntime } from "./src/runtime.js";

export { evolutionPlugin } from "./src/channel.js";
export { setEvolutionRuntime } from "./src/runtime.js";

export default defineChannelPluginEntry({
  id: "evolution",
  name: "Evolution",
  description: "Draft Evolution API channel plugin for OpenClaw",
  plugin: evolutionPlugin as ChannelPlugin,
  setRuntime: setEvolutionRuntime,
  registerFull(api) {
    api.registerCli(
      ({ program }) => {
        registerEvolutionCli({ program });
      },
      { commands: ["evolution"] },
    );
    api.registerHttpRoute({
      path: "/webhook/evolution",
      auth: "plugin",
      match: "prefix",
      handler: createEvolutionWebhookHandler(),
    });
  },
});
