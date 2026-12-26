import { defineConfig, devices } from "@playwright/test";

const ci = Boolean(process.env.CI);
/** The finished build runs twice: with a mail server for tests, and without any. No real mail leaves this computer. */
const start = (port: number, env: Record<string, string>) => ({
  command: "pnpm start",
  url: `http://localhost:${port}/api/health`,
  env: {
    PORT: String(port),
    CONTACT_RATE_LIMIT_MAX: "100",
    SMTP_HOST: "",
    SMTP_USER: "",
    SMTP_PASSWORD: "",
    SMTP_FROM: "",
    CONTACT_RECIPIENT: "",
    ...env,
  },
  reuseExistingServer: false,
});

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: ci,
  retries: 0,
  workers: ci ? 2 : 4,
  reporter: ci ? [["list"], ["html", { open: "never" }]] : "list",
  use: { baseURL: "http://localhost:3100", locale: "en-GB", trace: "retain-on-failure", screenshot: "only-on-failure" },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { ...devices["Pixel 7"], viewport: { width: 390, height: 844 } } },
  ],
  webServer: [
    { command: "node tests/support/mail-server.ts", url: "http://127.0.0.1:2526/messages", reuseExistingServer: false },
    start(3100, {
      SMTP_HOST: "127.0.0.1",
      SMTP_PORT: "2525",
      SMTP_FROM: "Site <site@example.org>",
      CONTACT_RECIPIENT: "owner@example.org",
    }),
    start(3101, {}),
  ],
});
