# Day 17 · Local classification on 40 frozen screenshots

**Keep weighted rules for suggestions. Review deadlines manually.** Weighting got two more categories and four more actions right. Both methods missed three explicit deadlines. Neither invented a deadline.

## First run

| Metric | Target | First keyword match | Weighted rules |
| --- | ---: | ---: | ---: |
| Correct category including uncertainty | ≥85% | 35/40 (87.5%) | 37/40 (92.5%) |
| Acceptable action or justified abstention | ≥80% | 28/40 (70%) | 32/40 (80%) |
| Explicit deadline, exact date | ≥90% | 1/4 (25%) | 1/4 (25%) |
| Invented or incorrect nonblank deadline | 0 | 0/40 (0%) | 0/40 (0%) |
| Correct event date | Diagnostic | 3/4 (75%) | 3/4 (75%) |
| Invented event date | Diagnostic | 0/40 (0%) | 0/40 (0%) |
| Correctly abstained on ambiguous images | Diagnostic | 3/5 (60%) | 5/5 (100%) |
| Total uncertain predictions | Diagnostic | 6/40 (15%) | 8/40 (20%) |
| Remote uploads observed in the shared import | 0 | 0/40 | 0/40 |

The proposed deadline target requires 4/4 on this small set. A missing date counts as a miss when one was explicit. Blank dates on the remaining 36 do not inflate accuracy.

## Method

The [Day 3 manifest](../dataset/README.md) passed its integrity check. The [runner](../scripts/day-17.spec.ts) used a fresh Edge context and the existing static export at [159d600](https://github.com/codeschnell/snapintent/commit/159d600d929bdc69ea2798a8a87f22a21bbe213a). Only the 40 original PNGs entered the app. All 40 scans completed. The request guard blocked and counted off-origin HTTP traffic. It saw zero attempts during the shared benchmark. This observation is limited to the tested run.

Both methods received identical recognized text. The baseline selects the first category with a whole-word cue in the existing rule order, otherwise Uncertain. Weighted scoring uses the production predictor, including code recognition and tied-score abstention. Both use the same action vocabulary and date parser. Actions are scored by exact membership in each frozen list. Only an approved abstention earns credit for a blank title. The scorer reads labels after both methods predict. A separate preflight checks integrity. No rules were tuned on these images.

[Raw first results](first.json) include each OCR transcript, expected answers, both predictions and a diagnostic replay on source text. Whitespace normalization alone gave 0/40 exact transcripts. OCR added a leading `@` on 39 cards and `@®` on 36. Apart from that prefix and trailing whitespace all 40 matched their source lines. Clean replay changed **zero** predictions for either method. The observed scoring errors therefore persist without the OCR noise.

## Errors by image number

- **Keyword categories** missed development examples 01, 18 and 30. It chose Learning on 16 and Career on 22 despite competing cues. It abstained on 01, 05, 18, 30, 33 and 39.
- **Weighted categories** abstained on Career examples 21 and 27 and Learning example 31. The single weak cues were resume, hiring and practice. It also abstained correctly on 05, 16, 22, 33 and 39.
- **Actions** failed for both on 06, 12, 23, 29 and 35. The generic “Review expense” was outside the approved lists. On 21 and 27 the baseline offered “Review application” and weighted rules abstained. Both missed “Prepare application”. Additional action failures were 01, 16, 18, 22 and 30 for keywords and 31 for weighting.
- **Dates** succeeded on deadline 10 and events 02, 13 and 25. Both missed “Submit resume by” on 21, “Payment due” on 23, “Applications close” on 27 and the “Gates open” event on 19. The shared parser has limited label coverage and only proposes career deadlines.

Use separate development examples for any future improvements. Five synthetic examples per group cannot establish accuracy on real screenshots. The [E3 debugging protocol](../../evidence/experiments/e3-debugging.md) measures a separate question about reasoning effort.

## Reproduce

Run `npm.cmd run build` followed by `npm.cmd run evaluate`. Keep port 3176 free. The runner writes timestamped regression JSON under ignored `private/day-17/`. The first-run file is protected by exclusive creation. Keep the frozen images and labels out of app assets.
