import { defineConfig, devices } from "@playwright/test";
import { APP_PORT, FAKE_HTTP_PORT, FAKE_SMTP_PORT, INVITE_PORT, testEnv } from "./tests/e2e/env";

// Menguji hasil build produksi: jalankan `npm run build:test` lebih dulu.
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 60_000,
  globalSetup: "./tests/e2e/global-setup.ts",
  use: { baseURL: `http://localhost:${APP_PORT}`, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: [
    { command: `node tests/e2e/fake-services.mjs ${FAKE_HTTP_PORT} ${FAKE_SMTP_PORT}`, url: `http://127.0.0.1:${FAKE_HTTP_PORT}/` },
    { command: `npx next start -H 127.0.0.1 -p ${APP_PORT}`, url: `http://localhost:${APP_PORT}/masuk`, env: { ...testEnv, DIST_DIR: ".next-test" } },
    { command: `npx next start -H 127.0.0.1 -p ${INVITE_PORT}`, url: `http://localhost:${INVITE_PORT}/masuk`, env: { ...testEnv, DIST_DIR: ".next-test", REGISTRATION_OPEN: "0", APP_URL: `http://localhost:${INVITE_PORT}` } },
  ],
});
