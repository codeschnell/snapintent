import { defineConfig } from "@playwright/test";
// Always serve this checkout's export, even if the user has Next dev on 3000.
const port = 3176;
const baseURL = `http://127.0.0.1:${port}`;
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  use: {
    baseURL,
    channel: process.platform === "win32" ? "msedge" : undefined,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `node node_modules/http-server/bin/http-server out -a 127.0.0.1 -p ${port} -c-1`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
