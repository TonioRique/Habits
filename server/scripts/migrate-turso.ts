import { createClient } from "@libsql/client";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const url = process.env.TURSO_DATABASE_URL;

if (!url) {
  console.error("Set TURSO_DATABASE_URL (and TURSO_AUTH_TOKEN) first.");
  process.exit(1);
}

const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
const migrationsDir = path.join(__dirname, "..", "prisma", "migrations");

async function main() {
  await db.execute(
    "CREATE TABLE IF NOT EXISTS _applied_migrations (name TEXT PRIMARY KEY, applied_at TEXT NOT NULL)",
  );

  const { rows } = await db.execute("SELECT name FROM _applied_migrations");
  const applied = new Set(rows.map((row) => String(row.name)));

  const entries = await readdir(migrationsDir, { withFileTypes: true });
  const pending = entries
    .filter((entry) => entry.isDirectory() && !applied.has(entry.name))
    .map((entry) => entry.name)
    .sort();

  for (const name of pending) {
    const sql = await readFile(path.join(migrationsDir, name, "migration.sql"), "utf8");
    await db.executeMultiple(sql);
    await db.execute({
      sql: "INSERT INTO _applied_migrations (name, applied_at) VALUES (?, ?)",
      args: [name, new Date().toISOString()],
    });
    console.log(`Applied ${name}`);
  }

  console.log(pending.length ? "Database is up to date." : "Nothing to apply.");
}

main().finally(() => db.close());
