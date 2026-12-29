# SnapIntent

Find a screenshot by describing what you saw or searching for text. Screenshots go straight to Gallery. You can add a task later if you need a reminder. This sample keeps a library in the current browser profile. See [the specification](SPEC.md) and [verification status](docs/05-test/sample.md).

## Project vision

Find screenshots by the details you remember, from a company name to a piece of code or an approximate payment amount. A student can check the original poster and decide what to do next without sharing the screenshot. SnapIntent runs on one device with no account or paid service.

The [problem statement](docs/01-understand/problem-statement.md) describes how to test this idea. Follow the [evidence log](evidence/README.md) for observed results and open questions.

## Run locally

For a design walkthrough, open the [Day 5 wireframes](docs/03-design/wireframes.html) directly in your browser. The [preview](docs/03-design/preview.png) shows the optional task form. Run `node scripts/day-05.mjs` with the local app on port 3000 to verify both the design and app storage behavior.

See the [first release plan](docs/02-plan/day-04-prd.md) and [Day 4 results](evidence/daily-logs/day-04.md). Run `npm.cmd run test:e2e -- payment-challenge.spec.ts` after building to check covered payment retrieval.

Tested on Windows with Node 24.24.0 and npm 8.4.0. From the repository root in PowerShell run

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd start
```

Open [localhost:3000](http://localhost:3000). Stop the foreground server with Ctrl+C. For development use `npm.cmd run dev` with port 3000 free. Use the same browser, profile and address to see the same library. Clearing site data may erase it.

The first build or development start needs internet access to fetch about 89 MB of TinyCLIP search files and 278 MB of Florence-2 caption files. The [asset script](scripts/semantic-assets.mjs) verifies the checksums and reuses the files on later builds. The exported app serves all recognition files itself.

## Try the reference journey

1. Choose **Load sample gallery**, then **Fern Studio.png**. The four text examples include editable text. Three generated bird photos include editable tags. Search `#bird` for all three or `#bird and #flower` for the hummingbird. Choose **Load samples** in an existing gallery to add missing examples without replacing edits. On a poster, choose **Scan text locally** to run English OCR and accept the replacement.
2. Review the text and category. **Save edits** only changes the screenshot details. To try the optional task flow, choose **Add task**, check the suggested title and date of **15 Jan 2027**, then select **Create task**. **Cancel** discards the draft and returns to your screenshot edits.
3. Refresh and search for **Fern Stdio**. In **Tasks**, open the item and choose **Manage task** to mark it complete. **Remove task** keeps the screenshot in Gallery. Forgotten Gems uses today's date. The browser test fixes the date to 13 Jan 2027.
4. Try **Add screenshots** with synthetic PNG, JPEG or WebP files up to 10 MiB each. Save the preview, open it, scan, and save edits. A failed scan can be retried or replaced by manual text.

## Ask SnapIntent

After saving an upload, keep the tab open while the browser scans each image. Text summaries use readable details such as payment amounts, deadlines and code operations. For older unscanned screenshots, open the image, scan it and save edits.

Open a photo to generate its first visual summary locally. With readable text, choose **Describe image** to see a visual caption instead. The caption worker loads about 278 MB from the app on demand and saves the result in the local library. A caption can take several seconds or miss details. Select **Edit summary**, enter a correction and choose **Save edits**. To undo a correction, select **Use automatic summary** and save again. Captions do not change the screenshot text or create tasks.

Choose **Ask SnapIntent** and try “Show me all screenshots with code snippets” or “Find internships”. The chat searches the whole local library. It matches common programming syntax even when the category is Learning. New Python samples include a sorting example. Existing samples are preserved.

Text queries use local rules and fuzzy matching. OCR can miss punctuation and the rules can miss unfamiliar syntax. Check the original image. Editing the saved text updates the summary and search results. Closing the chat clears its questions.

### Describe an image

Type a phrase in Gallery or ask a question in **Ask SnapIntent**. Try `a white animal flying in a blue sky` with the samples, or describe a scene, color or object in your own uploads. Ordinary descriptions search the image pixels as well as saved words and labels. No manual tags are needed. Chat searches the full library. Gallery respects the selected view and category.

Keep the tab open on the first descriptive search. The browser loads about 101 MB of model, tokenizer and WebAssembly files from the app and analyzes saved images on your device. Each image's numeric features are saved locally for reuse. The model itself may need to reload after a refresh or idle period. No image or query is sent for remote analysis.

**Matched by appearance** marks a strong visual match. **Rank all by appearance** lets you inspect weaker matches in order, even when none passes the default cutoff. Short English descriptions work best. Results are approximate and can miss small details. If the model fails to load, try **Retry visual search**. Text and tag search remain available. See [how visual search works](docs/04-build/visual-search.md).

### Search with an image

- Choose **Search by image** and select a PNG, JPEG or WebP up to 10 MiB. Results are ranked by visual similarity. The reference is temporary and never added to your library. **Clear image** removes the comparison.
- Open an existing screenshot and choose **Find similar** to compare it with other saved screenshots. Hidden results stay covered.
- Type `bird` in the gallery or ask “Show me photos with a bird”. Open a result to check **Detected in image**. Automatic labels come from the image pixels and are kept separate from your own tags. Small or obscured birds can be missed.

On first use, keep the tab open while the app indexes new and previously saved images. It loads two bundled models (about 8.7 MB total) and a WebAssembly runtime from this site's own static files. Processing runs in a browser worker. Image labels and numeric features stay in IndexedDB alongside the image. No hosted recognition service, API key or subscription is needed. If analysis is unavailable, check browser support for workers and WebGL and select **Retry analysis**. Manual search still works.

### Search by a remembered detail

- **Code.** Choose **Code snippets** from the gallery category filter and narrow by language, or ask “Show Java code with HashMap”. Change **Code language** in review if the suggestion is wrong. The filter groups imports without moving the original files.
- **Payments.** Try “Paid around ₹60,000” for a ±10% window from ₹54,000 through ₹66,000. “Paid ₹58,000” searches for the exact amount. Search uses payment cues in the saved text. It can miss payments or pick up unrelated numbers. Verify the original.
- **Photos.** Describe the image freely or add details like `rain, tree, flower` under **Photo tags**. Use `#bird or #rain` for either label and `#bird and #rain` for both. Explicit hashtag searches check only saved and detected labels.

### Preview privacy

While importing, select **Always hide these previews until opened** for sensitive files. Automatic mode covers unscanned images and common payment or credential cues. Adjust **Preview privacy** on an individual screenshot and save. Covered items remain searchable, and opening a result reveals the original. Closing review covers the item again.

The cover reduces accidental on-screen exposure. It provides no password, access control or encryption. Anyone with the same browser profile can open a result. OCR can miss sensitive text. For testing, use fictional examples and avoid importing real passwords or banking records.

## Contribute

Use a feature branch from main, review the diff and verify changes before pushing for review. Keep private data out of Git. See [AGENTS.md](AGENTS.md).

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` and `npm run test:e2e`. Browser tests use Edge on Windows and Playwright Chromium elsewhere (install with `npx playwright install chromium`). They start or reuse the static server on 127.0.0.1:3000. Use only a fresh build from this checkout on that port.
