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
