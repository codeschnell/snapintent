# Day 6 · Verify the static app

SnapIntent builds a folder of static HTML, CSS, JavaScript, workers and model files. [Next.js](../../next.config.mjs) builds the site. The local preview and browser tests use a plain file server. The [layout](../../src/app/layout.tsx) loads [Tailwind and the app styles](../../src/app/style.css) through [PostCSS](../../postcss.config.mjs). [Strict TypeScript](../../tsconfig.json) checks application and test types. Vitest covers local business rules.

## Reproduce from a clean checkout

Use a fresh directory to avoid disturbing a running developer server or replacing an existing dependency tree. The tested Windows environment used Node 24.24.0, npm 8.4.0 and Edge. On other platforms use npm and install Playwright Chromium before browser checks.

```powershell
npm.cmd ci
npm.cmd run verify
npm.cmd start
```

Open [localhost:3000](http://localhost:3000) and use the fictional sample gallery. Stop the preview with Ctrl+C. For live editing use `npm.cmd run dev` separately. Stop the development server before running a build in the same checkout.

The first build needs network access to retrieve roughly 367 MB of pinned model files. The [asset script](../../scripts/semantic-assets.mjs) checks their digests on each build. A repeat build reuses valid files. A fresh checkout does not need a private model folder, account or API key.

## What the commands cover

| Command | Scope |
| --- | --- |
| `npm.cmd run verify` | Lint, strict type check, Vitest, production build and full Playwright suite with traces off. Stops on the first failed stage. |
| `npm.cmd run build` | Prepare local assets and generate the static site in out/. |
| `npm.cmd run test:static` | Check the current export and keyboard paths. Rebuild first if the app has changed. |
| `npm.cmd run test:e2e` | Run all browser tests against the current export. Failure traces can be large. Use synthetic inputs only. |

[Playwright](../../playwright.config.ts) starts a new http-server on 127.0.0.1:3176 and closes it at the end of the run. If the port is occupied, free it before retrying. Tests must never silently use an older preview on 3000. The normal app can remain open in another directory. Each test uses an isolated browser context.

## Keyboard walkthrough

The [static checks](../../tests/e2e/static.spec.ts) compare the HTTP response body with out/index.html and check nine local worker, OCR, runtime and model assets for successful responses and nonzero size. They exercise the following path at 1280 × 800 and 375 × 800.

1. Tab through Gallery, Favorites, New folder, Tasks and Forgotten Gems. Check the visible focus outline. Enter activates the selected view.
2. Tab past Add screenshots and search. Open Ask SnapIntent with Enter. The dialog has a name and Close receives focus. Tab moves to a control inside the dialog.
3. Press Escape. Focus should return to Ask SnapIntent. Shift+Tab twice reaches Add screenshots.
4. Press Space to open upload and Escape to close. Verify focus returns to Add screenshots. Tab reaches search and Shift+Tab returns to upload. Check horizontal overflow.

These checks cover the main keyboard path. They do not establish full accessibility conformance. See the [session log](../../evidence/daily-logs/day-06.md) for observed results.
