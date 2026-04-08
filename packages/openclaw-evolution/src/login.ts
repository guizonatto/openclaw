import type { OpenClawConfig } from "openclaw/plugin-sdk/core";
import { resolveEvolutionAccount } from "./accounts.js";
import { EvolutionClient, EvolutionClientError } from "./client.js";
import { patchEvolutionRuntimeState } from "./runtime.js";

export type EvolutionLoginResult = {
  connected: boolean;
  instanceName: string;
  qrPairingCode?: string | null;
  qrBase64?: string | null;
  message: string;
};

export async function runEvolutionLogin(params: {
  cfg: OpenClawConfig;
  accountId: string;
  verbose?: boolean;
  log?: (msg: string) => void;
}): Promise<EvolutionLoginResult> {
  const { cfg, accountId, verbose, log = console.log } = params;
  const account = resolveEvolutionAccount(cfg, accountId);

  if (!account.baseUrl || !account.apiKey || !account.instanceName) {
    throw new Error(
      `Evolution account '${accountId}' is not fully configured. ` +
        `Run: openclaw channels add --channel evolution --base-url <url> --token <apiKey> --name <instanceName>`,
    );
  }

  const client = new EvolutionClient({
    baseUrl: account.baseUrl,
    apiKey: account.apiKey,
  });
  const instanceName = account.instanceName;

  // 1. Check current connection state.
  if (verbose) {
    log(`[evolution] checking connection state for instance '${instanceName}'...`);
  }

  let stateProbe: Record<string, unknown> = {};
  let instanceExists = true;
  try {
    stateProbe = await client.fetchConnectionState(instanceName);
  } catch (err) {
    if (err instanceof EvolutionClientError && err.status === 404) {
      instanceExists = false;
    } else {
      throw err;
    }
  }

  const state = extractState(stateProbe);
  if (state === "open" || state === "connected") {
    patchEvolutionRuntimeState({ lastError: null });
    log(`[evolution] instance '${instanceName}' is already connected.`);
    return {
      connected: true,
      instanceName,
      message: `Instance '${instanceName}' is already connected.`,
    };
  }

  // 2. Create instance if it doesn't exist.
  if (!instanceExists) {
    if (verbose) {
      log(`[evolution] instance '${instanceName}' not found — creating...`);
    }
    try {
      await client.createEvolutionInstance({
        instanceName,
        qrcode: true,
        integration: "EVOLUTION",
      });
      log(`[evolution] instance '${instanceName}' created.`);
    } catch (err) {
      if (err instanceof EvolutionClientError && err.status === 409) {
        // Already exists (race), continue.
        if (verbose) {
          log(`[evolution] instance already exists (conflict ignored).`);
        }
      } else {
        throw err;
      }
    }
  }

  // 3. Fetch QR / pairing code.
  if (verbose) {
    log(`[evolution] fetching QR code for instance '${instanceName}'...`);
  }
  let qrPairingCode: string | null = null;
  let qrBase64: string | null = null;
  try {
    const qr = await client.fetchQrCode(instanceName);
    qrPairingCode = qr.pairingCode ?? null;
    qrBase64 = qr.base64 ?? null;
  } catch (err) {
    if (verbose) {
      log(`[evolution] QR fetch failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  // 4. Surface the QR state to the operator.
  if (qrPairingCode) {
    log(`[evolution] Pairing code: ${qrPairingCode}`);
    log(`[evolution] Open WhatsApp > Linked Devices > Link a Device and enter the code above.`);
  } else if (qrBase64) {
    log(`[evolution] QR code received (base64). Use Evolution's web UI at ${account.baseUrl} to scan.`);
  } else {
    log(
      `[evolution] No QR data returned. The instance may already be pairing or Evolution is still initializing. ` +
        `Check the Evolution web UI at ${account.baseUrl}.`,
    );
  }

  patchEvolutionRuntimeState({ lastError: null });

  return {
    connected: false,
    instanceName,
    qrPairingCode,
    qrBase64,
    message: qrPairingCode
      ? `Scan the pairing code to link WhatsApp.`
      : `Check the Evolution web UI to scan the QR code.`,
  };
}

function extractState(probe: Record<string, unknown>): string | null {
  const instance = probe.instance;
  if (instance && typeof instance === "object" && !Array.isArray(instance)) {
    const state = (instance as { state?: unknown }).state;
    if (typeof state === "string") return state.toLowerCase();
  }
  const state = probe.state;
  if (typeof state === "string") return state.toLowerCase();
  return null;
}
