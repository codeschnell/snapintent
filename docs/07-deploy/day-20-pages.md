# Day 20 · Cloudflare Pages Free

[Open the verified preview](https://snapintent.pages.dev/). The local app was tested at `11d8e45`. Cloudflare deployed `f98dae6` from `feature/project-setup` after filtering out the 15 additional images. Use fictional screenshots for demo verification.

## Cost and contents

[Pages Free limits](https://developers.cloudflare.com/pages/platform/limits/) allow 20,000 files, 25 MiB per asset and 500 builds per month per account. One Free build runs at a time and times out after 20 minutes. Check remaining account capacity before starting. [Static requests are free and unlimited](https://developers.cloudflare.com/pages/functions/pricing/). Keep the free pages.dev address. Skip Functions, paid storage, upgrades, analytics and custom domains.

The fresh local export has 83 files and 425,702,253 bytes. The largest file is 22,000,000 bytes. Most bytes are optional local inference assets. Large downloads can use metered data. Use Wi-Fi for visual search and captions. The gallery belongs to the browser profile and origin. A new preview address starts with separate storage.

## Reproduce locally

Use Node 24 and a fresh checkout. Next copies everything under `public/` into the export, including untracked files. Keep personal samples in `private/` and never upload a failed build. On Windows use Edge and PowerShell. Stop Next development before building. On other platforms use npm and install Playwright Chromium.

```powershell
npm.cmd ci
npm.cmd run build:pages
npm.cmd run test:pages
npm.cmd start
```

Open [localhost](http://localhost:3000), load the seven samples, open Fern Studio, hard refresh and search for Fern Studio. Stop with Ctrl+C. The smoke tests use a separate temporary browser profile and start their own server on 127.0.0.1:3176. The release check compares paths with [the reviewed list](../../scripts/pages-files.txt), permits generated Next.js bundles and checks linked assets and file sizes. Review file contents separately before publishing.

The Day 20 build script moves the exported sample copies into a temporary folder under `.next` and copies only the three reviewed birds back into `out/samples`. The original files stay in place. A plain `npm run build` does not apply the filter.

## Cloudflare configuration

1. Follow [Cloudflare Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) in Workers & Pages. Choose Pages and import GitHub. Grant access only to `codeschnell/snapintent`. Confirm the account is on Free.
2. Use `feature/project-setup` for this demo. Select no framework preset, repository root, Node 24 via `NODE_VERSION`, and output directory `out`. At revision `f98dae6`, the dashboard command isolates the original sample folder in the disposable build checkout and copies back only egret, hummingbird and kingfisher before building. Use `npm run build:pages` once the checked script is on the selected branch. Do not publish the project root. Limit automatic deployments to reviewed changes to conserve build quota.
3. Check the deployment log for the source revision, build status and generated address. Run the following against the exact HTTPS origin with no trailing slash. Use a matching local build so OCR requests can be checked against exported files.

```powershell
$env:SNAPINTENT_PAGES_URL = "https://snapintent.pages.dev"
try { npm.cmd run test:pages } finally { Remove-Item Env:SNAPINTENT_PAGES_URL }
```

Each check runs on desktop and in phone emulation using fresh, signed-out contexts. One opens a sample, reloads without cache and searches. The other scans fictional posters at two sizes, checks English OCR and saved edits, and rejects unexpected network requests. Use the exact deployment URL for a release candidate. The production address can track a different branch. Keep account details and raw logs private.
