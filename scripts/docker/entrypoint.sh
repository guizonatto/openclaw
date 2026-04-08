#!/bin/sh
# entrypoint.sh — inicia o OpenClaw Gateway com MCP servers injetados via stdio (docker exec).
#
# Por que docker exec e não SSE/HTTP?
#   O OpenClaw não suporta SSE como transporte interno de MCP server.
#   O transporte stdio via "docker exec -i <container> python -m <module>" funciona.
#
# Fluxo:
#   1. Onboarding automático (se AUTH_CHOICE definido e != skip)
#   2. Injeta MCP servers no openclaw.json via "openclaw mcp set"
#   3. Executa o gateway em foreground
#
set -e

CONFIG_DIR="${OPENCLAW_STATE_DIR:-/home/node/.openclaw}"

# ---------------------------------------------------------------------------
# Função: injeta os MCP servers no openclaw.json via CLI
# O valor de "command" deve ser o binário docker, e "args" dispara o exec.
# ---------------------------------------------------------------------------
inject_mcp_servers() {
  echo "[entrypoint] Configurando MCP servers (stdio via docker exec)..."

  # MCP de banco de dados
  if [ -n "$MCP_DB_CONTAINER" ] && [ -n "$MCP_DB_MODULE" ]; then
    echo "[entrypoint] Registrando db-tools -> docker exec -i $MCP_DB_CONTAINER python -m $MCP_DB_MODULE"
    node dist/index.js mcp set db-tools \
      "{\"command\":\"docker\",\"args\":[\"exec\",\"-i\",\"$MCP_DB_CONTAINER\",\"python\",\"-m\",\"$MCP_DB_MODULE\"]}" \
      2>&1 || echo "[entrypoint] AVISO: falha ao registrar db-tools, continuando..." >&2
  fi

  # Adicione outros MCP servers aqui:
  # node dist/index.js mcp set outro-mcp \
  #   "{\"command\":\"docker\",\"args\":[\"exec\",\"-i\",\"outro-container\",\"python\",\"-m\",\"outro_module\"]}"

  echo "[entrypoint] MCP servers configurados."
}

# ---------------------------------------------------------------------------
# Onboarding automático
# ---------------------------------------------------------------------------
if [ -n "$AUTH_CHOICE" ] && [ "$AUTH_CHOICE" != "skip" ]; then
  echo "[entrypoint] Executando onboarding com AUTH_CHOICE=$AUTH_CHOICE..."
  node dist/index.js onboard \
    --non-interactive \
    --auth-choice "$AUTH_CHOICE" \
    ${ADMIN_PASSWORD:+--admin-password "$ADMIN_PASSWORD"} \
    2>&1 || echo "[entrypoint] Onboarding já concluído ou falhou, continuando..."
fi

# ---------------------------------------------------------------------------
# Injeta MCP servers antes do gateway subir
# ---------------------------------------------------------------------------
inject_mcp_servers

# ---------------------------------------------------------------------------
# Inicia o gateway
# ---------------------------------------------------------------------------
echo "[entrypoint] Iniciando OpenClaw Gateway..."
exec node dist/index.js gateway run \
  --bind 0.0.0.0 \
  --port 18789 \
  ${OPENCLAW_ALLOW_INSECURE_PRIVATE_WS:+--allow-insecure-private-ws}
