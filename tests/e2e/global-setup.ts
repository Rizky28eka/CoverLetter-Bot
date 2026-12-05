import { execFileSync } from "node:child_process";
import pg from "pg";
import { ADMIN, testEnv } from "./env";

export default async function globalSetup() {
  const client = new pg.Client({ connectionString: testEnv.DATABASE_URL });
  await client.connect();
  await client.query("DROP SCHEMA public CASCADE; CREATE SCHEMA public");
  await client.end();
  const env = { ...process.env, ...testEnv, ADMIN_PASSWORD: ADMIN.password };
  execFileSync("node", ["scripts/migrate.mjs"], { env });
  execFileSync("node", ["scripts/create-admin.mjs", ADMIN.email], { env });
}
