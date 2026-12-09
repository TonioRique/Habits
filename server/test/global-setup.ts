import { execSync } from "node:child_process";
import { rmSync } from "node:fs";
import { resolve } from "node:path";

export default function setup() {
  const databaseFile = resolve(__dirname, "../prisma/test.db");

  rmSync(databaseFile, { force: true });
  rmSync(`${databaseFile}-journal`, { force: true });

  execSync("npx prisma migrate deploy", {
    env: { ...process.env, DATABASE_URL: "file:./test.db" },
    stdio: "ignore",
  });
}
