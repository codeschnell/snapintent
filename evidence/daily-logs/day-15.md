# Day 15 · Test business rules

2027-01-01 · Test · Started at `e5a6c6f` on `feature/project-setup`. No new public issue.

The request was to follow Day 15 of the 25-day plan. The spec recommends GPT-6.2 Sol at Medium effort for expanding rule coverage. The active session had no verified picker setting, effort label, model switch, usage or total work time.

## Scope and results

The [unit test report](../../docs/05-test/day-15-business-rules.md) maps 31 new cases to six areas, links the three fixes and records the deliberate failure. The tests use fictional inputs. Backup and restore stay excluded per the owner’s decision. The frozen MVP scope is unchanged.

- The first focused run passed 22 of 25 cases. The fixes tightened WebP header validation, left conflicting OCR dates blank and preserved articles in exact filename queries.
- The expanded [focused suite](../../tests/unit/business-rules.test.ts) passed all 31 cases. Changing the three-day comparison locally caused one expected failure. Reverting that change restored all 31 passes.
- The final unit run passed 153 cases across 11 files, including the existing 122. Synthetic decoder responses isolate the validation logic. Browser checks cover the UI and local persistence.
- `npm.cmd run verify` passed lint, strict TypeScript, unit tests, a fresh static build and 43 Edge tests with tracing off. The browser suite took 3 minutes. The HTML at localhost on port 3000 matched the export. A separate run of 77 cases passed in each of the Kolkata and New York time zones.

The three-day test shows why an exact boundary matters even when earlier dates still work. Day 16 covers the full user journey. No commit, review or CI run recorded during implementation.
