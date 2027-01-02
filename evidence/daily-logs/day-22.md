# 2027-01-02 · Day 22 · Release quality

Started at `8adb25a`. At the user's request, retargeted [PR #1](https://github.com/codeschnell/snapintent/pull/1) to main. Kept the 15 extra sample images out of the release tree and verified the local copies. Their prior GitHub history remains public. Both CI checks and Cloudflare passed at `20d49f2`. The merge `43bc0b6` had the same tree. Day 22 uses `feature/day-22-quality` from that merge. No separate issue was created.

The PDF recommends High effort and SPEC recommends GPT-6.3 Astra at Medium. Actual picker, effort, usage and elapsed development time were unavailable. No switch was verified.

The user authorized publishing the quality checks, merging on passing checks and tagging only when release criteria are met. Kept backup and restore out of scope. Added an aggregate CI report, regression checks, focused tests and desktop and emulated phone profiles. See the [results and cost review](../../evaluations/results/day-22.md).

- [x] A disposable checkout of `20d49f2` passed npm clean install, the filtered build and both original preview tests.
- [x] Local lint, strict typing, 157 unit tests, the Pages build and four local smoke tests passed.
- [x] The 40-image evaluation matched Day 17. No wrong dates were invented. All four signed-out tests passed against the public Pages address.
- [ ] Resolve the deadline shortfall using separate development examples. Repeat evaluation and verify on a physical phone.
- [ ] Tag v1.0.0 only from a reviewed and tested main revision meeting the release criteria.

The [workflow history](https://github.com/codeschnell/snapintent/actions/workflows/verify.yml) records each push and PR. A passing regression run can still leave the release on hold.

## Regional deadline follow-up

Started at `ca16bab` on `feature/regional-deadlines`. The user requested regional date handling, explicit confirmation for missing years and a ₹0 budget. Browser language and regional formatting order the choices locally. No geolocation, remote service or new dependency is required. Event dates remain separate from task deadlines.

The revised parser accepts explicit application, submission, registration and payment labels even when classification is uncertain. Independent synthetic tests cover invalid dates, negation, conflicting alternatives, numeric formats and yearless dates. No frozen inputs or labels changed.

An initial browser test exposed a mismatch between the host date format and an emulated US browser. Passing the browser language explicitly fixed it. The test now checks both orders and the user's ability to pick the second option. Keyboard and persistence tests cover the year prompt, invalid leap days and skipping the date for a covered invoice.

The first local regression run improved production deadline recall from 1/4 to 4/4. Event dates improved from 3/4 to 4/4. Neither method invented a date. These are regression results on four positive examples per date type. They do not establish accuracy on personal screenshots. The evaluation now fails if production deadline accuracy drops below the proposed 90% target.

Final local verification passed lint, strict typing, 183 unit tests, a fresh static build, 63 browser tests and the filtered export check. The repeat benchmark confirmed 4/4 production deadlines, 3/4 keyword deadlines, 4/4 event dates for both methods and zero off-origin HTTP attempts. Production category and action counts stayed at 37/40 and 32/40. A physical phone check remains open.
