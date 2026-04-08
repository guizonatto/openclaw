"""
MCP Server — banco de dados PostgreSQL (FastMCP, transporte stdio)
Invocado via: docker exec -i openclaw-mcp-db python -m server

Cada chamada de docker exec spawna uma sessão stdio MCP independente.
O OpenClaw mantém o processo aberto enquanto precisar usar as ferramentas.
"""

import asyncio
import os

import asyncpg
from fastmcp import FastMCP

mcp = FastMCP("db-tools")

DATABASE_URL = os.environ["DATABASE_URL"]


async def get_conn() -> asyncpg.Connection:
    """Abre uma conexão asyncpg a partir da DATABASE_URL."""
    # asyncpg aceita postgresql+asyncpg:// ou postgresql://
    url = DATABASE_URL.replace("postgresql+asyncpg://", "postgresql://")
    return await asyncpg.connect(url)


# ---------------------------------------------------------------------------
# Ferramentas expostas ao agente
# ---------------------------------------------------------------------------


@mcp.tool()
async def query(sql: str, params: list | None = None) -> list[dict]:
    """
    Executa uma query SELECT e retorna as linhas como lista de dicts.
    Não use para DDL ou DML — prefira as ferramentas específicas abaixo.
    """
    conn = await get_conn()
    try:
        rows = await conn.fetch(sql, *(params or []))
        return [dict(r) for r in rows]
    finally:
        await conn.close()


@mcp.tool()
async def execute(sql: str, params: list | None = None) -> str:
    """
    Executa um comando DML (INSERT, UPDATE, DELETE) e retorna o status.
    Exemplo: INSERT INTO tabela (col) VALUES ($1)
    """
    conn = await get_conn()
    try:
        result = await conn.execute(sql, *(params or []))
        return result  # ex: "INSERT 0 1"
    finally:
        await conn.close()


@mcp.tool()
async def list_tables(schema: str = "public") -> list[str]:
    """Lista as tabelas disponíveis em um schema PostgreSQL."""
    conn = await get_conn()
    try:
        rows = await conn.fetch(
            """
            SELECT table_name
            FROM information_schema.tables
            WHERE table_schema = $1
              AND table_type = 'BASE TABLE'
            ORDER BY table_name
            """,
            schema,
        )
        return [r["table_name"] for r in rows]
    finally:
        await conn.close()


@mcp.tool()
async def describe_table(table: str, schema: str = "public") -> list[dict]:
    """Retorna as colunas e tipos de uma tabela."""
    conn = await get_conn()
    try:
        rows = await conn.fetch(
            """
            SELECT column_name, data_type, is_nullable, column_default
            FROM information_schema.columns
            WHERE table_schema = $1 AND table_name = $2
            ORDER BY ordinal_position
            """,
            schema,
            table,
        )
        return [dict(r) for r in rows]
    finally:
        await conn.close()


# ---------------------------------------------------------------------------
# Entry point — stdio (único transporte suportado internamente pelo OpenClaw)
# ---------------------------------------------------------------------------

if __name__ == "__main__":
    mcp.run(transport="stdio")
