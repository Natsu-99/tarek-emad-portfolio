import { defineConfig } from "@playwright/test";
const baseURL = process.env.TEST_URL || "http://localhost:3100";
export default defineConfig({
  testDir: "./tests", fullyParallel: false, workers: 1, timeout: 40000,
  outputDir: `reports/reviews/${new Date().toISOString().replaceAll(":", "-")}`,
  use: {
    baseURL, viewport: { width: 1920, height: 1080 },
    video: { mode: "on", size: { width: 800, height: 450 } },
  },
  webServer: process.env.TEST_URL ? undefined : {
    command: "npm run dev -- --port 3100", url: baseURL, reuseExistingServer: !process.env.CI,
    timeout: 30000, stdout: "pipe", stderr: "pipe",
  },
  reporter: [["list"], ["json", { outputFile: "reports/test-results.json" }]],
});
