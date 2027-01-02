# Day 9 · Gallery walkthrough · December 31, 2026

The request was to build the gallery from the 25-day plan using the best available model. Work started on `feature/project-setup` at `79ee392`. The PDF specifies Medium effort. [SPEC.md](../../SPEC.md) recommends GPT-6.2 Sol. The active coding session could not verify or switch picker labels. Usage and total working time were unavailable.

## 1. Sort and refresh

Load the seven fictional samples. Choose Oldest first to bring the egret to the top. Choose Newest first to bring Fern Studio back. The examples were added minutes apart on the same date. The [browser checks](../../tests/e2e/gallery.spec.ts) compare the underlying upload timestamps. Image similarity searches keep their visual ranking.

After refreshing, all seven images were present. The desktop layout showed three columns at 1280 pixels. Each visible card includes the date and processing state.

![Seven sample cards after refresh](../screenshots/day-09-gallery.png)

## 2. Open a screenshot

Use Enter to open the first card. The details panel shows a larger preview, filename, time added, format, size and the favorite control. Filed images also show their folder. During review the detector incorrectly guessed an airplane on the poster. The panel now puts guesses under Possible objects. Recognition itself remains approximate.

At 375 pixels the cards stacked in one column. Neither viewport had horizontal overflow. Tab reached the heart, Shift+Tab returned to Close, Escape restored focus to the original card and Space reopened it.

![Mobile details panel for a fictional poster](../screenshots/day-09-details.png)

## 3. Cancel, confirm and refresh

Dismiss the deletion prompt. The panel stays open and all seven records remain. Confirming deletion instead moved focus to Daybreak Audio. After another refresh the remaining six images were present.

![Six remaining cards after deletion and refresh](../screenshots/day-09-after.png)

A separate test paused the local OCR worker during a single upload. The card stayed disabled and covered without an image, filename or date until scanning finished. The first test run caught lost keyboard focus after deleting the final image. After the fix, focus returned to Add screenshots and the empty state persisted across reload.

## Reproduce

The final `npm.cmd run verify` passed lint, strict type checking, 99 unit tests, the production build and all 32 browser tests. The preview at localhost on port 3000 returned HTTP 200 and matched the exported HTML.

Use an installed checkout and a disposable browser profile. Playwright starts its own loopback server. These runs used Edge on Windows with simulated viewport sizes. Physical phones were not tested. To regenerate the three fictional captures in PowerShell, run the following and review the files before sharing.

```powershell
npm.cmd run build
$env:DAY9_DEMO = "1"
npm.cmd run test:e2e -- gallery.spec.ts --trace off
Remove-Item Env:DAY9_DEMO
```

Day 10 covers local OCR assets, progress, timing and fallback to manual entry.
