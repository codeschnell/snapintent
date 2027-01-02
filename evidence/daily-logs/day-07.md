# Day 7 · Image uploads · December 29 and 31, 2026

Started from `d6169d0` on `feature/project-setup`. The request was to follow Day 7 of the 25-day plan using the best available model. The PDF calls for Medium effort and [SPEC.md](../../SPEC.md) names GPT-6.2 Sol. The active coding session could not switch or verify picker labels. Usage and total working time were unavailable.

## Upload demo

The browser test re-encodes the three fictional sample photos as PNG, JPEG and WebP. A single drop also includes text renamed to PNG and a file one byte above the 10 MiB limit. Only decoded images are eligible for saving. The review list opens on request so sensitive images stay covered by default.

![Three valid previews and recovery instructions for two rejected files](../screenshots/day-07-batch.png)

After confirmation, the gallery contains the three accepted images. Refreshing the page preserves them.

![Gallery showing the three accepted bird images](../screenshots/day-07-saved.png)

## Verification

After the cancellation fix, `npm.cmd run verify` passed lint, strict type checking, 97 unit tests, the static production build and all 26 browser tests. The localhost preview returned HTTP 200 and matched the exported HTML. Both demo captures were inspected for private data.

The [browser tests](../../tests/e2e/uploads.spec.ts) use an isolated Edge profile on Windows. The mobile case uses a 375 × 800 viewport, an empty selection, an unsupported type, an empty file, a truncated WebP, a retry, single and multiple previews, cancellation, individual removal and a folder upload. The picker cancellation is a simulated browser event. The operating system file chooser and physical phones were not exercised.

The first run caught the file input's cancel event closing the parent dialog. The [shared dialog](../../src/app/Dialog.tsx) now handles cancellation only when the dialog itself is the event target. Canceling a picker preserves staged files. Canceling the dialog discards them.

The [unit tests](../../tests/unit/upload.test.ts) isolate the size boundary with a stub decoder. The limit is inclusive at 10,485,760 bytes per file. A larger file or a mismatched header fails before decoding. The browser tests use the real image decoder.

To reproduce from an installed checkout in PowerShell, run the following. The optional demo flag overwrites the two synthetic captures. Inspect them before sharing.

```powershell
$env:DAY7_DEMO = "1"
npm.cmd run verify
Remove-Item Env:DAY7_DEMO
```

Day 8 should check storage quota errors and deletion of a screenshot with folder membership and a linked task.
