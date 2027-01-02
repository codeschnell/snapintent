# Milestones and capacity

After Day 4, the plan provides 21 days at 3.5 hours each, or 73.5 hours. The [draft backlog](backlog.md) allocates 36 hours to required work and 3 hours to optional regression work. The remaining 34.5 hours cover design, experiments, daily evidence, review, automation, submission and fixes. These are estimates. Days 26–30 remain in reserve.

| Milestone | Days | Drafts and estimated work | Exit decision |
| --- | --- | --- | --- |
| M1 · Keep originals safe | 5–10 | S1, S2 · 9 h | Map data flow and browser storage risks. Verify the static build, approved imports, correction and failure recovery. |
| M2 · Retrieve and act | 11–14 | S3, S4, S5 · 13 h plus S9 · 3 h if available | Verify the payment challenge, privacy across views and optional tasks. Keep advanced discovery functional. Freeze scope after Day 14. |
| M3 · Measure and review | 15–19 | S6, S7 · 9 h | Preserve first-run results, separate OCR errors from rule errors and review privacy. Report five user sessions or identify missing observations. |
| M4 · Release and verify | 20–22 | S8 · 5 h | Pass keyboard, mobile and static release checks. Record a signed-out preview or the tested [local fallback](zero-cost.md). Run checks on the release revision. |
| M5 · Evidence and submission | 23–25 | Use the remaining evidence and submission allocation | Link requirements to checks, rehearse the demo, verify access and preserve a submission receipt privately. |

## Decisions if time runs short

Keep the privacy and data-loss checks. Defer extra discovery improvements first. If a model fails, preserve editable text and manual search. If the host requires billing, use the local export. Report incomplete user testing without claiming an improvement.

## Day 5 handoff

Sketch both a masked payment lookup and the optional poster task. The storage design should explain how closing a preview, editing OCR, removing a task, deleting the image, switching origins and clearing site data affect each record. Respect the decision to leave backup and restore controls out. Record the planned E1 comparison separately and report unavailable settings honestly.
