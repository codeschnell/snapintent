# Local GitHub issue drafts

These drafts stay in the repository working copy. No issues have been published. Each heading identifies one issue. P0 covers release requirements. P1 preserves existing enhancements when time permits. Estimates cover remaining work, including verification, on the current prototype.

| Order | Priority | Outcome | Estimate | Milestone |
| --- | --- | --- | ---: | --- |
| [S1](#s1) | P0 | Keep approved uploads local | 4 h | M1 |
| [S2](#s2) | P0 | Recover from OCR and storage errors | 5 h | M1 |
| [S3](#s3) | P0 | Find an outgoing payment from a remembered amount | 4 h | M2 |
| [S4](#s4) | P0 | Protect covered results across every view | 4 h | M2 |
| [S5](#s5) | P0 | Keep actions optional and dates accurate | 5 h | M2 |
| [S6](#s6) | P0 | Measure classifier and privacy release criteria | 5 h | M3 |
| [S7](#s7) | P0 | Check whether covered search works for people | 4 h | M3 |
| [S8](#s8) | P0 | Verify a free static release and local fallback | 5 h | M4 |
| [S9](#s9) | P1 | Preserve code and image discovery when resources are limited | 3 h | M2 |

P0 totals 36 hours. P1 adds 3 hours. See the [milestones](milestones.md) for capacity and release decisions. Each evidence path below is a planned output. The linked starting point is already available.

## S1

### Keep approved uploads local

- **User outcome** — I can review selected files and save only the ones I approve.
- **Estimate** — 4 hours
- **Dependencies** — None. Use fictional images.
- **Risk** — An invalid image could block the batch or an import could expose a receipt.
- [ ] **Acceptance test** — Mix a valid, corrupt and oversized file. Confirm only the valid file survives refresh. Repeat with Cancel and verify zero saves. Test whole-batch masking before any preview.
- **Evidence** — Save results in `docs/05-test/import.md`. Start with [tests/e2e/library.spec.ts](../../tests/e2e/library.spec.ts).

## S2

### Recover from OCR and storage errors

- **User outcome** — I can correct a scan without losing my original or previous edits.
- **Estimate** — 5 hours
- **Dependencies** — S1
- **Risk** — A failed write or late scan could overwrite a correction.
- [ ] **Acceptance test** — Block the OCR worker. Open the retained original, correct the merchant manually and verify search after reload. Simulate a write failure and verify the prior record survives. Delete and check every view.
- **Evidence** — Save results in `docs/05-test/recovery.md`. Start with [tests/e2e/chat.spec.ts](../../tests/e2e/chat.spec.ts).

## S3

### Find an outgoing payment from a remembered amount

- **User outcome** — I can find what I paid even if I remember only a rough amount.
- **Estimate** — 4 hours
- **Dependencies** — S2
- **Risk** — Advertisements, credits and account balances may produce false matches.
- [ ] **Acceptance test** — Run the five-record ₹40,000 challenge in Gallery and chat. Require two correct results and no distractors. Test both range endpoints, an exact amount, a refund and a zero-result query.
- **Evidence** — Save results in `docs/05-test/payment-search.md`. Start with [tests/e2e/payment-challenge.spec.ts](../../tests/e2e/payment-challenge.spec.ts).

## S4

### Protect covered results across every view

- **User outcome** — I can search without showing private text or thumbnails to a bystander.
- **Estimate** — 4 hours
- **Dependencies** — S1, S3
- **Risk** — An accessible name, caption or refreshed card could reveal a merchant.
- [ ] **Acceptance test** — Inspect both visible and accessible names before opening, after closing and after reload. Require zero identifying fields in Gallery, chat, Tasks and Forgotten Gems. Confirm explicit reveal affects only the chosen item.
- **Evidence** — Save results in `docs/06-review/preview-privacy.md`. Start with [tests/e2e/retrieval.spec.ts](../../tests/e2e/retrieval.spec.ts).

## S5

### Keep actions optional and dates accurate

- **User outcome** — I can save a follow-up when I choose and keep the screenshot if I remove the task.
- **Estimate** — 5 hours
- **Dependencies** — S2
- **Risk** — Event dates could be treated as deadlines or a cancelled draft could persist.
- [ ] **Acceptance test** — Save a screenshot, cancel a draft and confirm zero tasks. Create one with an explicit date. Use a fixed clock to check due today, three days, seven days pending and fourteen days unopened. Complete, dismiss and remove separately. Preserve the image and reject ambiguous dates.
- **Evidence** — Save results in `docs/05-test/optional-tasks.md`. Start with [tests/e2e/library.spec.ts](../../tests/e2e/library.spec.ts).

## S6

### Measure classifier and privacy release criteria

- **User outcome** — I can review suggestions without the app inventing deadlines or sending screenshots away.
- **Estimate** — 5 hours
- **Dependencies** — S3, S4, S5
- **Risk** — Tuning on held-out images would invalidate the first measurement.
- [ ] **Acceptance test** — On Day 17 verify the locked manifest, then run both approaches with identical OCR. Require at least 34/40 categories, 32/40 acceptable actions or abstentions, all four explicit deadlines, zero invented deadlines and zero remote uploads. Retain failures and first-run counts.
- **Evidence** — Save results in `evaluations/results/day-17.md`. Start with [evaluations/dataset/README.md](../../evaluations/dataset/README.md).

## S7

### Check whether covered search works for people

- **User outcome** — I can find the right item without opening every covered result.
- **Estimate** — 4 hours
- **Dependencies** — S4, S5 and consenting volunteers
- **Risk** — Identical covers may force extra opens. Prior exposure may bias times.
- [ ] **Acceptance test** — Record five payment attempts separately from the North Pier baseline. Track assistance, wrong opens, completion, time and premature disclosures. Aim for at least four unassisted successes and zero exposures. Report missing observations explicitly.
- **Evidence** — Save results in `docs/06-review/usability.md`. Start with [docs/01-understand/day-03-comparison.md](../../docs/01-understand/day-03-comparison.md).

## S8

### Verify a free static release and local fallback

- **User outcome** — I can try the sample workflow without an account, payment or external image processing.
- **Estimate** — 5 hours
- **Dependencies** — S6, S7
- **Risk** — A large model or an exhausted build allowance could block the preview.
- [ ] **Acceptance test** — Verify the exported files and free allowance. Test in a fresh profile at 375 px and with keyboard only. Reach samples in 30 seconds. Block model loading and check basic text search. If hosting fails, serve the same export on loopback and verify it opens.
- **Evidence** — Save results in `docs/07-deploy/release-check.md`. Start with [docs/02-plan/zero-cost.md](../../docs/02-plan/zero-cost.md).

## S9

### Preserve code and image discovery when resources are limited

- **User outcome** — I can find code and photos while retaining access to ordinary text search.
- **Estimate** — 3 hours
- **Dependencies** — S2
- **Risk** — Large local models may load slowly or miss a scene.
- [ ] **Acceptance test** — Find a Java HashMap declaration separately from a tutorial. Search an untagged drawing by description. Block the vision worker, check text search and retry. Correct a caption and reload.
- **Evidence** — Save results in `docs/05-test/discovery.md`. Start with [tests/e2e/semantic.spec.ts](../../tests/e2e/semantic.spec.ts).
