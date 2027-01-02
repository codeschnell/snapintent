# Sample verification

The sample covers a slice of the [25-day specification](../../SPEC.md). No project day is certified complete by this run.

## Observed locally

Windows, Node 24.24.0, npm 8.4.0, Edge via Playwright. Clean npm ci and static build passed. The exported root returned HTTP 200 at 127.0.0.1:3000. Lint and strict type checks passed.

- [34 unit cases](../../tests/unit/rules.test.ts) passed for category cues, uncertainty, explicit dates, local-day boundaries, suppression, priority and fuzzy search.
- [Six browser journeys](../../tests/e2e/library.spec.ts) passed against the export. They cover OCR of a synthetic poster after clearing its text, confirmation, two-day reminder, reload, typo retrieval and completion. Other checks cover 375px gallery width, correction, dismissal, deletion, restore, PNG with invalid bytes alongside a real PNG, rejection of an unsupported version, restoring an image and pending task in a new profile and inert HTML-like text.
- The first journey observed no external HTTP(S) requests in its page listener. This is limited evidence. Inspect worker traffic and payloads across all journeys before making a release privacy claim.

## Remaining requirements

| Spec area  | Scope and gaps                                                                                                                                                                                                                                                                                                                                                           |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Days 1–5   | Initial vision and workflow only. Confirm workshop dates, interview users, compare alternatives, measure baseline, freeze evaluation fixtures, prepare PRD, backlog, design and E1.                                                                                                                                                                                      |
| Days 6–10  | Static app, manual scan and local storage exist. Check keyboard focus, JPEG/WebP and oversized batches, cancellation, quota failures, OCR failure recovery, corrupt files and scan timings.                                                                                                                                                                              |
| Days 11–14 | Simple English rules use a limited date grammar. Check ambiguous and conflicting dates manually. One task is embedded per screenshot. The gallery doubles as the dashboard. Overdue items have a label within Gems. Backup merge replaces matching IDs after confirmation and has a 64 MiB limit. Further test malformed data and interrupted writes. E2 is outstanding. |
| Days 15–19 | Expand browser and integration coverage, demonstrate mutation detection, audit privacy and security, run E3, compare classifiers on 40 independently labeled images and conduct five usability sessions. Accuracy and retrieval speed remain unknown.                                                                                                                    |
| Days 20–25 | No hosted preview, CI, release tag, final evidence pack, demo recording or submission. Verify official rules and deadlines separately.                                                                                                                                                                                                                                   |

Use synthetic data while testing. Preserve a separate copy of anything important. Browser storage can be lost.
