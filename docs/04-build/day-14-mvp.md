# SnapIntent MVP · Day 14 feature freeze

The first release follows the [search-first product decisions](../02-plan/day-04-prd.md). The following feature list is frozen for testing. Fixes for reliability, privacy, accessibility and usability remain in scope. This milestone does not certify release readiness.

| Included | Behavior to preserve |
| --- | --- |
| Local gallery | Review uploads before saving, try fictional samples, scan and correct text, edit summaries and tags, cover sensitive previews and confirm deletion. |
| Search and chat | Find screenshots by approximate words, field, category, code, payment amount, description or reference image. Respect the selected collection and privacy covers. |
| Organization | Favorite an image, create folders, move selections and search inside a folder. |
| Optional tasks | Create only after confirmation. Allow a blank deadline, edit, complete, dismiss, reopen or remove a task without removing the image. |
| Forgotten Gems | Show one reason per image. Prioritize overdue tasks, upcoming deadlines, older pending tasks and unopened images. Keep hidden previews in a separate section. |

The static app uses browser storage and local processing with a ₹0 service budget. Changing profile or site address can hide saved data. Clearing storage can erase it. Backup and restore remain excluded by owner decision. Accounts, cloud sync, notifications, calendar integration, paid services and automatic camera roll access are outside this release.

## Try the complete flow

1. In a disposable browser profile, choose **Load sample gallery**. Select **Image text**, type `Fern Stdio` and press Enter. Open the internship poster in chat.
2. Review the recognized text. Choose **Add task** and set the deadline to three calendar days from today. Choose **Create task**, close chat and reload.
3. Open **Forgotten Gems**. The poster appears once under **Due soon**. Open it, choose **Manage task**, then **Complete**. Check that the poster leaves the dashboard and remains in Gallery.

For a repeatable demonstration after a build, run `npm.cmd run test:e2e -- gems.spec.ts --trace off`. The [browser walkthrough](../../tests/e2e/gems.spec.ts) uploads a fictional North Pier image, runs actual OCR, finds it through chat, saves a correction and an optional reminder, reloads, completes the task and checks the gallery. The second scenario uses dated samples so nobody has to wait two weeks or change their system clock.

See the [Day 14 evidence](../../evidence/daily-logs/day-14.md) for observations and remaining limits.
