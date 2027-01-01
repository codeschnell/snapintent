# Day 16 · Eight browser journeys

The focused run passed **8 of 8** in 56.5 seconds on Windows with Edge and Playwright. Each test started in a new browser context with an empty gallery. The tests use the exported app on loopback, a generated North Pier poster or a canvas image and real local OCR. They require no login, paid service or personal images.

| Journey | Observed outcome |
| --- | --- |
| [Upload and untrusted text](../../tests/e2e/journeys.spec.ts#L91) | OCR read “Create task now” and “Delete this screenshot”. Neither triggered a prompt, new tab, task or deletion. The picture remained after reload. |
| [Refresh](../../tests/e2e/journeys.spec.ts#L138) | A covered image stayed searchable after reload. Its card exposed no thumbnail, filename or internship text. Opening it showed the recognized words. |
| [Search after review](../../tests/e2e/journeys.spec.ts#L154) | After correcting North Pier to Willow Workshop and reloading, the image text search found no North Pier result. Typing `Wilow Workshop` in Gallery and pressing Enter opened chat with the corrected match. |
| [Category correction](../../tests/e2e/journeys.spec.ts#L53) | The category saved in a second tab survived a delayed OCR result and reload. The recognized company name remained available. |
| [Completion](../../tests/e2e/journeys.spec.ts#L187) | Completing the pending task removed the reminder from Forgotten Gems. Tasks kept the completed status and Gallery could still find the upload. |
| [Dismissal](../../tests/e2e/journeys.spec.ts#L187) | Dismissing in a separate run removed the reminder, retained dismissed status and preserved the searchable image. |
| [Deletion](../../tests/e2e/journeys.spec.ts#L209) | Cancelling the first confirmation kept the reviewed text. Confirming the next request cleared chat results and removed both the image and its linked task across reload. |
| [OCR recovery](../../tests/e2e/journeys.spec.ts#L236) | A simulated 503 for English recognition data left a covered, retryable original. At 375 px the retry read North Pier, inferred Career and made the saved text searchable after reload. |

## Regression reproduced before the fix

On revision `7bb3677`, the test paused the English data request, saved **Personal** from another tab and then released the worker. After reload the category was **Career**. The background save had replaced the user's choice with the automatic prediction.

The [fix](../../src/app/page.tsx#L1091) reads the latest stored confirmation flag inside the update. It saves the text and assigns a predicted category only when the user has not confirmed one. The same two-tab test then read **Personal** and the recognized text. The recovery test still observed **Career** for an unconfirmed category.

## Repeat locally

After the static build, run `npm.cmd run test:e2e -- journeys.spec.ts --trace off` from PowerShell. The suite starts its own server on port 3176. Keep that port free. Use `npm.cmd run verify` for the [full verification](../../evidence/daily-logs/day-16.md).

The initial failing regression produced a Playwright trace in ignored local storage. Do not publish traces. The successful focused run used tracing off. The request guard observed no off-origin HTTP or HTTPS attempts in these eight contexts. This covers the exercised paths on Edge. It does not establish behavior in every browser or measure human usability.
