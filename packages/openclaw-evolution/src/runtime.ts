import { createPluginRuntimeStore } from "openclaw/plugin-sdk/runtime-store";
import type { PluginRuntime } from "../runtime-api.js";

export type EvolutionRuntimeState = {
  lastError?: string | null;
  lastWebhookEvent?: string | null;
  lastWebhookAt?: number | null;
  lastInboundMessageId?: string | null;
};

const localState: EvolutionRuntimeState = {
  lastError: null,
  lastWebhookEvent: null,
  lastWebhookAt: null,
  lastInboundMessageId: null,
};

const { setRuntime: setEvolutionRuntime, getRuntime: getEvolutionRuntime } =
  createPluginRuntimeStore<PluginRuntime>("Evolution runtime not initialized");

export { getEvolutionRuntime, setEvolutionRuntime };

export function getEvolutionRuntimeState(): EvolutionRuntimeState {
  return localState;
}

export function patchEvolutionRuntimeState(next: Partial<EvolutionRuntimeState>): void {
  Object.assign(localState, next);
}
