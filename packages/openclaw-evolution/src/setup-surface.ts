const LOCAL_DISTRO_BASE_URL = "http://127.0.0.1:8080";

export function buildEvolutionSetupDefaults(opts?: { localDistroRunning?: boolean }) {
  return {
    webhookPath: "/webhook/evolution",
    ...(opts?.localDistroRunning ? { baseUrl: LOCAL_DISTRO_BASE_URL } : {}),
  };
}

export async function detectLocalDistroBaseUrl(): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => { controller.abort(); }, 2_000);
    try {
      const res = await fetch(LOCAL_DISTRO_BASE_URL, { method: "GET", signal: controller.signal });
      if (res.ok || res.status < 500) {
        return LOCAL_DISTRO_BASE_URL;
      }
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // not reachable
  }
  return null;
}
