/**
 * Fake Evolution HTTP server for integration tests.
 *
 * Simulates the Evolution API endpoints used by the plugin:
 *   POST /instance/create
 *   GET  /instance/connectionState/:name
 *   GET  /instance/connect/:name          (QR)
 *   POST /webhook/set/:name
 *   GET  /webhook/find/:name
 *   POST /message/sendText/:name
 *
 * Also exposes a helper to POST a fake inbound webhook to a target URL.
 */

import http from "node:http";

export type FakeEvolutionServerState = {
  instances: Map<
    string,
    {
      state: "open" | "close" | "connecting";
      webhookUrl?: string;
      webhookEvents?: string[];
    }
  >;
  sentMessages: Array<{ instanceName: string; number: string; text: string }>;
  qrResponses: Map<string, { pairingCode?: string; base64?: string }>;
};

export type FakeEvolutionServer = {
  baseUrl: string;
  state: FakeEvolutionServerState;
  /** Deliver a fake inbound webhook to a URL. */
  deliverWebhook: (webhookUrl: string, payload: unknown) => Promise<{ status: number; body: string }>;
  close: () => Promise<void>;
};

function json(res: http.ServerResponse, status: number, body: unknown) {
  const data = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(data);
}

async function readBody(req: http.IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}

export function startFakeEvolutionServer(): Promise<FakeEvolutionServer> {
  const state: FakeEvolutionServerState = {
    instances: new Map(),
    sentMessages: [],
    qrResponses: new Map(),
  };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://127.0.0.1");
    const segments = url.pathname.replace(/^\/+/, "").split("/");
    const method = req.method ?? "GET";

    // POST /instance/create
    if (method === "POST" && segments[0] === "instance" && segments[1] === "create") {
      const body = (await readBody(req)) as { instanceName?: string };
      const name = body.instanceName;
      if (!name) {
        return json(res, 400, { error: "instanceName is required" });
      }
      if (state.instances.has(name)) {
        return json(res, 409, { error: "instance already exists" });
      }
      state.instances.set(name, { state: "connecting" });
      return json(res, 201, { instance: { instanceName: name, state: "connecting" } });
    }

    // GET /instance/connectionState/:name
    if (method === "GET" && segments[0] === "instance" && segments[1] === "connectionState") {
      const name = segments[2];
      const inst = state.instances.get(name);
      if (!inst) {
        return json(res, 404, { error: "instance not found" });
      }
      return json(res, 200, { instance: { instanceName: name, state: inst.state } });
    }

    // GET /instance/connect/:name  (QR)
    if (method === "GET" && segments[0] === "instance" && segments[1] === "connect") {
      const name = segments[2];
      if (!state.instances.has(name)) {
        return json(res, 404, { error: "instance not found" });
      }
      const qr = state.qrResponses.get(name) ?? { pairingCode: `FAKE-${name.toUpperCase()}`, base64: null };
      return json(res, 200, { pairingCode: qr.pairingCode ?? null, base64: qr.base64 ?? null, count: 1 });
    }

    // POST /webhook/set/:name
    if (method === "POST" && segments[0] === "webhook" && segments[1] === "set") {
      const name = segments[2];
      const body = (await readBody(req)) as { webhook?: { url?: string; events?: string[] } };
      const inst = state.instances.get(name);
      if (!inst) {
        return json(res, 404, { error: "instance not found" });
      }
      inst.webhookUrl = body.webhook?.url;
      inst.webhookEvents = body.webhook?.events;
      return json(res, 200, { webhook: { url: inst.webhookUrl, events: inst.webhookEvents } });
    }

    // GET /webhook/find/:name
    if (method === "GET" && segments[0] === "webhook" && segments[1] === "find") {
      const name = segments[2];
      const inst = state.instances.get(name);
      if (!inst) {
        return json(res, 404, { error: "instance not found" });
      }
      return json(res, 200, { webhook: { url: inst.webhookUrl ?? null, events: inst.webhookEvents ?? [] } });
    }

    // POST /message/sendText/:name
    if (method === "POST" && segments[0] === "message" && segments[1] === "sendText") {
      const name = segments[2];
      const body = (await readBody(req)) as { number?: string; text?: string };
      if (!state.instances.has(name)) {
        return json(res, 404, { error: "instance not found" });
      }
      const id = `fake-msg-${Date.now()}`;
      state.sentMessages.push({
        instanceName: name,
        number: body.number ?? "",
        text: body.text ?? "",
      });
      return json(res, 201, {
        key: { remoteJid: body.number, fromMe: true, id },
        status: "PENDING",
      });
    }

    json(res, 404, { error: "not found" });
  });

  return new Promise((resolve, reject) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (!addr || typeof addr === "string") {
        return reject(new Error("unexpected server address"));
      }
      const baseUrl = `http://127.0.0.1:${addr.port}`;

      async function deliverWebhook(webhookUrl: string, payload: unknown) {
        const body = JSON.stringify(payload);
        const res = await fetch(webhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        });
        return { status: res.status, body: await res.text() };
      }

      function close() {
        return new Promise<void>((res, rej) => server.close((err) => (err ? rej(err) : res())));
      }

      resolve({ baseUrl, state, deliverWebhook, close });
    });
    server.on("error", reject);
  });
}
