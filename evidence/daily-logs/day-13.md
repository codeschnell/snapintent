# Day 13 · Save and protect optional tasks

2026-12-31 · Build · Started at `a96c8be` on `feature/project-setup`. No new public issue.

The request was to follow Day 13 of the 25-day plan. The owner explicitly kept backup and restore out of scope and prioritized task safety and persistence. No backup was generated or imported. Clearing site data can erase saved images and tasks.

The spec recommends GPT-6.3 Astra at Medium effort for changes to stored data. The active coding session exposed no picker controls or verified effort label. No switch, usage figure or overall session duration could be verified.

## Walkthrough

1. Load the fictional gallery, open Fern Studio and select **Add task**. Clear the optional deadline and choose **Create task**.
2. Reload, open the image, choose **Manage task**, then **Complete**. Reopen the editor and change the deadline. Choose **Save without reopening**. The task should stay completed after a reload.
3. Choose **Reopen task** to make it pending again. **Dismiss** keeps the task available for later review. Removing a task still requires confirmation and keeps the image.

## What changed

The [editor](../../src/app/page.tsx) checks the title and date, displays saved status and returns focus to the task button on cancellation. The [storage code](../../src/lib/library.ts) compares the originally opened values with the current record in the same IndexedDB transaction that saves edits. This protects the screenshot and its task together. Changes to view time, favorites and background captions are independent.

If an editor is stale, the user can copy the draft before closing and reopening the screenshot. Drafts live in memory only. The app does not merge competing edits.

## Verification

`npm.cmd run verify` passed lint, strict type checking, 112 unit tests, the static build and all 41 Edge tests with traces disabled. The browser suite took 1.7 minutes. Localhost on port 3000 returned HTTP 200 and matched the fresh export.

- At 375 px, blank titles were rejected. An empty deadline and a leap-day deadline survived reload. Completed and dismissed tasks kept their status after edits until explicitly reopened. Tab, Shift+Tab, Enter, Space, Escape and focus return passed.
- In two tabs, a stale update left the newer completion and original screenshot text intact. The older draft remained visible.
- A simulated quota failure left the draft editable. Retrying saved the title and pending status across reload.

The [new browser tests](../../tests/e2e/task-safety.spec.ts) use a fictional poster in disposable profiles. Run `npm.cmd run test:e2e -- task-safety.spec.ts --trace off` after a build. The [storage suite](../../tests/e2e/storage.spec.ts) separately compares saved image bytes and linked data after reload.

No commit, review or CI result recorded in this session. Day 14 covers resurfacing rules for pending tasks and older images.
