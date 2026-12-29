# ADR 001 · Ownership of screenshots and optional tasks

**Status** Proposed for review. No schema change is approved or applied. The user requested local preparation of [experiment E1](../../../evidence/experiments/e1-storage.md) without opening additional chats. The comparison below concerns two software designs. It does not score model effort.

## Decision to make

The [current design](../data-model.md) stores a screenshot and its optional task together. Each screenshot can have at most one task. One confirmed deletion must remove all app-owned data for that screenshot. Removing a task must never remove the original. Images must remain local and OCR failure must be recoverable from the original.

| Criterion | A · Continue with one shots record | B · Separate images, metadata and tasks |
| --- | --- | --- |
| Integrity | One write can update a screenshot and its task. Removing a task clears only its four fields. | Key tasks by screenshot ID for one-to-one ownership. Use a shared write transaction for linked changes and deletion. Check parents before new child writes. |
| Privacy | One masking decision can cover every field. Metadata screens currently read records containing Blobs. | Task lists can omit binary data. Every view must still consult privacy metadata before rendering. Neither design adds authentication. |
| Migration | Keep version 1. Treat absent task fields and legacy suggested status as unconfirmed. No rewrite of existing private images. | Copy each original, metadata and confirmed task to versioned stores. Check ownership and counts, and account for temporary storage pressure. |
| Complexity | Minimal change. Reads and frequent metadata updates can get expensive as the library grows. | More indexes, joins, failure paths and migration tests. Enables independent task queries and loading only visible images. |

## Provisional recommendation

Retain the existing single-record behavior while the comparison is pending. The current one-task-per-image requirement gives no reason to risk a bulk copy of user data today. Reconsider separation if the product needs multiple tasks per screenshot or measured profiling shows large-image reads are blocking browsing. Measure before deciding. Do not add cloud storage, recovery uploads or backup controls.

## Failure handling and migration checks

| Failure | Current behavior | Proposed check or safeguard |
| --- | --- | --- |
| Invalid image or failed batch write | Validation precedes confirmation. Approved files use a single transaction. | Simulate a quota failure halfway through. Expect no partial batch, existing rows unchanged and an actionable retry. Preserve user data before discarding derived caches. |
| Interrupted OCR | The original is saved first. Pending and failed scans can be reopened. Text edits take precedence over a late automatic scan. | Interrupt a scan, reopen and retry. Verify text, tags, privacy and the task survive. |
| Worker finishes after deletion | [Feature writes](../../../src/app/useVisualIndex.ts) and [captions](../../../src/app/ImageSummary.tsx) patch existing records. | Never upsert from a worker. If replace-in-place is added, verify the image revision in the write transaction before applying derived output. Test deletion and replacement during processing. |
| Two tabs save competing edits | A stale review can overwrite edits. A missing row can cause an update to affect zero rows. | Check the affected count and compare an edit revision before saving. Offer reload on conflict. Do not silently recreate deleted data. |
| Upgrade interrupted or blocked | No new version is introduced here. | If a migration becomes necessary, ask users to close older tabs. Abort on any invalid ownership or failed write. Reopen the previous working schema after rollback. Never clear the database to resolve an upgrade error. |

**If B is later approved**, test an upgrade on a fictional copy first. Include absent and suggested tasks, pending, completed and dismissed tasks, a manual privacy override, custom summary, invalid date and missing cache. Preserve original IDs, image bytes, corrections and local calendar dates. Flag conflicting records for review. Copy only confirmed task states. Reconcile image counts, task counts and orphan checks inside the transaction before retiring the old store. Test interruption, quota failure and a second launch. No automatic restore is available after site data is erased.

## Evidence boundary

The [Day 5 checks](../../../scripts/day-05.mjs) cover persistence across reloads, origin and profile isolation, and confirmed deletion. The [library tests](../../../tests/e2e/library.spec.ts) cover task removal while preserving the image. Quota exhaustion, concurrent edits, interrupted migrations and multi-device recovery were not tested. Final approval awaits the E1 decision or explicit review of the trade-offs.
