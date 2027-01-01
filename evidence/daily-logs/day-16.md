# Day 16 · Exercise the full user journey

2027-01-01 · Test · Started at `7bb3677` on `feature/project-setup`. No new public issue.

The request was to implement the Day 16 plan. The PDF recommends High effort for the browser and worker investigation. The spec lists GPT-6.3 Astra at Medium. The active coding session provided no verified picker setting, switch, model usage or total working time.

## Investigation

The [eight-journey report](../../docs/05-test/day-16-browser-journeys.md) links each case to the [Playwright suite](../../tests/e2e/journeys.spec.ts). Tests ran with fictional images, local OCR and separate browser contexts. The second tab in the concurrency case shares only that test's context. The Day 17 benchmark was left untouched.

The first two-tab run on the previous export failed. Saving Personal while OCR was loading produced Career after recognition and reload. Playwright captured a failure trace under ignored `private/` storage. The [background write](../../src/app/page.tsx#L1091) now preserves explicitly confirmed categories. The decision to respect the saved choice follows the existing review workflow. No new product feature or service was added.

## Checks

- `npm.cmd run build` created the corrected static export. `npm.cmd run test:e2e -- journeys.spec.ts --trace off` passed all eight journeys in 56.5 seconds. No off-origin requests were detected by the HTTP request guard.
- The local preview returned HTTP 200 at localhost on port 3000 and its HTML matched the fresh export.
- `npm.cmd run verify` passed lint, strict TypeScript, 153 unit tests, a fresh static build and 51 Edge tests with traces off. The full browser run took 2.3 minutes and included all eight new journeys. The total was 204 distinct tests.

The regression demonstrates why a background worker must check the current stored choice at write time. These are automated Edge checks with synthetic data. They do not establish performance on other devices or human usability. No commit, review or CI result recorded during implementation. Day 17 measures classification quality.
