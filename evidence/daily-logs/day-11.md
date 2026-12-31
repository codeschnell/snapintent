# Day 11 · Optional category and task suggestions · December 31, 2026

Started at [efc2ed7](https://github.com/codeschnell/snapintent/commit/efc2ed790bdab6b87461426dd53c8bab5fe63d75) on `feature/project-setup`. The request was to follow Day 11 of the 25-day plan using the best available model. The PDF specifies High effort and [SPEC.md](../../SPEC.md) recommends GPT-6.3 Astra at Medium. Actual picker labels, usage and elapsed session time were unavailable.

## Before and after

A fictional poster contains these three lines.

```text
Internship
Workshop on 3 Mar 2028
Apply by 1 Mar 2028
```

Previously both date fields were blank because the parser discarded all dates when it saw two labels. Now the Career score is 5 for “internship” and “apply by”. Events scores 3 for “workshop on”. **Add task** offers “Apply for internship” with a March 1 deadline. March 3 is shown separately as the workshop date. The user can change the draft, start blank or cancel.

For “Internship Apply by 2 May 2027 or 4 May 2027”, the earlier rules selected May 2. The revised editor leaves the deadline empty and asks the user to check the original.

## Development checks

The final `npm.cmd run verify` passed lint, strict type checking, 108 unit tests, the static production build and all 36 browser tests. The localhost preview returned HTTP 200 and matched the exported HTML.

The [20 synthetic text examples](../../tests/fixtures/day-11.json) were written before changing the classifier. Each row gives the input, category, expected deadline and expected event date. The [unit checks](../../tests/unit/suggestions.test.ts) ran against the original and revised rules. These are development results for text inputs. The frozen Day 17 image set was not scored.

| Measure | Original | Revised |
| --- | ---: | ---: |
| Correct category | 18/20 | 20/20 |
| Correct explicit application deadlines | 1/4 | 4/4 |
| Correct explicit event dates | 2/4 | 4/4 |
| Invented deadlines when a blank was expected | 1/16 | 0/16 |
| All three fields correct | 13/20 | 20/20 |

The first run reported eight mismatches across seven rows. Deadline misses occurred on 2, 3 and 4, event misses on 4 and 7, classification errors on 6 and 13, and the extra deadline on 11. To reproduce the original run, copy only the JSON and the first unit test into the starting revision.

The [rules](../../src/lib/rules.ts) score distinct phrases and code at 3 points, standard keywords at 2 and weak cues at 1. A tie or top score under 2 returns Uncertain. Dates require an explicit supported label and a valid named English month, day and year. The rules can miss unusual phrasing, OCR errors and mixed-language dates. They do not execute OCR text.

The [browser checks](../../tests/e2e/suggestions.spec.ts) cover explanations, rejecting and editing suggestions, restoring confirmed values after reload, declining a task, and inert pasted markup. An explicit category choice persists with the image. Existing task edits take priority over new suggestions. The task workflow remains secondary to gallery search.

## Experiment 2

The [fixed prompt and scoring sheet](../experiments/e2-classification.md) are prepared. Two independent sessions with selectable efforts were unavailable. No model comparison ran and no model winner was inferred from the software results. No additional model sessions or paid services were used.

Day 12 covers retrieval by words, typo tolerance and filters.
