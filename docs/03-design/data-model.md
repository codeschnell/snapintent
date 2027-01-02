# Where a screenshot goes

[Open the interactive wireframes](wireframes.html) · [Storage decision](decisions/001-storage.md) · [Day 4 requirements](../02-plan/day-04-prd.md)

The prototype in this folder simulates the interactions with fictional data in memory. The following describes the **real app** at [cb94dfe](https://github.com/codeschnell/snapintent/commit/cb94dfe30f4b103b25f5b3c0bed8a634ef62711a).

## From a poster to a confirmed task

| Screen | What the user sees or does | What changes |
| --- | --- | --- |
| 01 Upload | Select a fictional Fern Studio internship poster. Review the preview, then cancel or choose Save to gallery. | Check size, type, signature and decode. Hold valid files in memory until confirmation. A transaction saves the approved originals with a new ID for each file. |
| 02 Gallery | The image appears covered during scanning. Search for Fern Studio when ready. | Local OCR extracts text and category. The image worker derives labels and visual features. A failed scan leaves the original available. The built-in sample skips OCR by supplying fictional text. |
| 03 Details | Check “Apply by 15 Jan 2027” against the original. Correct the text or summary. Choose Add task. | Opening updates viewed. Save edits persists corrections. Add task computes a proposed title and date in memory. Cancel returns to review and preserves unsaved screenshot edits. |
| 04 Tasks | Choose Create task after verifying “Apply for internship” and the date. | A single update saves the edits and pending task. A task requires a title, but the deadline is optional. Nothing submits an application. |
| 05 Forgotten Gems | On 13 Jan 2027 the poster appears once with “Due in 2d”. Complete the task. | The view derives its reason from the saved record and the local calendar. Completion removes the reminder. Remove task clears the four task fields and retains the image. |

For the Ink House workshop on 22 January, keep the event date in the original text. The current schema has no separate saved event date. Never copy this into the deadline automatically. A partial date such as “15 Jan” stays blank until the user supplies a year.

## Private payment lookup

Select **Private payment** in the wireframes. Five records lead to an illustrative search for “Paid around ₹40,000”. The [real browser check](../../tests/e2e/payment-challenge.spec.ts) uses fictional corrected text to isolate retrieval from OCR.

```mermaid
flowchart LR
  A[Gallery or chat] --> B[Read saved text locally]
  B --> C[Find outgoing payment amounts]
  C --> D[Keep ₹36,000 through ₹44,000]
  D --> E[Check privacy before rendering]
  E --> F[Two covered results]
  F -->|Open one| G[Original in review]
  G -->|Close| F
```

The matches are ₹37,500 and ₹41,800. An advert, an incoming credit and an out-of-range payment are excluded. The interface may show the query interval and count. A covered card omits the original, accessible filename, merchant, amount, labels and summary. Opening a result records the view time. Closing does not change the privacy choice. A person with access to the profile can still open a result. A future usability session must check whether two identical covers cause unnecessary opens.

## Current data model

[Dexie schema](../../src/lib/library.ts) · [Shot type and reminder rules](../../src/lib/rules.ts) · [Write paths](../../src/app/page.tsx)

The database is `snapintent`, schema version 1. Its only store is `shots`. The primary key is `id` and the secondary index is `uploaded`. A screenshot owns zero or one task. Gallery, Tasks, chat and Forgotten Gems read the same record.

| Group | Persisted fields | Ownership and lifetime |
| --- | --- | --- |
| Original | id, image, name, uploaded, viewed | Original Blob includes its MIME type. New uploads use a UUID. Sample IDs are stable. Times are milliseconds. |
| Reading | text, ocr, category, language, tags | Corrections replace the saved text. There is no separate raw OCR history. Keep the original for rescanning. |
| Visibility | privacy | Automatic, hide or show. Automatic also covers unscanned or failed items and recognized sensitive cues. The visible dialog is temporary. |
| Local analysis | visual, semanticV1, captionV1 | Object labels and reference vector, description-search vector and generated caption. Recomputable from the original. |
| Human summary | summaryOverride | A saved correction takes priority over generated text. Preserve it if derived features change. |
| Optional task | title, due, status, created | Pending, completed or dismissed. Older “suggested” records do not count as tasks. The date is a local YYYY-MM-DD string. No task index or separate task table. |

**Temporary state** includes unconfirmed uploads, unsaved edits, the draft task, chat history, search terms, reference image and revealed previews. A refresh discards these. Original images and text must never be included in model asset requests.

**Reminder order** is overdue, due today through three days ahead, pending for at least seven days, then unopened for at least fourteen days. Use viewed or fall back to uploaded for the last check. Completed and dismissed tasks are suppressed. An old screenshot can resurface without ever becoming a task.

## What survives?

| Change | Result and recovery |
| --- | --- |
| Refresh on the same origin and profile | Saved records remain if site data is retained. Interrupted OCR may need manual retry. Missing visual features can be rebuilt. |
| Switch browser, profile, host, port or protocol | The new location has separate storage. Return to the original location and profile. For example, localhost and 127.0.0.1 have separate galleries. |
| Close a covered preview | The preview disappears. The saved privacy choice and last-viewed timestamp remain. |
| Remove a task | Keep the screenshot, corrections, privacy, tags and image analysis. The item leaves Tasks. |
| Delete a screenshot | After confirmation the entire record and its task disappear. An original file outside the app is unaffected. Derived writes must never recreate the row. |
| Restore, clear site data or lose the device | No restore or backup control exists by user choice. Reloading cannot recover erased data. An external original can be imported as a new image without prior edits, task or history. Reload samples only recreates missing fictional examples. |

See [E1](../../evidence/experiments/e1-storage.md) for the independent comparison protocol. The proposed safeguards in the decision record have not been implemented by these wireframes.
