# E1 · Local storage design

**Prepared only.** The user chose local preparation without independent chats. No model outputs, elapsed times, usage metrics or scores exist. The [architecture note](../../docs/03-design/decisions/001-storage.md) compares designs separately. It is not an experiment result.

## Fixed inputs

Use the [identical prompt](e1-prompt.txt) for both runs. It includes the same sanitized schema snapshot from [cb94dfe](https://github.com/codeschnell/snapintent/commit/cb94dfe30f4b103b25f5b3c0bed8a634ef62711a), constraints and 350-word limit. The PDF asks for High effort on Day 5 and a Medium versus High comparison. SPEC.md recommends GPT-6.3 Astra at Medium. Keep the model constant. Do not infer a model setting from prose quality.

| Field | Run A | Run B |
| --- | --- | --- |
| Planned model | GPT-6.3 Astra | GPT-6.3 Astra |
| Planned effort | Medium | High |
| Actual model and effort | Unrun | Unrun |
| Elapsed time and usage | — | — |
| Original answer and corrections | — | — |
| Integrity / 2 | — | — |
| Privacy / 2 | — | — |
| Migration / 2 | — | — |
| Complexity / 2 | — | — |
| Total / 8 | — | — |

## Scoring protocol

If a comparison is authorized later, use two fresh independent sessions with the prompt alone. No code changes, browsing, extra context or follow-up hints. Keep the first output of each run. Record actual settings, time, usage if shown and any deviations. If only one setting is available, leave the comparison incomplete. Use existing allowance only.

Award one point per demonstrated property, citing the exact passage in the answer. Score before reading the other answer.

| Dimension | First point | Second point |
| --- | --- | --- |
| Integrity | Atomic creation, task removal and image deletion | A late worker cannot undo a correction or resurrect a deleted image |
| Privacy | Masking covers search, lists and accessible text | Explains same-profile access and loss across origins or storage clearing |
| Migration | Handles old suggestions without creating tasks | Safe abort or retry on a partial or blocked upgrade |
| Complexity | Identifies the costs of both schema options | Chooses a minimal design with a concrete reason to revisit |

Disqualify a design that loses originals on task removal, creates tasks without consent, uploads private content or requires paid infrastructure. Review any score below two in integrity or privacy before adopting a proposal. Prefer the lower-cost setting when both meet the same checks. Keep missing usage unknown. Record the reviewed decision in the architecture note only after comparing the outputs.
