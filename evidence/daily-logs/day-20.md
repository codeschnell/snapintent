# 2027-01-01 · Deploy · Day 20

- Started on `feature/project-setup` at `11d8e45`. No issue published. Goal was a signed-out static preview with working samples, refresh and OCR at ₹0.
- SPEC recommends GPT-6.2 Sol at Medium for deployment validation. Actual picker, usage and effort unavailable. No verified switch.
- The user authorized Cloudflare Pages Free only and retained sign-in and account permissions. No paid resources, account secrets or human usability results were supplied.
- Added a reviewed export list, file and size checks, a cache-disabled sample test, and a Pages test configuration that reuses the synthetic OCR check. See the [deployment guide](../../docs/07-deploy/day-20-pages.md).
- Checked the official limits and pricing linked in the guide. Local build produced 83 files, 425,702,253 bytes total, 22,000,000 bytes maximum. Temporary fixtures for missing, unexpected and oversized files were rejected.
- Local checks used Edge with disposable profiles and traces off. Seven samples survived a cache-disabled refresh. Search returned one Fern Studio match. English OCR matched both fictional posters, preserved edits and reported no unexpected requests.
- Time not tracked. The existing model chunks fit individually but a full download is substantial. Retain the tested local build as a fallback.

`npm.cmd run verify` passed lint, strict type checking, 153 unit tests, static build and 59 Edge tests. Automatic approval review reached its usage limit before a separate Pages rerun could start. Playwright listing confirmed the two intended tests. Both passed in the full run.

After local verification, the remote branch advanced by two commits adding 15 images under public/samples. They remain in GitHub. The Pages release excludes them. A disposable local fixture confirmed the filter keeps only the three reviewed bird samples.

## Public verification

- [x] Selected only SnapIntent for GitHub installation. The user handled account authorization. Used static Pages hosting without adding billing, Functions or a custom domain.
- [x] Deployed [f98dae6](https://github.com/codeschnell/snapintent/commit/f98dae60ce86558c5d95e688ffab23118bc833b8) to [snapintent.pages.dev](https://snapintent.pages.dev/). Canceled the first build on spotting the changed revision. The next build stopped on a Windows-specific file count. The successful build checked the sorted list of 50 public asset paths and Cloudflare reported 81 files during upload. HTTP HEAD returned 404 for all 15 additional paths and 200 for all three reviewed bird files.
- [x] Set SNAPINTENT_PAGES_URL to the public origin and ran `npm.cmd run test:pages`. Both signed-out Edge tests passed in 16 seconds, including sample search after hard refresh, OCR at two image sizes and saved corrections. The OCR test observed 32 HTTP requests and zero unexpected requests. Added the URL to README.

Before committing, verified the 15 local files matched GitHub byte for byte and fast-forwarded to `f98dae6`. Ran `npm.cmd run build:pages` and `npm.cmd run test:pages` on the synchronized branch. The filtered export contained 83 files and both local browser tests passed in 6.8 seconds.
