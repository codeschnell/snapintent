# Day 6 · Static application · 2026-12-29

Started from `120a93b` on `feature/project-setup`. The request was to follow Day 6 of the 25-day plan using the best available model. [SPEC.md](../../SPEC.md) recommends GPT-6.2 Sol at Medium for this setup. The active coding session had no visible model or effort picker. No switch, usage figures or total session time could be verified.

## Decisions

Keep the existing Next.js static export, strict TypeScript, Tailwind layout and Vitest setup. Prove a clean checkout works without a Next.js server. Use local browser profiles and synthetic fixtures, with no paid services. Document commands and privacy rules in [AGENTS.md](../../AGENTS.md). No issue was published.

## Local checks

1. Extracted a Git archive of the starting revision into a fresh directory on Windows. Ran `npm.cmd ci --no-audit --no-fund` and `npm.cmd run build`. The install added 448 packages and warned about deprecated eslint and whatwg-encoding versions. Kept the lockfile unchanged. The build fetched the pinned assets and produced out/.
2. Ran the new [static checks](../../tests/e2e/static.spec.ts) in Edge against that export. HTML and asset checks passed. At both 375 and 1280 pixels, Escape closed chat but left keyboard focus off the opener.
3. Changed the [shared dialog](../../src/app/page.tsx) to close before React removes it and linked each dialog to its heading. Configured Playwright to serve this export on its own loopback port so an existing preview cannot mask a stale build.
4. Copied the Day 6 source, scripts in package.json and test changes into the clean installation. Ran `npm.cmd run verify`. Lint and type checks passed, all 95 unit tests passed, the static build succeeded and all 21 browser tests passed. Chat and upload both returned focus after Escape.
5. Rebuilt the working checkout and repeated `npm.cmd run test:static`. All three passed. The preview on port 3000 returned HTTP 200 and matched out/index.html.

[Reproduction instructions](../../docs/05-test/static-export.md) cover the first build download and keyboard walkthrough. The checks cover key paths in Edge. Other browser engines and full accessibility conformance remain unverified. Results are local, with no CI or review claimed.

## Next step

Day 7 should exercise the existing upload flow with a mixed batch, invalid bytes, oversized files and picker cancellation. Record the size limit and recovery behavior.

## Follow-up · Search, favorites and folders

The product owner prioritized finding images through chat and keeping tasks optional. The search field now submits to chat. Hearts and bulk folder moves work in the gallery and chat. Each image has one optional folder and a separate favorite flag. Gallery includes all images. Chat and reference searches respect the active collection.

The first run exposed an ambiguous duplicate-name assertion. Scoped it to the folder dialog. A phone-width preview also showed the composer below the visible results, so the updated layout keeps it in reach and condenses prompt suggestions. Inspected the exported site with synthetic images at 1270 and 375 pixels.

The final local npm run verify passed lint, type checking, 95 unit tests, the production build and 24 browser tests. [Organization tests](../../tests/e2e/organization.spec.ts) cover folder scope, reloads, moves, unfiling and upgrading a synthetic version-one library with a covered image and a task. No personal library was used for verification.
