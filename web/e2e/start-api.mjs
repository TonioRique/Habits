// Starts the real API against a fresh SQLite database for end-to-end tests.
import { execSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), "../../server");
const env = { ...process.env, DATABASE_URL: "file:./e2e.db", PORT: "3334" };

rmSync(resolve(serverDir, "prisma/e2e.db"), { force: true });
rmSync(resolve(serverDir, "prisma/e2e.db-journal"), { force: true });
execSync("npx prisma migrate deploy", { cwd: serverDir, env, stdio: "ignore" });

const api = spawn("npx tsx src/server.ts", { cwd: serverDir, env, stdio: "inherit", shell: true });
process.on("SIGTERM", () => api.kill());
api.on("exit", (code) => process.exit(code ?? 0));
