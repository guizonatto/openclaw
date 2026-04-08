// Trust model: requests are trusted based on a secret path that includes the
// instance name. Evolution sends webhooks to a URL that only the operator
// knows. No shared secret header or HMAC signature is required for v1.
// Requests arriving at an unknown path are rejected with 404.
// This is network-trust: the webhook URL itself is the secret.
export function resolveEvolutionWebhookSecretPath(instanceName: string): string {
  return `/webhook/evolution/${instanceName}`;
}

export function matchesEvolutionWebhookPath(params: {
  pathname: string;
  instanceName: string;
  configuredPath?: string | null;
}): boolean {
  const fallback = resolveEvolutionWebhookSecretPath(params.instanceName);
  const candidate = (params.configuredPath?.trim() || fallback).replace(/\/+$/u, "");
  const actual = params.pathname.replace(/\/+$/u, "");
  return actual === candidate;
}
