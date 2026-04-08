FROM python:3.12-slim

WORKDIR /app

# Dependências do sistema (driver asyncpg precisa de libpq)
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

# Migrações Alembic executadas no start (via entrypoint do compose ou script)
# O container principal fica em "tail -f /dev/null" aguardando docker exec.
# O módulo é invocado via: docker exec -i openclaw-mcp-db python -m server
