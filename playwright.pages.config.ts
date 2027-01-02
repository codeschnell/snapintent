import { defineConfig } from "@playwright/test";
import local from "./playwright.config";

const origin = process.env.SNAPINTENT_PAGES_URL;
if (origin !== undefined && !/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)?\.pages\.dev$/.test(origin))
  throw Error("Use the HTTPS pages.dev origin without a trailing slash");
console.log("Testing static preview at", origin ?? local.use?.baseURL);

export default defineConfig({
  testDir: "tests/e2e",
  testMatch: ["**/pages.spec.ts", "**/ocr.spec.ts"],
  grep: /signed-out static preview|English OCR reads two sizes/,
  workers: 1,
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    {
      name: "phone-emulation",
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  use: { ...local.use, baseURL: origin || local.use?.baseURL, trace: "off" },
  webServer: origin ? undefined : local.webServer,
});
