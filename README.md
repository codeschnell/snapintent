# SnapIntent

Find a screenshot by describing what you saw or searching for text. Screenshots go straight to Gallery. You can add a task later if you need a reminder. This sample keeps a library in the current browser profile. See [the specification](SPEC.md) and [verification status](docs/05-test/sample.md).

## Project vision

Find screenshots by the details you remember, from a company name to a piece of code or an approximate payment amount. A student can check the original poster and decide what to do next without sharing the screenshot. SnapIntent runs on one device with no account or paid service.

The [problem statement](docs/01-understand/problem-statement.md) describes how to test this idea. Follow the [evidence log](evidence/README.md) for observed results and open questions.

## Free static preview

[Open SnapIntent](https://snapintent.pages.dev/) and select **Load sample gallery**. No login is needed. Your localhost library stays separate from the public site's browser storage.

The [Day 20 deployment guide](docs/07-deploy/day-20-pages.md) covers Cloudflare Pages Free and the local fallback. Run `npm.cmd run build:pages` to build and check the export, then `npm.cmd run test:pages` to test the sample gallery, hard refresh, search and English OCR.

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

## Find and organize screenshots

Choose **Theme** below the library navigation. **System** follows your device and is the default. **Light** and **Dark** override it for this site across reloads. If preference storage is blocked, the current page still switches. Screenshot pixels stay unchanged. After a build, run `npm.cmd run test:e2e -- theme.spec.ts --trace off` to check both screen sizes.

1. Choose **Load sample gallery**. Type “Show birds” in the search box and press Enter to open chat. You can also choose **Ask SnapIntent** and type a question.
2. Tap the heart on a result to save it to **Favorites**. Tap again to remove it from Favorites. Hearts work in Gallery, chat and the open screenshot.
3. Check two birds or choose **Select all** to select the visible results. Choose **Move to folder**, create a folder called Nature and confirm with **Move images**. Use **New folder** in the sidebar to create an empty folder. Uploading from a folder saves images there directly.
4. Open Nature or choose it under **Search in** in chat. Search for “birds” again. Only images in Nature are eligible, including when ranking by appearance or searching with a reference. Choose **Gallery** to search everything.
5. Each image belongs to at most one folder. Moving changes its folder without making another copy. Choose **No folder** to unfile it. Favorites and tasks stay attached. Folder names and favorites are saved immediately in local IndexedDB and visible even when previews are hidden.

### Browse the gallery

Choose **Newest first** or **Oldest first** to sort by the time you saved an image. Visual searches keep their similarity ranking. While text scanning runs, the thumbnail and filename stay covered. **Analyzing** means the device is preparing image features. **Ready** means the initial processing has finished. A visual caption can still be generated when you open the image.

Open a card to see its filename, time added, format, size and folder, if assigned. Expand **Possible objects** to inspect the model's guesses. They can be wrong. Press Escape to return to the card. The trash button asks for confirmation before deleting the image and any attached task.

See the [Day 9 gallery walkthrough](evidence/daily-logs/day-09.md). After building, run `npm.cmd run test:e2e -- gallery.spec.ts --trace off` to check the gallery at phone and desktop widths.

### Add screenshots

Drop one or more images onto the app or choose **Add screenshots**. Each PNG, JPEG or WebP can be up to 10 MiB (10,485,760 bytes). Open a folder first to save there. Images stay out of the library until you confirm.

Choose **Preview selected images** to check thumbnails, names, formats and sizes. Use the × on a row to remove it. Adding files hides the previews again. Canceling a file picker leaves previous selections intact. **Cancel** in the upload dialog discards the whole batch. For sensitive images, check **Always hide these previews until opened** before saving.

Valid images remain ready when other files fail. Compress oversized files or export a fresh copy of an unreadable image in a supported format. Changing an extension alone does not convert a file. Add the corrected files or save just the accepted ones. Keep the tab open for local recognition after saving.

See the [Day 7 upload demo](evidence/daily-logs/day-07.md) for the mixed batch and test instructions.

### Read and correct screenshot text

After saving, SnapIntent scans each image with the bundled English Tesseract worker. The progress bar estimates the current image's progress through loading, preparation and recognition. The remaining count includes that image. Keep the tab open until scanning finishes.

Open an image and edit **Screenshot text**, then choose **Save edits**. If the scanner cannot start, the original stays covered in the gallery. Open it to enter text manually or choose **Scan text locally** to retry. A rescan asks before replacing existing text. Declining keeps your edits. Scanning alone never creates a task.

Run `npm.cmd run test:e2e -- ocr.spec.ts --trace off` after building for the [Day 10 OCR examples, timings and network check](evidence/daily-logs/day-10.md).

If you confirm a category in another tab while OCR is running, SnapIntent keeps your choice when the scan finishes. After building, run `npm.cmd run test:e2e -- journeys.spec.ts --trace off` to repeat the [eight Day 16 browser journeys](docs/05-test/day-16-browser-journeys.md), including corrections, search, task changes and recovery after a failed scan.

### Local storage and recovery

When you confirm Save, SnapIntent records the original files, filenames and upload time in IndexedDB through Dexie. A batch saves together. If storage fills up before the save completes, the selection stays in the dialog. Remove some files from the batch or free space and retry. Closing the dialog or refreshing discards unsaved selections. Avoid clearing this site's data if you want to keep your library.

Text and image analysis happen after the originals are saved. If text indexing stops, open an affected image, choose **Scan text locally**, then **Save edits**. A failed last-viewed update still lets you open the image. Confirming **Delete** removes the screenshot, its optional task, favorite flag and folder membership. The folder and other images stay in place.

After a build, run `npm.cmd run test:e2e -- storage.spec.ts --trace off` for the [Day 8 persistence, deletion and quota checks](evidence/daily-logs/day-08.md).

### Optional tasks and edits

In a screenshot's details, expand **How was this scored?** to see the matched words and points. A tie or weak evidence produces **No clear category**. Choose a different category, use the suggestion or select **Leave uncertain**, then save. A manual choice takes priority when drafting a task.

In **Add task**, SnapIntent looks for explicit deadlines such as “Submit by”, “Applications close”, “Last date for registration” and “Payment due”. It recognizes English month names, ISO dates and numeric dates. Event dates stay separate. Competing deadlines stay blank.

For a date like `05/06/2027`, choose between 5 June and May 6. Your browser’s language and region determine which appears first. No GPS, IP lookup or location permission is used. If your region differs from your browser settings, you can choose the other reading.

If the year is missing, enter four digits and select the full date to confirm it. You can also set the date manually or choose **No deadline**. **Start blank** clears the proposal. **Cancel** discards the draft. Check the screenshot before selecting **Create task**.

See the [Day 11 examples and rule checks](evidence/daily-logs/day-11.md). After building, run `npm.cmd run test:e2e -- suggestions.spec.ts --trace off` to verify editing, rejection and saved choices.

Open **Fern Studio.png** to review its text or run **Scan text locally**. **Save edits** updates the screenshot. Choose **Add task** only if you want a reminder. Check the proposed title and date before choosing **Create task**. In **Tasks**, open the image and choose **Manage task** to complete or remove the reminder. Removing a task keeps the image.

### Keeping optional tasks safe

Leave the deadline empty if you’re unsure. In **Manage task**, choose **Complete** for finished work or **Dismiss** for a reminder you no longer need. Both stay in **Tasks**. To correct a title or deadline later, choose **Save without reopening**. Choose **Reopen task** to return it to pending.

Screenshot edits and task changes save together. If another tab changed the same record, copy any draft text you need before closing and reopening the screenshot. If storage is full, leave the editor open, free space and retry. Unsaved drafts are lost on reload. Saved tasks and images live in the current browser profile at the same site address. Clearing site data can erase them.

After building, run `npm.cmd run test:e2e -- task-safety.spec.ts --trace off` for [Day 13 task checks](evidence/daily-logs/day-13.md).

## Forgotten Gems

Open **Forgotten Gems** or select **to revisit** in Gallery. The dashboard groups each screenshot once by its most urgent reason. Overdue tasks appear first, followed by deadlines from today through three days ahead. Next come tasks pending for at least seven days and images unopened for at least fourteen days. Dates follow your local calendar. Hidden previews stay together in a separate section with no task text or deadline.

Opening an image resets its unopened count. A pending task can still bring it back. Completing or dismissing a task removes the item from Forgotten Gems and keeps the original in Gallery. You can search inside Forgotten Gems just like a folder.

See the [Day 14 feature freeze and demo](docs/04-build/day-14-mvp.md) and [verification notes](evidence/daily-logs/day-14.md). After building, run `npm.cmd run test:e2e -- gems.spec.ts --trace off` for the calendar checks and upload-to-completion walkthrough.

## Ask SnapIntent

After saving an upload, keep the tab open while the browser scans each image. Text summaries use readable details such as payment amounts, deadlines and code operations. For older unscanned screenshots, open the image, scan it and save edits.

Open a photo to generate its first visual summary locally. With readable text, choose **Describe image** to see a visual caption instead. The caption worker loads about 278 MB from the app on demand and saves the result in the local library. A caption can take several seconds or miss details. Select **Edit summary**, enter a correction and choose **Save edits**. To undo a correction, select **Use automatic summary** and save again. Captions do not change the screenshot text or create tasks.

Choose **Ask SnapIntent** and try “Show me all screenshots with code snippets” or “Find internships”. Chat starts in the current view. It matches common programming syntax even when the category is Learning. New Python samples include a sorting example. Existing samples are preserved.

Text queries use local rules and fuzzy matching. OCR can miss punctuation and the rules can miss unfamiliar syntax. Check the original image. Editing the saved text updates the summary and search results. Closing the chat clears its questions.

### Describe an image

Type a phrase in Gallery or ask a question in **Ask SnapIntent**. Try `a white animal flying in a blue sky` with the samples, or describe a scene, color or object in your own uploads. Ordinary descriptions search the image pixels as well as saved words and labels. No manual tags are needed. Gallery and chat share the selected collection, category, language and search field.

With the sample gallery loaded, choose **Image text**, select **Career** and type `Fern Stdio`. Open the Fern Studio internship or press Enter to see it in chat. Choose **Clear search** in the gallery to reset the filters within the current collection. Try **Intent** with `Compare prices` to find the Daybreak Audio offer without creating a task.

Choosing a specific field limits matching to that field. **Filename** accepts a partial name with typos or an exact filename with extension, ignoring case. **Summary** includes saved edits. After a build, run `npm.cmd run test:e2e -- search.spec.ts --trace off` to repeat the [Day 12 search checks and timed poster exercise](evidence/daily-logs/day-12.md).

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

See [SECURITY.md](SECURITY.md) for local storage and deletion limits. If another tab changes a saved task or screenshot while you are reviewing it, reopen the image before deleting. Deleting an image closes its open review in other tabs when the change arrives. Save any drafts first.

After a build, run `npm.cmd run test:e2e -- privacy.spec.ts --trace off` to repeat the [Day 18 privacy checks](docs/06-review/day-18-privacy.md) with fictional images.

While importing, select **Always hide these previews until opened** for sensitive files. Automatic mode covers unscanned images and common payment or credential cues. Adjust **Preview privacy** on an individual screenshot and save. Covered items remain searchable, and opening a result reveals the original. Closing review covers the item again.

The cover reduces accidental on-screen exposure. It provides no password, access control or encryption. Anyone with the same browser profile can open a result. OCR can miss sensitive text. For testing, use fictional examples and avoid importing real passwords or banking records.

## Day 19 usability sessions

After a build, run `node scripts/day-19.mjs` from the project folder for each tester. The launcher prepares fictional files, serves only the static export on a temporary loopback port and opens a disposable browser. Wait for **READY**. Follow the [facilitator guide](docs/06-review/day-19-user-testing.md). Open the [scorecard](docs/06-review/day-19-scorecard.html) locally in a separate browser outside the temporary profile. Copy the anonymous report before closing it.

Use `node scripts/day-19.mjs --prepare` for just the fictional files or `node scripts/day-19.mjs --check` for a headless rehearsal, including scorecard calculations. The rehearsal records no participant data. See the [Day 19 log](evidence/daily-logs/day-19.md) for testing status.

## Contribute

The [Day 22 release report](evaluations/results/day-22.md) records the original deadline shortfall. The [regional deadline follow-up](evidence/daily-logs/day-22.md#regional-deadline-follow-up) documents the parser and confirmation changes. Run `npm.cmd run test:pages` after the filtered build for desktop and touch-phone emulation. See the [preview guide](docs/07-deploy/day-20-pages.md) for testing a hosted origin.

After building, run `npm.cmd run evaluate` to repeat the [Day 17 classification benchmark](evaluations/results/day-17.md) in isolation. The workflow checks the same 40 synthetic images on every push and PR. The 90% deadline target requires the production rules to recover all four explicit deadlines. Incorrect nonblank dates fail separately.

For the [Day 15 business-rule checks](docs/05-test/day-15-business-rules.md), run `node_modules/.bin/vitest.cmd run tests/unit/business-rules.test.ts` in PowerShell. Use `npm.cmd test` for all unit tests. Neither command requires a running server.

Use a feature branch from main, review the diff and verify changes before pushing for review. Keep private data out of Git. See [AGENTS.md](AGENTS.md).

Run `npm.cmd run verify` for lint, strict TypeScript checks, unit tests, a fresh static export and the full browser suite. For a quick check after building, run `npm.cmd run test:static`. Use `npm` in place of `npm.cmd` outside PowerShell. Browser tests use Edge on Windows or Playwright Chromium elsewhere (install with `npx playwright install chromium`).

Tests serve this checkout’s `out/` on a dedicated loopback port, 3176. Keep it free. The normal app stays on 3000. See [Day 6 verification](docs/05-test/static-export.md) for clean setup and keyboard checks.

### Continuous integration

[Verify SnapIntent](.github/workflows/verify.yml) runs on pushes and pull requests in the public repository. Open the commit or PR checks and select **verify** to see the first failed step. This workflow checks the build independently of Cloudflare. A failed check does not automatically stop a Pages deployment.

To reproduce the release check on Windows, stop the development server and run these commands in order from a clean checkout with Node 24 and Edge. Stop at the first failure.

```powershell
npm.cmd ci --no-audit --no-fund
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build:pages
npm.cmd run test:e2e -- --trace off
npm.cmd run evaluate
```

On Ubuntu the workflow installs Chromium with `npx --no-install playwright install --with-deps chromium` after dependency installation. The Pages build filters the exported samples before checking paths and sizes. See the [Day 21 log](evidence/daily-logs/day-21.md) for the failure example and verification results.
