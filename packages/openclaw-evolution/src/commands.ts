import { cpSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const evolutionCommandNames = ["evolution"] as const;

export function resolvePackageRoot(): string {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
}

export function resolveDistroSourceDir(): string {
  return path.join(resolvePackageRoot(), "assets", "distro");
}

function runDockerCompose(args: string[], cwd: string) {
  const result = spawnSync("docker", ["compose", ...args], {
    cwd,
    stdio: "inherit",
    shell: process.platform === "win32",
  });
  if (result.status !== 0) {
    throw new Error(`docker compose ${args.join(" ")} failed with exit code ${result.status}`);
  }
}

export function readEnvFile(targetDir: string): Record<string, string> {
  const envPath = path.join(targetDir, ".env");
  if (!existsSync(envPath)) {
    return {};
  }
  const contents = readFileSync(envPath, "utf8");
  const env: Record<string, string> = {};
  for (const rawLine of contents.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) {
      continue;
    }
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) {
      continue;
    }
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith("\"") && value.endsWith("\"")) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key) {
      env[key] = value;
    }
  }
  return env;
}

async function checkUrlReachable(url: string): Promise<{ ok: boolean; status?: number; error?: string }> {
  try {
    const response = await fetch(url, { method: "GET", redirect: "manual" });
    return { ok: true, status: response.status };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : String(error) };
  }
}

export function registerEvolutionCli(params: { program: { command: (name: string) => any } }) {
  const evolution = params.program
    .command("evolution")
    .description("Evolution plugin helper commands");

  evolution
    .command("assets-path")
    .description("Print the bundled distro asset path")
    .action(() => {
      console.log(resolveDistroSourceDir());
    });

  evolution
    .command("init")
    .description("Copy the bundled Evolution distro assets into a target directory")
    .option("--dir <dir>", "Target directory", "openclaw-evolution")
    .action((options: { dir?: string }) => {
      const source = resolveDistroSourceDir();
      const target = path.resolve(process.cwd(), options.dir ?? "openclaw-evolution");
      if (!existsSync(source)) {
        throw new Error(`Evolution distro assets not found at ${source}`);
      }
      mkdirSync(target, { recursive: true });
      cpSync(source, target, { recursive: true, force: false, errorOnExist: false });
      console.log(`Copied Evolution distro assets to ${target}`);
      console.log(`Next: copy env/.env.example to ${path.join(target, ".env")} and run docker compose.`);
    });

  evolution
    .command("up")
    .description("Start the copied local Evolution distro")
    .option("--dir <dir>", "Target directory", "openclaw-evolution")
    .action((options: { dir?: string }) => {
      const target = path.resolve(process.cwd(), options.dir ?? "openclaw-evolution");
      runDockerCompose(["up", "-d"], target);
    });

  evolution
    .command("down")
    .description("Stop the copied local Evolution distro")
    .option("--dir <dir>", "Target directory", "openclaw-evolution")
    .action((options: { dir?: string }) => {
      const target = path.resolve(process.cwd(), options.dir ?? "openclaw-evolution");
      runDockerCompose(["down"], target);
    });

  evolution
    .command("logs")
    .description("Show logs from the copied local Evolution distro")
    .option("--dir <dir>", "Target directory", "openclaw-evolution")
    .action((options: { dir?: string }) => {
      const target = path.resolve(process.cwd(), options.dir ?? "openclaw-evolution");
      runDockerCompose(["logs", "--tail", "200"], target);
    });

  evolution
    .command("doctor")
    .description("Check Docker, compose, and Evolution health for the copied distro")
    .option("--dir <dir>", "Target directory", "openclaw-evolution")
    .option("--webhook-url <url>", "Webhook URL to test reachability")
    .action(async (options: { dir?: string; webhookUrl?: string }) => {
      const target = path.resolve(process.cwd(), options.dir ?? "openclaw-evolution");
      console.log("==> docker compose ps");
      runDockerCompose(["ps"], target);

      console.log("==> postgres health");
      runDockerCompose(["exec", "-T", "postgres", "pg_isready", "-U", "postgres"], target);

      console.log("==> redis health");
      runDockerCompose(["exec", "-T", "redis", "redis-cli", "ping"], target);

      const env = readEnvFile(target);
      const evolutionPort = env.EVOLUTION_PORT || "8080";
      const evolutionBaseUrl = env.EVOLUTION_BASE_URL || `http://127.0.0.1:${evolutionPort}`;
      console.log(`==> evolution http ${evolutionBaseUrl}`);
      const evolutionCheck = await checkUrlReachable(evolutionBaseUrl);
      if (!evolutionCheck.ok) {
        throw new Error(`Evolution HTTP check failed: ${evolutionCheck.error ?? "unknown error"}`);
      }
      console.log(`Evolution HTTP reachable (status ${evolutionCheck.status ?? "unknown"}).`);

      const webhookUrl =
        options.webhookUrl ?? env.EVOLUTION_WEBHOOK_URL ?? env.OPENCLAW_WEBHOOK_URL;
      if (webhookUrl) {
        console.log(`==> webhook reachability ${webhookUrl}`);
        const webhookCheck = await checkUrlReachable(webhookUrl);
        if (!webhookCheck.ok) {
          throw new Error(`Webhook reachability failed: ${webhookCheck.error ?? "unknown error"}`);
        }
        console.log(`Webhook reachable (status ${webhookCheck.status ?? "unknown"}).`);
      } else {
        console.log("Webhook reachability skipped (set --webhook-url or EVOLUTION_WEBHOOK_URL).");
      }
    });

  evolution
    .command("test-inbound")
    .description(
      "Send a synthetic inbound webhook payload to OpenClaw (verifies the inbound pipeline without a real phone)",
    )
    .requiredOption("--webhook-url <url>", "Full webhook URL including instance path")
    .option("--from <jid>", "Sender JID", "5511999999999@s.whatsapp.net")
    .option("--text <text>", "Message text to inject", "test inbound message")
    .option("--instance <name>", "Evolution instance name embedded in payload", "openclaw-local")
    .option("--message-id <id>", "Message id (random by default)")
    .action(
      async (options: {
        webhookUrl: string;
        from: string;
        text: string;
        instance: string;
        messageId?: string;
      }) => {
        const messageId = options.messageId ?? `test-${Date.now()}`;
        const payload = {
          event: "MESSAGES_UPSERT",
          instance: options.instance,
          data: {
            key: {
              remoteJid: options.from,
              fromMe: false,
              id: messageId,
            },
            pushName: "Test Sender",
            message: { conversation: options.text },
            messageType: "conversation",
          },
        };
        console.log(`==> POST ${options.webhookUrl}`);
        console.log(JSON.stringify(payload, null, 2));
        let response: Response;
        try {
          response = await fetch(options.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
        } catch (err) {
          throw new Error(
            `Webhook POST failed: ${err instanceof Error ? err.message : String(err)}`,
          );
        }
        const body = await response.text();
        console.log(`\nStatus: ${response.status}`);
        console.log(`Body:   ${body}`);
        if (response.status !== 202) {
          throw new Error(`Expected HTTP 202 but got ${response.status}`);
        }
        let parsed: Record<string, unknown> = {};
        try {
          parsed = JSON.parse(body) as Record<string, unknown>;
        } catch {
          // not JSON, ignore
        }
        if (parsed.accepted === false) {
          console.log(`\n⚠ Webhook returned accepted=false (reason: ${String(parsed.reason ?? "unknown")})`);
          console.log("  If reason=duplicate, re-run with a different --message-id.");
        } else {
          console.log("\n✓ Inbound message accepted by OpenClaw.");
        }
      },
    );

  evolution
    .command("test-outbound")
    .description(
      "Send a real outbound text via the Evolution API (verifies OpenClaw can reach Evolution)",
    )
    .requiredOption("--base-url <url>", "Evolution base URL")
    .requiredOption("--api-key <key>", "Evolution API key")
    .requiredOption("--instance <name>", "Evolution instance name")
    .requiredOption("--to <jid>", "Recipient JID (e.g. 5511999999999@s.whatsapp.net)")
    .option("--text <text>", "Message text", "test outbound from openclaw-evolution")
    .action(
      async (options: {
        baseUrl: string;
        apiKey: string;
        instance: string;
        to: string;
        text: string;
      }) => {
        const { EvolutionClient } = await import("./client.js");
        const client = new EvolutionClient({
          baseUrl: options.baseUrl,
          apiKey: options.apiKey,
        });
        console.log(`==> sendText instance=${options.instance} to=${options.to}`);
        const result = await client.sendText(options.instance, {
          number: options.to,
          text: options.text,
        });
        console.log("\n✓ Message sent.");
        console.log(`  messageId: ${result.key?.id ?? "(none)"}`);
        console.log(`  status:    ${result.status ?? "(none)"}`);
      },
    );
}
