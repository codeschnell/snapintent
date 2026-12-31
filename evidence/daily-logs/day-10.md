# Day 10 · On-device English OCR · December 31, 2026

Started on `feature/project-setup` at `0590de6`. The request was to follow Day 10 of the 25-day plan using the best available model. The PDF specifies High effort and [SPEC.md](../../SPEC.md) recommends GPT-6.3 Astra at Medium. Picker settings, usage figures and total working time were unavailable. No model switch was verified.

## What changed

The [asset preparation script](../../scripts/assets.mjs) already copies the Tesseract worker, three LSTM WebAssembly builds and English data from local dependencies. The [scanner](../../src/lib/scan.ts) now maps the worker's stage-specific progress into a single estimated percentage per image. A language initialization failure now reaches the UI through Tesseract's error callback without waiting for the 60-second timeout. Manual text entry remains available.

![Progress while loading local English data](../screenshots/day-10-progress.png)

## Examples and measurements

The [OCR tests](../../tests/e2e/ocr.spec.ts) drew high-contrast synthetic posters with a browser canvas in a disposable Edge profile on Windows. The focused run measured elapsed time with the browser clock from clicking Save to gallery until the scanned card became available. This includes local storage, worker startup, recognition and rendering. It excludes file selection and validation. The second image reused cached English data. These single observations do not predict speed or accuracy on other devices or images.

| PNG | Bytes | Elapsed | Recognized lines in order |
| --- | ---: | ---: | --- |
| 800 × 400 | 28,566 | 649 ms | Fern Studio / Design internship / Apply by 15 Jan 2027 |
| 3200 × 1600 | 229,456 | 1,050 ms | Ink House / Photography workshop / Bring your camera |

Both outputs matched the expected text after normalizing whitespace. The test edited the text and verified the larger image's saved correction after reload. A repeat in the full suite took 527 ms and 838 ms respectively, with the same recognized text.

## Network and recovery checks

- The focused run observed 32 HTTP requests from initial load through both scans, edits and reload. Every request was a GET to a file in the local static export with no query string or body. There were no observed external requests, WebSockets or image uploads in this flow.
- The worker loaded from `/ocr/worker.min.js`. Edge selected `/ocr/tesseract-core-relaxedsimd-lstm.wasm.js` and requested `/ocr/eng.traineddata.gz` once. The [static test](../../tests/e2e/static.spec.ts) checks that all three supported core files are present and nonempty.
- An initial path allowlist flagged the local EfficientDet and MobileNet model files. After verifying both in the image worker, the test was changed to check each requested file against the actual export, retaining the origin, method, query and body checks.
- A truncated PNG was rejected while the valid file stayed available. A simulated HTTP 503 for English data left the valid image covered. A second failed scan allowed manual entry. After reload, declining replacement preserved the correction. Accepting a later scan and saving persisted the recognized text.

## Reproduce

The final `npm.cmd run verify` passed lint, strict type checking, all 99 unit tests, the production build and all 34 browser tests. The localhost preview on port 3000 returned HTTP 200 and matched the exported HTML.

Run `npm.cmd run build` and `npm.cmd run test:e2e -- ocr.spec.ts --trace off`. The console prints synthetic results and request counts. Set `$env:DAY10_DEMO = "1"` before the test to regenerate the progress capture. The failure test pauses the language request for that capture, separately from timing.

Day 11 covers category and optional action suggestions, including uncertain dates and preserving corrections.
