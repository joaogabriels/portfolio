import { defineConfig } from "@playwright/test";

const url = "http://localhost:3100";

export default defineConfig({
  testDir: "e2e",
  workers: 2, // os desenhos ocupam a CPU; com mais, os testes de tempo falham
  use: { baseURL: url, channel: "chrome" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: "npm run build && npm run start -- -p 3100",
    url,
    timeout: 180_000,
  },
});
