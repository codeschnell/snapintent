# Day 14 · Launch Forgotten Gems

2026-12-31 to 2027-01-01 · Build · Started at `3594dc8` on `feature/project-setup`. No new public issue.

The request was to implement Day 14 of the 25-day plan. The [MVP feature list and walkthrough](../../docs/04-build/day-14-mvp.md) freeze the search-first scope for testing. Tasks stay optional. The owner's earlier decision to omit backup and restore still applies.

The spec recommends GPT-6.2 Sol at Medium effort for fixed-date rules. The current session exposed no verifiable picker setting or switch. Model usage and total working time were unavailable.

## Dashboard behavior

The [rules](../../src/lib/rules.ts) select one reason in priority order. The [dashboard](../../src/app/page.tsx) orders visible deadlines by date and groups hidden previews separately so a heading cannot reveal a private deadline. The gallery count includes covered items. Opening an image restarts the fourteen-day interval, independently of pending task age. The page checks local time each minute, when switching views and on visibility changes.

[View the fictional dashboard](../screenshots/day-14-gems.png). Reminder dates were deliberately entered by the test. They can differ from dates printed in the original images.

## Verification

The final `npm.cmd run verify` passed lint, strict TypeScript, 122 unit tests, the static build and all 43 browser tests with traces off. The browser suite took 3 minutes. Localhost returned HTTP 200 and matched the fresh export. The refreshed capture was inspected for private preview details.

- [Rule tests](../../tests/unit/gems.test.ts) cover overlapping matches, leap day, invalid dates, last view, task age and closed statuses. [Boundary cases](../../tests/unit/rules.test.ts) include today, days three and four, six and seven, thirteen and fourteen.
- The [browser checks](../../tests/e2e/gems.spec.ts) use a disposable Edge profile with the New York calendar across the March 2027 clock change. Four items qualified before midnight and six after it. A recently opened image stayed out. Opening the older image, completing one task and dismissing another left three after reload. The narrow layout fit 375 px and keyboard focus moved to the next available card.
- The second check used the fictional North Pier internship poster. Local OCR read 18 February 2027. A search for `North Per` found it through chat. The corrected text and confirmed deadline survived reload. Completing the task cleared Forgotten Gems and left the original in Gallery. No off-origin HTTP requests were observed during that scenario.
- The first full run passed 41 browser tests and failed two new ones. One sent Escape before the review dialog appeared. The other dynamically imported the fixture generator in an incompatible module context. Waiting for the dialog and using the existing static import pattern fixed both. The focused rerun passed both tests. Reviewing the capture prompted a final change to show the saved task on pending cards so a date in an automatic summary does not compete with the reminder.

For a focused repeat after building, run `npm.cmd run test:e2e -- gems.spec.ts --trace off`. Setting `GEMS_CAPTURE=1` for that run also writes the synthetic dashboard capture. Inspect before publishing.

The walkthrough is automated. Participant usability and release readiness remain unverified. No commit, review or CI result was recorded during implementation. Day 15 moves to business-rule testing.
