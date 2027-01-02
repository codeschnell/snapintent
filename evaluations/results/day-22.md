# Day 22 · Release evaluation

**Hold v1.0.0.** The production rules found one of four explicit deadlines. The proposed 90% target requires all four. No wrong or invented dates were returned. A blank date can still cause a user to miss a deadline.

## Frozen regression run

On 2 January 2027, the Windows Edge runner processed all 40 synthetic Day 3 images on loopback using the app from [the Day 21 merge](https://github.com/codeschnell/snapintent/commit/43bc0b6d254eddb9e5f0d78b4634bdb12b07e0ad). The integrity check passed. The scorer opened labels after predictions. [First-run results](day-17.md) remain unchanged.

| Measure | Keyword baseline | Weighted production rules |
| --- | ---: | ---: |
| Categories including uncertainty | 35/40 (87.5%) | 37/40 (92.5%) |
| Acceptable actions or abstentions | 28/40 (70%) | 32/40 (80%) |
| Correct on ambiguous examples | 3/5 (60%) | 5/5 (100%) |
| Explicit deadlines | 1/4 (25%) | 1/4 (25%) |
| Event dates | 3/4 (75%) | 3/4 (75%) |
| Incorrect nonblank deadlines | 0/40 | 0/40 |
| Incorrect nonblank event dates | 0/40 | 0/40 |

All 40 scans completed. Zero transcripts were exact after whitespace normalization. Replaying clean source text produced the same aggregate scores. OCR differences alone do not explain the missed deadlines. The request guard observed zero off-origin HTTP attempts. This small synthetic set cannot estimate performance on a personal gallery.

## What fails CI

The [workflow](../../.github/workflows/verify.yml) evaluates both methods on OCR and clean text. It fails on a damaged dataset, incomplete scan, external HTTP attempt, wrong nonblank date or a decline from any Day 17 count for category, action, deadline, event or correct abstention. The Actions summary contains counts only. Detailed synthetic reruns stay in the ignored working directory.

The separate release target is stricter than the regression check. A passing workflow can still show a release hold. Develop any improvements on independent fixtures, then repeat the frozen evaluation without changing labels or lowering the baseline.

## Preview and cost review

The [public preview](https://snapintent.pages.dev/) passed four signed-out tests in fresh desktop and touch-enabled 390 × 844 mobile browser contexts. Both profiles loaded seven samples, opened Fern Studio, reloaded with cache disabled and found the single matching item. English OCR read two synthetic posters and saved corrections survived reload. No unexpected requests were observed in the OCR checks. Phone emulation does not establish physical phone performance.

The repository is public. The workflow uses a [standard Ubuntu runner](https://docs.github.com/en/billing/concepts/product-billing/github-actions) with read-only contents, no paid runners or project secrets. The checked Windows export had 83 files with a 22,000,000-byte maximum. [Cloudflare Pages Free](https://developers.cloudflare.com/pages/platform/limits/) permits 20,000 files and 25 MiB per file, with 500 builds per month and a 20-minute build timeout. [Static requests are free](https://developers.cloudflare.com/pages/functions/pricing/). No Functions, paid inference, analytics or billing configuration was found in the project. Pinned model downloads occur during asset preparation. Account-wide billing was outside this review.

Before tagging, verify the tested main revision, review the deadline target, and repeat the sample, search and reload checks on a physical phone. Backup and restore remain excluded by product decision.
