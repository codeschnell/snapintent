# Day 03 · 2026-12-29 · Understand

**Status** Research and fixture preparation complete. Human baseline timing remains open.

Starting point [e7b219e](https://github.com/codeschnell/snapintent/commit/e7b219e) on feature/project-setup. No issue, pull request or CI run was created for this step.

The user requested Day 3 of the 25-day plan. The PDF recommends Medium effort. SPEC.md recommends GPT-6.1 Terra at default effort. The actual picker setting, usage and elapsed time are unavailable. The active coding session handled document review, research and test preparation.

## Work and decisions

- Read the original Day 3 and page 7 instructions and the three anonymized interview summaries. Reviewed official Google and Apple guides for [the comparison and test protocol](../../docs/01-understand/day-03-comparison.md). No hands-on comparison or app version is claimed.
- Selected private retrieval by approximate payment amount as a testable use case. This is a provisional product decision based on limited interviews.
- Generated 40 fictional 960 × 540 PNGs with Sharp. Inspected the [review sheet](../../evaluations/dataset/review.png) against the [answer key](../../evaluations/dataset/labels.json) before recording a fixed integrity check. No classifier was run on these images.
- The set covers seven categories and uncertainty. Four explicit deadlines make one miss a drop to 75%. This is a small benchmark.

## Checks

- `node evaluations/scripts/day-03.mjs` verified 40 distinct files, five per group, four deadlines and four event dates.
- `node scripts/day-02.mjs --test` passed five synthetic checks. `node scripts/day-02.mjs --report` found zero observations, so no median or completion rate can be reported.
- `npm test` passed 95 existing unit tests. These results do not measure performance on the held-out set.

Next, collect the outstanding interviews and standardized timings, and record device versions during the comparison. Keep the test images separate from development. Suggested commit message is `docs: compare gallery workflows and prepare Day 3 evaluation fixtures`.
