# Day 17 · Local classification and dark mode

2027-01-01 · Test · Started at `159d600` on `feature/project-setup`. No new public issue. The user requested the Day 17 evaluation and an additional theme control after the MVP feature freeze.

The PDF recommends High effort. The spec lists GPT-6.3 Astra at Medium. This session did not provide a verified picker setting, switch, usage or total time. The [E3 debugging protocol](../experiments/e3-debugging.md) is prepared locally. Independent runs remain open because the available side chat inherits previous answers and offers no independent effort selection.

## First evaluation

`node evaluations/scripts/day-03.mjs` verified the frozen set. A dedicated Playwright run imported 40 synthetic images in a disposable Edge context and scored the same OCR for both methods. The test took 16.7 seconds. [Raw predictions](../../evaluations/results/first.json) and [metrics and examples](../../evaluations/results/day-17.md) preserve the first observation. Only the visibility of existing helper exports changed in the rules module.

Weighted rules met the category and action targets with 37/40 and 32/40. Keywords scored 35/40 and 28/40. Both methods extracted only 1/4 explicit deadlines and 3/4 event dates. Neither invented a deadline. The run saw no remote requests. No prediction changed when scored using the source text. Avoid tuning on these examples. Deadline review remains important.

## Theme

The [picker](../../src/app/ThemePicker.tsx) defaults to System. The saved choice applies before the page renders. Only the preference is stored in localStorage. Screenshot images stay untouched. The initial lint run flagged a state update in an effect. The picker now observes the document theme with React’s external store hook.

The [theme tests](../../tests/e2e/theme.spec.ts) cover system changes, explicit overrides, reload, review and chat dialogs, image styling and blocked storage. Static keyboard checks include the theme menu. The localhost HTML returned HTTP 200 and matched the new static export.

## Verification

`npm.cmd run verify` passed lint, strict TypeScript, 153 unit tests, the static build and 54 Edge tests. Inspecting the first capture showed that the desktop menu could fall below the viewport. After moving it under the navigation and adding a visibility assertion, a fresh build and all six theme and static checks passed. The [desktop](../screenshots/day-17-dark-1280.png) and [mobile](../screenshots/day-17-dark-375.png) captures show the corrected layout with fictional data.

The final `npm.cmd run evaluate` regression produced a byte-for-byte match with the preserved first result. Both captures and the final localhost preview were checked. No commit, review or CI result recorded in this session. Day 18 covers privacy and correctness review.
