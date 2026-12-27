# SnapIntent

Find a screenshot by a word you remember, check the details, and turn it into a task. This sample keeps a library in the current browser profile. See [the specification](SPEC.md) and [verification status](docs/05-test/sample.md).

## Project vision

Students should be able to find a saved opportunity by company name, verify the deadline on the original poster and decide what to do next without sharing their screenshots. SnapIntent aims to make that possible on one device with no account or paid service.

The [problem statement](docs/01-understand/problem-statement.md) describes how to test this idea. Follow the [evidence log](evidence/README.md) for observed results and open questions.

## Run locally

Tested on Windows with Node 24.24.0 and npm 8.4.0. From the repository root in PowerShell run

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). Stop the foreground server with Ctrl+C. For development use `npm.cmd run dev` with port 3000 free. Use the same browser, profile and address to see the same library. Clearing site data may erase it. Backups include the images and text. Keep them private.

## Try the reference journey

1. Choose **Load sample gallery**, then **Fern Studio.png**. The four fictional samples include editable text. Choose **Scan text locally** to actually run English OCR and accept the replacement.
2. Review the text, category and date. **Use suggestions from text** refreshes the proposed fields. Verify **15 Jan 2027** before selecting **Confirm task**.
3. Refresh and search for **Fern Stdio**. Check **Tasks** and mark it complete. Forgotten Gems uses today's date. The browser test fixes the date to 13 Jan 2027.
4. Try **Add screenshots** with synthetic PNG, JPEG or WebP files up to 10 MiB each. Save the preview, open it, scan, and save edits. A failed scan can be retried or replaced by manual text.

## Contribute

Use a feature branch from main, review the diff and verify changes before pushing for review. Keep private data out of Git. See [AGENTS.md](AGENTS.md).

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e`. Browser tests use Edge on Windows and Playwright Chromium elsewhere (install with `npx playwright install chromium`). They start or reuse the static server on 127.0.0.1:3000. Use only a fresh build from this checkout on that port.
