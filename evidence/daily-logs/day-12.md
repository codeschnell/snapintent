# Day 12 · Find a screenshot from remembered words

2026-12-31 · Build · Started at `c64a81f` on `feature/project-setup`. No new public issue. The request was to implement Day 12 of the 25-day plan. Success means finding a poster despite a typo, filtering the results, recovering from no matches and seeing corrections and deletions take effect.

The spec recommends GPT-6.2 Sol at Medium effort for this bounded search change. The active coding session had no verified picker setting, model switch, usage figures or total working time.

## Walkthrough

1. Load the sample gallery. Choose **Image text** and **Career**. Type `fErN sTdiO` to find the Fern Studio design internship.
2. Press Enter to open Ask SnapIntent with the same filters. Close chat, choose **Clear search**, then choose **Intent** and type `Compare prices`. Daybreak Audio appears without creating a task.
3. Select **Career** to see the empty state. Clear the search to return to the collection.

Gallery and chat reuse one local Fuse.js index per library snapshot. It includes OCR across line breaks, category, intent, filename, tags, visual labels and summary. Confirmed task titles take precedence over suggestions. All fields keeps visual search available. Selecting a field limits matching to that field.

## Repeat of the [Day 2 exercise](../../docs/01-understand/day-02-interviews.md)

The shared generator reproduced all 12 fictional PNGs byte for byte. Playwright imported them into a disposable Edge profile and waited for local OCR. Each attempt began at the top of the reloaded gallery with a blank query. The timer covered selecting Image text, filling the query, opening the design internship among the matches and verifying the file and deadline. It excluded import, OCR and page load.

| Query | Matches | Opened | Verified deadline | Automated elapsed time |
| --- | ---: | --- | --- | ---: |
| North Per | 3 | IMG_07.png | 18 Feb 2027 | 129 ms |
| Cedr Lab | 3 | IMG_12.png | 28 Feb 2027 | 127 ms |

Both attempts finished within 90 seconds with no wrong opens. These are single automated runs. `node scripts/day-02.mjs --report` returned zero recorded attempts, so there is no participant baseline for measuring improvement.

## Verification and lessons

- `node scripts/day-02.mjs --test` passed all five checks.
- `npm.cmd run verify` passed lint, strict type checking, 112 unit tests, the static build and all 38 browser tests with tracing disabled. The HTML returned by localhost on port 3000 matched the fresh export.
- [Unit checks](../../tests/unit/search.test.ts) caught a line break after return that dropped the suggested title. Keeping the expression with return restored intent matches.
- The [375 px browser check](../../tests/e2e/search.spec.ts) initially found another PNG after deletion because the shared extension contributed to fuzzy matching. Full filenames now match exactly ignoring case. Partial names remain fuzzy. The rerun passed for edited OCR, deletion in chat, reload and empty results.
- To repeat just the browser exercise after building, run `npm.cmd run test:e2e -- search.spec.ts --trace off`.

No commit, review or CI result recorded for this session. A future participant run can measure time spent reading and choosing between similar posters.
