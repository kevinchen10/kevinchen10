import { defineConfig } from "@playwright/test";

// Every spec runs twice: desktop and phone.
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  reporter: "list",
  use: {
    baseURL: "http://localhost:3000",
    trace: "off",
    launchOptions: { executablePath: process.env.PW_CHROMIUM ?? "/opt/pw-browsers/chromium" },
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    { name: "phone", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
  ],
  webServer: [
    {
      command: "cd ../worker && TASKS_EAGER=1 READER_MODE=fake .venv/bin/uvicorn gradeapp.api.app:create_app --factory --port 8000",
      url: "http://localhost:8000/api/system",
      reuseExistingServer: true,
    },
    { command: "npm run dev", url: "http://localhost:3000/login", reuseExistingServer: true, timeout: 120_000 },
  ],
});
