# Day 18 · Privacy and correctness review

Reviewed [08c0813](https://github.com/codeschnell/snapintent/commit/08c081338b990ae959a7778a8fadd02a2d8cebd4) read-only before changing the application. The review covered selection, local scans, hidden previews, edits, task confirmation, deletion, late writes and storage errors. Reproduction used the prior static export with two pages sharing one disposable Edge profile. The same two tests failed before the fix and passed after rebuilding.

## Confirmed findings

| Risk and evidence | Resolution | Regression |
| --- | --- | --- |
| **Data loss.** One tab opened the Fern Studio sample without a task. Another saved a new task. Accepting the older screenshot-only delete prompt removed the whole record and reduced the gallery to six items. The [original delete](https://github.com/codeschnell/snapintent/blob/08c081338b990ae959a7778a8fadd02a2d8cebd4/src/app/page.tsx#L836) used only the ID. | [Transactional deletion](../../src/lib/library.ts#L53) checks the original upload timestamp, review fields and task against the latest record. A mismatch keeps the data and asks for a fresh review. | [Stale confirmation](../../tests/e2e/privacy.spec.ts#L37) verifies the new task survives reload and the next prompt mentions the task. |
| **Privacy.** Deleting a sample left the other tab's task dialog and preview open even after the underlying gallery had six images. The [original review](https://github.com/codeschnell/snapintent/blob/08c081338b990ae959a7778a8fadd02a2d8cebd4/src/app/page.tsx#L1506) fell back to an old copy. | [Selection by ID](../../src/app/page.tsx#L883) now renders only a live record. Removal unmounts the dialog and runs [preview URL cleanup](../../src/app/page.tsx#L149). | [Two-tab deletion](../../tests/e2e/privacy.spec.ts#L21) checks the dialog, image and filename disappear. |

## Request inspection

The [request check](../../tests/e2e/privacy.spec.ts#L65) exercised a fictional PNG upload, local OCR, manual edits, task confirmation, reload, text search, chat and deletion. It observed **39 HTTP requests**. All were same-origin GETs for exported files. Zero had bodies, query strings, unexpected paths, external destinations or matching content markers. No page WebSocket was seen.

The test inspects URLs, headers and request bodies for the filename, recognized company name, edit and task markers, and an encoded image prefix. It also checks request bodies for the original bytes. It blocks unexpected requests before continuing. It logs aggregate counts only. This is evidence for the tested workflow, not a claim about all possible encodings or browser traffic.

## Additional decisions

- The [journey test](../../tests/e2e/journeys.spec.ts#L91) checks recognized commands remain inert. Markup entered during the audit remained editable text and produced no action button. Keep rendering recognized strings as plain text.
- [Upload validation](../../src/lib/library.ts#L140) rejected malformed JSON and a copy labeled as a PNG. Saving stayed disabled and seven samples remained after reload. A restore path would contradict the owner's decision to remove backups. No restore behavior was tested.
- [Storage tests](../../tests/e2e/storage.spec.ts) cover quota failure, retries and removal of linked data. [Task safety](../../tests/e2e/task-safety.spec.ts) checks failed writes keep the draft available. Clearing the library automatically on quota failure would risk losing the user's only copy.
- Avoid treating every background metadata write as a reason to reject deletion. [Visual indexing](../../src/app/useVisualIndex.ts#L24), [caption generation](../../src/app/ImageSummary.tsx#L20) and view times change independent fields. The conflict check targets user-reviewed fields. See [remaining limits](../../SECURITY.md) and the [verification log](../../evidence/daily-logs/day-18.md).

Repeat after building with `npm.cmd run test:e2e -- privacy.spec.ts --trace off`. Use only generated examples in isolated profiles.
