import { loadEnvFile } from "node:process";

try {
  loadEnvFile(".env");
} catch {
  // Tanpa .env, variabel harus datang dari lingkungan.
}

const url = process.env.TEST_DATABASE_URL ?? "";
// Pengaman: tes e2e menghapus seluruh isi database.
if (!new URL(url || "postgresql://x/x").pathname.endsWith("_test")) {
  throw new Error("TEST_DATABASE_URL harus menunjuk database yang namanya berakhiran _test");
}

export const APP_PORT = 3032;
export const FAKE_HTTP_PORT = 3033;
export const FAKE_SMTP_PORT = 3034;
export const INVITE_PORT = 3035;
export const ADMIN = { email: "admin@uji.test", password: "sandi-admin-uji-123" };

export const testEnv: Record<string, string> = {
  DATABASE_URL: url,
  APP_SECRET: "rahasia-khusus-pengujian-".padEnd(64, "x"),
  GEMINI_API_KEY: "kunci-tiruan",
  GEMINI_BASE_URL: `http://127.0.0.1:${FAKE_HTTP_PORT}`,
  GEMINI_MODEL: "gemini-3.8-flash",
  AI_DAILY_LIMIT: "3",
  AI_GLOBAL_DAILY_LIMIT: "100",
  REGISTRATION_OPEN: "1",
  APP_URL: `http://localhost:${APP_PORT}`,
  ALLOW_PRIVATE_HOSTS: "1",
};
