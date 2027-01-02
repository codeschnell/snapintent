# E2 · Category and date rules

**Prepared locally, independent runs pending.** This session could not start two independent sessions with selectable effort. No model comparison or winner is claimed. The [Day 11 rule checks](../daily-logs/day-11.md) measure changes in software only.

## Fixed setup

Use two independent clean checkouts at [efc2ed7](https://github.com/codeschnell/snapintent/commit/efc2ed790bdab6b87461426dd53c8bab5fe63d75) with dependencies installed from the same lockfile. Copy the same [development fixtures](../../tests/fixtures/day-11.json) into each checkout at that relative path. Supply only the [fixed prompt](e2-prompt.txt) and these fixtures alongside the original checkout. Do not share this session's solution or either run's output with the other run.

Use the same model in both sessions. Record the displayed model and effort, elapsed time, any usage figures, untouched output and all subsequent corrections. Report unavailable fields explicitly. Re-run the same checks on both submissions and keep initial failures.

| Measure | A · Medium | B · High |
| --- | --- | --- |
| Planned model | GPT-6.3 Astra | GPT-6.3 Astra |
| Actual model, effort, time and usage | Unrun | Unrun |
| Output and corrections | — | — |
| False deadlines and date extraction / 2 | — | — |
| Handling uncertainty / 2 | — | — |
| Readability / 2 | — | — |
| Test coverage and results / 2 | — | — |
| Total / 8 | — | — |

Score each dimension from 0 to 2. Award full credit for matching both date fields on all cases, preserving all uncertain outcomes without suppressing clear cases, explaining maintainable general rules, and passing the full unit suite with new edge cases, respectively. Award one point for partial performance and zero for absent or incorrect handling. Any invented deadline disqualifies a proposal. Prefer the less costly setting if both meet the same checks. No decision is possible until both runs exist.
