# Day 15 unit test report

The feature list follows the [Day 14 freeze](../04-build/day-14-mvp.md). The existing suite had 122 unit tests. The new file adds 31 focused cases within the plan’s target of 25–40. Counts refer to Vitest cases, including individual inputs in parameterized tests.

| Rule | New cases | Examples |
| --- | ---: | --- |
| [Upload validation](../../tests/unit/business-rules.test.ts#L22) | 6 | Empty input, unsupported format, incorrect or short WebP header, corrupt JPEG, decoder release |
| [Calendar dates](../../tests/unit/business-rules.test.ts#L54) | 6 | Missing date, month end, century leap rules, competing dates, Windows line endings |
| [Category evidence](../../tests/unit/business-rules.test.ts#L70) | 4 | Word boundaries, repeated and distinct weak cues, ties |
| [Scoped retrieval](../../tests/unit/business-rules.test.ts#L81) | 5 | Empty collection, folder restriction, literal filenames and chat requests |
| [Task changes](../../tests/unit/business-rules.test.ts#L120) | 5 | Confirm, complete, dismiss, reopen, remove |
| [Resurfacing](../../tests/unit/business-rules.test.ts#L179) | 5 | Three versus four days over New Year, missing creation time, fourteen days since upload, recent view |

## Failures and fixes

The initial 25-case run passed 22 and failed three. A further six cases cover five task changes and a natural-language filename request.

1. A short `RIFFWEBP` header reached decoding. The [upload check](../../src/lib/library.ts#L137) now requires the WebP marker at byte offset eight. The browser decoder still validates the actual image.
2. A second date starting with an English month on the next line left the first date selected. The [deadline parser](../../src/lib/rules.ts#L126) now leaves the field blank for review.
3. Chat removed a leading article and returned `Poster.png` when `The Poster.png` was missing. The [filename lookup](../../src/lib/rules.ts#L356) tries the literal name first and only strips a recognized request prefix for a second exact lookup.

The [task editor](../../src/app/page.tsx#L529) and [removal confirmation](../../src/app/page.tsx#L626) now use the same [task update function](../../src/lib/rules.ts#L210) as the tests. A newly confirmed suggestion starts its own clock. A previously saved task without a creation timestamp retains the dashboard’s upload-time fallback when edited.

## Deliberate failure check

After 31 cases passed, the [three-day comparison](../../src/lib/rules.ts#L254) was temporarily changed from `<= 3` to `< 3`. Exactly one case failed. A January 3 deadline viewed on December 31 returned no reminder instead of `Due in 3d`. The change was reverted and all 31 cases passed again. The final chat example also checks a polite request prefix.

## Repeat locally

The full unit run passed 153 tests in 11 files. A second check ran the business rules, Gems and general rules files with `TZ=Asia/Kolkata` and `TZ=America/New_York`. All 77 cases passed in each zone. These reruns are included in the 153 distinct cases.

Use `node_modules/.bin/vitest.cmd run tests/unit/business-rules.test.ts` in PowerShell for the focused file, `npm.cmd test` for all unit tests and `npm.cmd run verify` for the complete local checks. See the [session log](../../evidence/daily-logs/day-15.md) for final totals.

Upload unit tests stub the decoder. The [upload browser tests](../../tests/e2e/uploads.spec.ts) cover real browser handling. Backup restoration remains excluded by the owner’s Day 13 decision. [Persistence tests](../../tests/e2e/storage.spec.ts) check data saved in the same profile across reloads. No cross-profile recovery claim is made. The Day 17 benchmark was left untouched.
