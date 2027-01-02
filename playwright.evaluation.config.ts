import { defineConfig } from "@playwright/test";
import base from "./playwright.config";

export default defineConfig({
  ...base,
  testDir: "evaluations/scripts",
  testMatch: "day-17.spec.ts",
  use: { ...base.use, trace: "off" },
});
