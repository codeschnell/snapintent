# Day 02 · 2026-12-27 · Understand · Screenshot retrieval

**In progress.** Three of five interviews are summarized in [interim findings](../../docs/01-understand/day-02-findings.md). The [interview guide](../../docs/01-understand/day-02-interviews.md) includes a separate timed exercise.

## Session

- Starting revision a4f8bc8 on feature/project-setup. Existing AGENTS.md changes left alone. No issue or PR linked.
- Request to begin Day 2 with a suitable model. [Model record](../model-usage.md). No comparison, elapsed time or usage data available.
- Used local file inspection, Node.js and Git to prepare a fictional album, blank notes, a timing sheet and a [scoring script](../../scripts/day-02.mjs). No change to the app. The proposed 90-second limit and 12-image album are study design choices.
- Verified the target image visually. Five synthetic checks passed with `node scripts/day-02.mjs --test`. The initial `--report` returned zero attempts and no rate or median. Synthetic checks do not count as participants.

## Interview update · 2026-12-28

The interviewer supplied three sets of responses and requested privacy masking, code and amount search, and manual photo tags. Codex grouped shared problems and exceptions, revised the [problem statement](../../docs/01-understand/problem-statement.md) and tested the prototype with synthetic data. The timing sheet is still blank. No performance comparison with a regular gallery is possible yet.

| Measure | Observed result |
| --- | --- |
| Interviews reported | 3 of 5 planned |
| Timed attempts recorded | 0 of 5 planned |
| Successful retrievals and completion rate | Pending |
| Median successful retrieval time | Pending |
| Reported retrieval strategy and blockers | 3/3 manual lookup and difficulty finding older images. No directly observed trials yet. |
| Reasons for saving and forgotten actions | Code reference, visual inspiration and proof of payment. 3/3 recalled a missed follow-up or filing step. |
| Privacy boundaries | 2/3 identified sensitive content. One named no specific concern. |
| Exceptions | One person still retrieved an image at the last moment. Text search alone cannot identify the elements of a photo. |
| Follow-up invitations and acceptances | Pending |

## Prototype checks · synthetic data only

Before the changes, a natural-language HashMap question missed both matching code examples. A nearby-amount question missed the two example payments. Review of the gallery and chat showed that thumbnails and summaries were visible before opening results.

The prototype now groups imported snippets by language, supports manual photo tags, matches nearby outgoing payments and covers sensitive previews. The ±10% window is an implementation choice to validate with participants. The cover does not prevent someone with device access from opening a result.

- `npm test` passed 77 unit cases, including [retrieval rules](../../tests/unit/retrieval.test.ts). The two relevant code examples and both nearby payments matched.
- `npm run lint`, `npm run typecheck` and `npm run build` passed. No new package or paid service was added.
- `npm run test:e2e` passed all 10 Edge journeys, including [masking, tag persistence, language filtering and batch privacy](../../tests/e2e/retrieval.spec.ts).
- `node scripts/day-02.mjs --test` passed five scoring checks. The blank timing sheet produced zero attempts and no median or rate.

Next, collect two more interviews and the timed baseline, then compare two galleries using the Day 3 cases in the findings. Keep the checklist open.

## Follow-up · Search image contents

The user reported that an uploaded bird picture was missed and requested general image recognition. The sample photos already had tags. To check that the new search can work without them, [the browser test](../../tests/e2e/semantic.spec.ts) disables fixed object detection and imports three untagged drawings with neutral filenames. Both Gallery and Ask SnapIntent retrieved images by description. Masked results stayed covered and the test saw only local GET requests.

I compared two sizes of TinyCLIP on a small set of generated images. The larger model distinguished the red heart from a flower more reliably on these examples. I chose the quantized 40M vision model for [local description search](../../docs/04-build/visual-search.md). The first descriptive search loads about 101 MB including the runtime. The app reuses saved image features. Search quality and first-use processing time on a large personal gallery are unmeasured.

The clean asset preparation check downloaded the model and tokenizer into an empty folder and verified all file digests. A separate browser test blocked a model file and confirmed that text search remained usable and retry restored visual search. The mobile deletion test initially timed out during indexing. It now checks removal immediately and waits for the six remaining images to be compared before checking for an empty result.

Final checks passed on the static export with 90 unit cases and 15 Edge journeys. Lint, strict type checking and the production build passed. These synthetic checks do not count toward the interview or timed retrieval targets.

## Follow-up · Optional tasks

Imports and OCR now save screenshot details without creating a task draft. **Add task** opens a separate form. Existing confirmed tasks remain available under **Manage task**, and removing a task keeps its screenshot. Older automatic suggestions are excluded from task lists and title search.

The [mobile browser check](../../tests/e2e/library.spec.ts) verified cancellation, screenshot edits, explicit creation, reload and removal while preserving the image and tags. The [unit checks](../../tests/unit/rules.test.ts) cover imports without task fields and older suggestions. Lint, type checking, the production build, 92 unit tests and 16 Edge journeys passed. The app also served the separate task form at localhost on port 3000.

## Follow-up · Image summaries

The previous summary could show noisy OCR or repeat photo tags. The new [caption worker](../../public/caption-worker.mjs) uses a local Florence-2 model when a photo is opened. Descriptions remain approximate. The first test miscounted birds on a branch, so the decoder now avoids leading number words. It still sometimes misidentifies shapes or actions. The worker skips flat images. The [summary rules](../../src/lib/summary.ts) use text for amounts, deadlines and recognizable code.

An [isolated Edge check](../../tests/e2e/summary.spec.ts) opened an untagged image, observed a bird flying in the sky, reloaded its caption, saved a manual correction and restored the automatic text. The test observed no external requests. Two other browser journeys timed out during the first full run. Automatic caption loading now waits briefly to avoid starting during quick edits.

Lint, type checking, the production build and 95 unit tests passed. The full rerun with trace recording disabled passed all 17 browser journeys. The exported HTML matched the response at localhost and the caption worker returned HTTP 200.
