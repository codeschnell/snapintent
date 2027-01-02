# SnapIntent · First release requirements

**Day 4 decision** · Make it easy to find a saved screenshot from one remembered detail without revealing a sensitive preview. The first release test is a payment whose exact amount the user has forgotten.

Three [interviews](../01-understand/day-02-findings.md) described manual search. One participant requested payment ranges, two identified privacy concerns and all three recalled missed follow-up. That supports testing this workflow. It does not establish a market size or a speed improvement. The [gallery comparison](../01-understand/day-03-comparison.md) found existing text search and privacy controls. The combination of approximate outgoing amounts and covered results is the hypothesis to test.

## The shortest useful journey

Save selected screenshots → search by a clue → open one result → close it or choose **Add task**. A user who only needs proof of payment finishes when they find the right image.

| Story | Acceptance check | Draft |
| --- | --- | --- |
| As someone saving a receipt, I want to choose what stays on my device. | Select a valid PNG, JPEG or WebP up to 10 MiB and a renamed invalid file. Identify the invalid file. Cancel saves nothing. Confirm saves only valid items. Refresh on the same origin preserves the original. No task is created. | [S1](backlog.md#s1) |
| As someone with an imperfect scan, I want to correct a detail. | If OCR fails, keep the original covered and allow retry or manual text. Correct a merchant, save and reload. A search finds the corrected detail. Delete the screenshot and the result disappears. | [S2](backlog.md#s2) |
| As a payer, I want to search by the approximate amount I remember. | In both Gallery and Ask SnapIntent, “Paid around ₹40,000” shows only the ₹37,500 and ₹41,800 outgoing payments. Exclude a ₹40,000 advert, a ₹40,000 credit and a ₹49,000 payment. An exact request must not expand the range. | [S3](backlog.md#s3) |
| As a user searching in public, I want to choose when details become visible. | Both results stay covered, with no thumbnail, merchant, filename, amount, tags or summary. Open one and close it. Both covers return. Repeat after refresh and in Tasks and Forgotten Gems. | [S4](backlog.md#s4) |
| As someone saving a deadline, I want follow-up to be optional. | Open the internship sample. Only **Add task** reveals a draft. Cancel creates nothing. Confirm a reviewed title and optional deadline. Complete or remove the task without deleting the image. Never assign an event date or ambiguous date as a deadline. | [S5](backlog.md#s5) |

## Product rules

- Search the current gallery view or the full library in chat. For rupee amounts, use an inclusive ±10% interval only with approximate wording. Display the interval. Ignore balances, incoming transfers and failed payments. A price alone does not establish payment.
- Preserve manual corrections. Keep summaries separate from the original text. Never act on recognized instructions. Treat masked results as protection against casual viewing only. Someone with profile access can open them. A match count may itself reveal information.
- A screenshot can resurface after 14 days unopened without becoming a task. Give overdue and upcoming deadlines priority, then pending tasks aged seven days. Show one reason per item. Suppress completed and dismissed tasks.
- No accounts, cloud sync, paid APIs, server-side screenshot storage, background notifications or automatic device-gallery access. Keep backup and restore controls out per the user's earlier decision. Explain that changing origin or clearing browser storage can make the library unavailable.
- Keep the existing code, image and caption features available. Their models must not block basic text search, masking or saving. Defer new model work and extra integrations. A user can reach the opt-in sample gallery in 30 seconds without credentials.

## What would justify releasing?

1. Pass the five stories, keyboard and 375 px mobile checks, the [cost checks](zero-cost.md) and the [milestone gates](milestones.md). Block release on an exposed covered preview, unintended task, invented deadline, lost original during OCR failure or external image upload.
2. Run the [North Pier exercise](../01-understand/day-02-interviews.md) separately from the payment challenge. Report attempts, failures, median successful time and wrong opens per workflow. Compare equivalent tasks and record order effects. There are zero timed observations so far.
3. Watch five people attempt the payment challenge with synthetic data. Proposed decision threshold is four of five completing without help and zero premature disclosures. Record how many covered results they must open. If lookalike covers cause confusion, test a neutral label chosen by the user. These thresholds are proposed, not observed.
4. Keep the [40-image classification benchmark](../../evaluations/dataset/README.md) untouched until Day 17. Record the first run separately from fixes. Classification scores cannot substitute for user timing.

The current prototype already implements much of this journey. [Local issue drafts](backlog.md) prioritize verification and remaining gaps. No new feature is required merely to satisfy an older checklist.
