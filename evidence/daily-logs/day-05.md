# Day 05 · 2026-12-29 · Design

**Status** Local design package verified. The independent effort comparison is prepared only. Storage approval remains open.

Starting revision [cb94dfe](https://github.com/codeschnell/snapintent/commit/cb94dfe30f4b103b25f5b3c0bed8a634ef62711a) on feature/project-setup. This follows local [drafts S1–S5](../../docs/02-plan/backlog.md). No new public issues, commits, PRs, CI or deployments.

The user requested Day 5, then chose local experiment preparation without new chats. The original PDF specifies High effort, while SPEC.md suggests GPT-6.3 Astra at Medium. Current picker settings, usage and elapsed time were unavailable. No model switch or comparison result is claimed.

## Artifacts

- [Interactive wireframes](../../docs/03-design/wireframes.html) and [static preview](../../docs/03-design/preview.png) for the poster and covered-payment journeys.
- [Data model, lifecycle and recovery](../../docs/03-design/data-model.md) based on the existing app. Tasks remain optional and backup controls stay out.
- [Provisional storage options](../../docs/03-design/decisions/001-storage.md) and [E1 inputs and rubric](../experiments/e1-storage.md). No migration ran.

## Verification

With the existing export running on port 3000, run `node scripts/day-05.mjs`. Add `--preview` to refresh the screenshot. Edge exercised both paths at 1280 and 375 pixels without horizontal overflow at the checked steps or external wireframe requests. The first check failed to locate Details by its number. Decorative step numbers are now hidden from accessible names and both widths passed on rerun.

The real app in isolated profiles retained a task on reload and showed “Due in 2d” on 13 January 2027. A second context and 127.0.0.1 instead of localhost each showed empty galleries. Returning to localhost restored access. Deleting the fictional screenshot removed its task after reload. No personal library was accessed.

`npm.cmd run test:e2e -- library.spec.ts payment-challenge.spec.ts --trace off` passed seven browser tests. These include retaining the original on task removal and masking payment results. Quota, blocked upgrades and concurrent edits remain design risks.

## Follow-up · Simplify result cards

Removed automatic object badges from Gallery and chat cards. Object recognition still supports search, and screenshot review retains the detected labels. User-entered tags and code language remain visible. The production build passed. Before committing, both wireframe sizes and the storage checks passed again, along with all seven tests in `visual.spec.ts` and `retrieval.spec.ts`.

Next, verify the static build and keyboard path on Day 6. Keep the effort comparison separate.
