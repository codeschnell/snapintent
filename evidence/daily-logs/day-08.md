# Day 8 · Local screenshot storage · December 31, 2026

Started at `bd5e6f7` on `feature/project-setup`. The request was to follow Day 8 of the 25-day plan with the best available model. The plan calls for Medium effort. [SPEC.md](../../SPEC.md) recommends GPT-6.3 Astra. The session could neither verify nor change the picker setting. Total working time and usage figures were unavailable.

## Storage decisions

The [Dexie library](../../src/lib/library.ts) already uses IndexedDB version 2. The [Shot type](../../src/lib/rules.ts) stores the original blob, filename, upload time, extracted text, category, optional task fields, folder ID and favorite flag. Predictions for the title and date are calculated on demand. Only confirmed tasks are stored. A single record deletion removes those associations. No new schema version or data migration was needed.

Save now assigns the batch timestamp at confirmation and checks the destination folder inside the transaction. The app keeps the selection until commit. It distinguishes an unsuccessful save from an indexing failure after commit. A metadata write failure no longer blocks access to an existing image.

## Storage evidence

The full `npm.cmd run verify` passed lint, type checking, all 99 unit tests, the static production build and all 29 browser tests. The preview at localhost on port 3000 returned HTTP 200 and matched the latest exported HTML.

The [Playwright checks](../../tests/e2e/storage.spec.ts) use disposable Edge profiles and synthetic samples. Run `npm.cmd run test:e2e -- storage.spec.ts --trace off` after building. All three passed in the focused run.

| Check | Observed result |
| --- | --- |
| Save and refresh | Direct IndexedDB reads found zero records before confirmation and two after. Both WebP files matched the original bytes. IDs, filenames, timestamps, folder membership, text, category, favorite and task fields survived refresh. |
| Cancel and confirm deletion | Cancel preserved both records. Confirm removed the chosen record from Tasks, Favorites and the folder. After reload the folder still contained the other image with unchanged tested fields. |
| Batch quota | A one-byte browser quota on the isolated test origin forced the transaction to fail. The warning was visible, neither record was stored and both files remained selected. Restoring the quota and retrying saved exactly two records. |
| Last viewed | Edge allowed a small overwrite under the lowered quota. A separate test injected a quota exception specifically into that metadata write. The warning appeared, the original text remained readable and deletion succeeded. |

The initial persistence test timed out on a label selector. Targeting the Category combobox by its accessible name fixed the test. [Unit coverage](../../tests/unit/storage.test.ts) checks wrapped quota errors and unrelated failures. The tests exercise refresh in the same profile. They do not guarantee recovery after site data is cleared or the browser evicts storage.

## Next step

Day 9 covers the responsive gallery, sorting, processing status and focus after deletion.
