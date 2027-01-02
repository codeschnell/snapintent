# Day 3 · Fixed classification set

[View the 40 images together](review.png) · [Expected answers](labels.json) · [Individual PNGs](images/)

The sheet follows the table below, left to right. Each number identifies an IMG_NN.png file. Names are deliberately mixed. Each group uses each of five palettes once. All names, prices and messages are fictional.

| Group | Image numbers | Label review |
| --- | --- | --- |
| Career | 10, 27, 04, 21, 38 | Application deadlines on 10, 27 and 21. The numeric date on 04 is ambiguous and 38 lacks a year. |
| Shopping | 15, 32, 09, 26, 03 | Prices and discounts do not prove payment. A sale start is not a deadline. |
| Learning | 20, 37, 14, 31, 08 | The Java tutorial discusses a concept without a code listing. |
| Events | 25, 02, 19, 36, 13 | Four event dates, no task deadlines. The date on 36 is ambiguous. |
| Development | 30, 07, 24, 01, 18 | Source code, a dependency command, debugging output and a query. |
| Expenses | 35, 12, 29, 06, 23 | Only 23 has a deadline. The transaction date on 06 records a past payment. An invoice alone is not proof of payment. |
| Personal | 40, 17, 34, 11, 28 | Personal plans or notes. No explicit deadlines. |
| Uncertain | 05, 22, 39, 16, 33 | Insufficient or conflicting clues. Abstain and ask for clarification. |

## Verification and scoring

I inspected each rendered tile against the category, action choices and dates before locking the manifest. This is an assistant review. No independent human sign-off or classifier result is claimed. A null date means leave the corresponding field blank. Actions represent acceptable suggestions only if someone opts in to a task.

Run `node evaluations/scripts/day-03.mjs` from the repository root to verify the PNGs and answer key. The check covers dimensions, file count, distinct content, exact labels and dates, per-image digests and the fixed manifest digest. Use the checked-in PNGs for evaluation. Regenerating templates with different fonts can change the pixels. The preparation option refuses to overwrite existing PNGs.

On Day 17, supply only the PNGs to OCR. Use identical extracted text for both approaches. Keep the labels and source lines outside the application and compare only after predictions. Preserve the first run, identify OCR and rule mistakes separately, and label later runs as regressions. Do not tune rules using these cases.

Targets from [the spec](../../SPEC.md) are 34/40 correct categories, 32/40 acceptable suggestions or justified abstentions, 4/4 explicit deadlines to reach 90%, zero invented deadlines and zero remote uploads. Check the four event dates separately. Clean synthetic cards cannot establish performance on real phone captures.
