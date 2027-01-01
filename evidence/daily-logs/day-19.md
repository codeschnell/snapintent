# Day 19 · Usability testing preparation

2027-01-01 · Review · Started at `7fdbdcb` on `feature/project-setup`. No new public issue. The owner requested a practical five-person test plan and setup.

The PDF recommends Medium effort. The spec lists GPT-6.1 Terra with default effort. The current coding session did not expose a verified model, effort setting, model switch, usage or overall work time.

## Research status

**Preparation complete. Participant testing deferred by the owner.** The project can proceed to Day 20. The kit remains available for later testing.

**Zero of five sessions recorded.** The three previous interviews described needs. They do not supply Day 19 observations. `node scripts/day-02.mjs --report` showed zero timed attempts. There is no measured human improvement or completion rate yet.

The [guide](../../docs/06-review/day-19-user-testing.md) repeats the North Pier baseline and uses Cedar Lab in SnapIntent with the same 12 fictional posters. It keeps setup outside the 90-second timers and notes fixed order as a limitation. The upload, correction, task and separate payment exercise use different fictional fixtures. The [offline scorecard](../../docs/06-review/day-19-scorecard.html) records assistance separately and excludes incomplete or assisted pairs from the paired median. Copy reports privately. Never commit raw notes.

## Rehearsal

The [launcher](../../scripts/day-19.mjs) starts a static loopback server and disposable browser contexts. `node scripts/day-19.mjs --check` verified poster retrieval, a new Willow Studio upload, category change from Events to Learning, task creation and reopening after reload. A separate covered gallery returned Cobalt Ferry and Pine Lodge. The first scorecard rehearsal timed out on an exact label lookup. Switching the test to the accessible combobox name fixed it. A repeat passed synthetic medians, helped and timed-out cases, invalid timing, discard and mobile width checks. The blank desktop form was inspected separately. No rehearsal is counted as a participant.

## Verification

The application verification command `npm.cmd run verify` passed lint, strict type checking, 153 unit tests, a fresh static build and 58 browser tests with traces off. The browser suite took 2.5 minutes. The facilitator script runs separately.

## Deferred follow-up

- [ ] Observe five consenting participants. Summarize attempts, unaided completions, help, wrong opens, timing pairs and privacy disclosures.
- [ ] Identify the most common obstacle by number of affected people and record exceptions. Address any serious privacy or data-loss finding first.
- [ ] Make a focused correction, retest with a willing participant and record one anonymous before-and-after example.

No product changes, commit, review or CI run recorded during preparation.
