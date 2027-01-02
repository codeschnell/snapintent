# ₹0 incremental cost checklist

The target is no new service or subscription expense. Existing equipment, connectivity and development access are assumed. Large downloads still consume data and disk space.

## Checked on 29 December 2026

- [x] The current [Next configuration](../../next.config.mjs) exports static files. The existing app uses IndexedDB, local OCR and browser workers. No hosted inference endpoint or user database is required.
- [x] The [model preparation script](../../scripts/semantic-assets.mjs) retrieves pinned assets at build time. Serve model files from the same origin. The [visual feature notes](../04-build/visual-search.md) cover model size and limitations. A fresh setup fetches approximately 367 MB of search and caption model files.
- [x] The existing local export contains 83 files totaling 425,667,650 bytes. Its largest file is 22,000,000 bytes, about 21 MiB. Both file count and individual asset size fit the [Cloudflare Pages Free limits](https://developers.cloudflare.com/pages/platform/limits/) of 20,000 files and 25 MiB per file. This is a size check only.
- [x] The [project scripts](../../package.json) can serve the exported site over loopback. The Day 4 payment scenario passed against this local export.

## Before publication

- [ ] Recheck the host and account limits on the release day. Use a free pages.dev address. Allow for the documented 500 builds per month and 20-minute build timeout. No paid upgrades, custom domain or Functions.
- [ ] For a public repository use only [standard GitHub-hosted runners](https://docs.github.com/en/billing/concepts/product-billing/github-actions). Check artifact storage, retention and actual account usage. Avoid large model archives and traces in CI. Run locally if free capacity is unavailable.
- [ ] Inspect network requests from a fresh profile. Allow normal static asset requests. Block release on any upload of images, recognized text or search terms. Keep analytics and remote inference disabled.
- [ ] Recheck asset sizes after a clean build. Test a cold start on a phone. Disable optional model loading in a test and verify that basic retrieval still works.
- [ ] Confirm no payment method, API key, billing upgrade or extra model purchase is needed. Keep fictional fixtures separate from real user data.

## Local fallback

If a free deployment is unavailable, distribute a tested source revision and setup instructions, or the prepared static export with an appropriate local server. From the repository root use PowerShell.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Open [localhost on port 3000](http://localhost:3000) in the same browser profile. A fresh install and first build require internet access. With dependencies and the export already present, only the last command is needed. Load the sample gallery, open Fern Studio, verify the screenshot is visible, reload and search for it. Stop the server with Ctrl+C. Record the revision and test result before sharing. No deployment was made on Day 4.
