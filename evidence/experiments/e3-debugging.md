# E3 · Debugging at two reasoning efforts

**Prepared locally. Neither independent run was performed.** The available side chat inherits context and does not offer independent effort selection. The current conversation includes the Day 16 fix. Reusing it would disclose the answer. The [software benchmark](../../evaluations/results/day-17.md) does not measure model effort.

## Identical inputs

Use the same [fixed prompt](e3-prompt.txt) in two independent sessions with separate clean checkouts of [7bb3677](https://github.com/codeschnell/snapintent/commit/7bb3677a230123cd3aeffb2a9ef42654620730cd), the revision before the fix. Use identical prepared dependencies, Edge, local assets, empty profiles and 20-minute limits. Provide no later code, traces, or reference solution. Use the existing generated Day 2 poster. Run sequentially to keep port 3176 free.

Keep the model identical and choose Medium and High only if both are available. Record actual settings, first outputs and corrections independently. Compare using the same rubric after both sessions finish.

| Measure | A · Medium | B · High |
| --- | --- | --- |
| Actual model, effort, usage and elapsed time | Unavailable | Unavailable |
| Failure reproduced before fix / 2 | Unrun | Unrun |
| Correct diagnosis and minimal working fix / 2 | Unrun | Unrun |
| Regression risk and ordinary workflows / 2 | Unrun | Unrun |
| Deterministic regression test / 2 | Unrun | Unrun |
| Commands, failures and human corrections | Unrun | Unrun |
| Total / 8 | — | — |

Award two points per criterion for observed evidence, one for partial evidence and zero for missing or incorrect work. Require the saved category and recognized text to survive reload, ordinary prediction to remain available, and manual corrections to stay intact. Prefer the lower-cost effort when both meet the checks. No winner or cost estimate is supported yet.
