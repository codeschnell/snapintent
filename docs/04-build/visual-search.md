# Local image search

A screenshot containing a bird may contain no words. The original demo had prefilled bird tags, so its success could not establish that the app recognized objects. A subsequent request added visual search to the original text-first plan.

## What runs in the browser

The [object and reference worker](../../public/vision-worker.js) and [description search worker](../../public/semantic-worker.mjs) load their models, JavaScript and WebAssembly from the same site as the app. See [model notices](../../public/models/NOTICE.txt). The [build script](../../scripts/semantic-assets.mjs) downloads the pinned [quantized TinyCLIP model and tokenizer](https://huggingface.co/onnx-community/TinyCLIP-ViT-40M-32-Text-19M-LAION400M-ONNX) when a local file is missing or fails verification. SHA-256 digests pin the contents. The model is split into four static files for hosting.

| Purpose | Implementation | Limit |
| --- | --- | --- |
| Free-form descriptions | [TinyCLIP](https://huggingface.co/wkcn/TinyCLIP-ViT-40M-32-Text-19M-LAION400M) with ONNX Runtime Web, one 512-number vector per image | Approximate matching. A full screenshot is scaled to 224 × 224. Small details, precise counts, negation and complicated scenes can be unreliable. |
| Object search | [MediaPipe Object Detector](https://ai.google.dev/edge/mediapipe/solutions/vision/object_detector/web_js) with EfficientDet-Lite0 int8, threshold 0.32 and up to 12 detections | Limited vocabulary, no species identification. Small or obscured objects may be missed. |
| Search by example | [MediaPipe Image Embedder](https://ai.google.dev/edge/mediapipe/solutions/vision/image_embedder/web_js) with MobileNet V3 Small and normalized numeric features | Compares the whole frame. Large borders, menus or different backgrounds can change the ordering. |

The [description search](../../src/lib/semantic.ts) compares a query with the image features of every screenshot in scope. No fixed list of object names is required. It uses the dot product of normalized vectors. The default view keeps scores of at least 0.205 within 0.055 of the best result and adds text and label matches once each. These are prototype cutoffs, not probabilities. **Rank all by appearance** shows the complete visual ranking. Explicit tag, code and payment amount filters stay precise.

The first descriptive search starts image indexing across the library. It can take a while on large collections. Each image vector takes about 2 KiB in IndexedDB and is reused on later searches. The query vector stays in memory. The worker releases its model after three idle minutes. Ordinary text and label matches remain usable if loading fails.

For a reference image, the [ranking function](../../src/lib/visual.ts) orders results by cosine similarity. It includes images scoring at least 0.5 or sharing a detected object with the reference. These are prototype thresholds. It ignores filenames, OCR and manually entered tags when ranking. A broad object like a person can return loosely related photos.

The [indexer](../../src/app/useVisualIndex.ts) fills missing data in existing and new local records, eight at a time. A new reference file is used only for the search. An existing reference is excluded from its own results. Hidden matches use the same cover as other views. Search can reveal that a match exists. Anyone with access to the profile can open it.

## Verification

The [caption worker](../../public/caption-worker.mjs) uses [Florence-2-base-ft](https://huggingface.co/onnx-community/Florence-2-base-ft) to describe the opened image using its pixels. The first caption loads about 278 MB from the app. The worker uses 384 × 384 inputs to limit CPU time and releases its models after a minute of inactivity. The caption is saved in IndexedDB. The [browser check](../../tests/e2e/summary.spec.ts) opens an untagged photo, verifies the visual description, reloads it, and edits the summary.

The model can mistake one object for several, miss fine details or describe the wrong action. Blank images skip inference. The [summary rules](../../src/lib/summary.ts) use readable text for payment amounts, dates and code. The caption and manual summary are separate from OCR and task creation.

The [description search browser tests](../../tests/e2e/semantic.spec.ts) import three generated drawings with neutral filenames and disable the object detector. They check gallery and chat searches for a crescent moon, a red heart and snowy mountain peaks, the full ranking, reopening, masked results and local-only network requests. A separate case blocks a model file, checks that text search still works, retries and compares descriptions across the sample gallery. [Ranking tests](../../tests/unit/semantic.test.ts) cover prompt handling, exact filters, weak matches and deduplication.

[Browser checks](../../tests/e2e/visual.spec.ts) use a tall screenshot containing a bird, an untagged second bird and a control screenshot with incidental text. They also simulate a failed worker, save a manual tag and reopen the app. [Unit checks](../../tests/unit/retrieval.test.ts) cover numeric ranking without detected labels, reference exclusion and disambiguation of OCR mentions. These checks use fictional inputs and do not measure accuracy on personal galleries.
