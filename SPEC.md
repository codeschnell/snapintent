# SnapIntent | Project specification and 25-day build checklist

**Working specification · No implementation progress implied**  
[Public repository](https://github.com/codeschnell/snapintent) · 25 × 3.5 hours = 87.5 hours · ₹0 incremental operating budget · Days 26–30 held in reserve.

Help someone find a screenshot they remember and act on it. The reference journey is a student importing an internship poster, checking the extracted deadline, confirming a task and finding it later by company name.

## Start here in Codex

1. Open the existing **snapintent** repository folder as your local project. Choose the folder containing this file and the project’s own .git directory, not its parent. The original PDF and HTML guide live one folder above the repo. This spec stands alone.
2. Start a project chat titled **D01 · Project setup**. Reuse this naming pattern each day. Read this file explicitly in the prompt. Day 01 creates AGENTS.md with durable repository instructions and a pointer here.
3. Select the recommended model and reasoning effort for the day below the composer. If you see a Power slider, use Advanced to select the specific model. These are starting recommendations, never automatic switches. Check the actual selection before each experiment.
4. Use one feature branch per coherent change. The starting checkout is feature/project-setup, based on main. Check the working tree before editing. Keep this file with the first documentation PR. After merge, update main with a fast-forward and branch from it for the next issue. Avoid overwriting unrelated work.
5. Review diffs, run checks, record real results and tick a day only after verification. Keep the branch local until ready to publish. Push the feature branch, open a PR targeting main, request review, resolve findings and merge after checks pass. Never include raw interviews, real screenshots, keys or private receipts.

**Reusable project prompt** (replace NN with the day, and explicitly request publishing when you are ready on release days)

> Read SPEC.md and AGENTS.md if present. Work on Day NN only. Check the Git root, branch, prior evidence and prerequisites. Summarize the outcome and acceptance checks, then perform the in-scope work. Keep the app local-first and within ₹0. Use synthetic data. Run relevant checks, report actual results and list remaining human tasks. Draft a sanitized evidence entry and a suggested commit message. Do not fabricate results, commit, publish, deploy or submit on my behalf in this session.

For Day 01, use the existing clone. Write the project vision, README.md, AGENTS.md, .gitignore, docs/01-understand/problem-statement.md and evidence/session-template.md. Leave application scaffolding for Day 06.

## Model selection

| Recommended choice | Best fit in this project | When to switch |
|---|---|---|
| GPT-6.2 Sol · Light | Small edits, checklists and handoffs | Move to Medium when constraints interact. |
| GPT-6.2 Sol · Medium | Routine code, tests, planning, CI and documentation | Use Astra for a reproduced cross-module bug or a consequential trade-off. |
| GPT-6.3 Astra · Medium | Architecture, OCR failures, restore safety, privacy and evaluation | Try Light for a contained first pass. Escalate only after recording why the current setting fell short. |
| GPT-6.1 Terra · default | Visual review and interview synthesis | Use Sol Medium for implementation arising from the review. |

Availability varies by account. If a recommendation is missing, use Sol Medium where available, otherwise the available coding model at its default effort. For hard problems raise effort one supported step if justified. For visual work use an image-capable option or supply anonymized text notes. Stay within existing allowances. Never pay for extra usage to complete an experiment. Record the exact picker labels, including defaults if the effort is hidden.

The models help develop the software. The deployed app has no hosted model calls. The model and effort choices here are project recommendations based on [OpenAI’s Codex model guide](https://developers.openai.com/codex/models/). Recheck the picker when choices change.

## Daily schedule and checkpoints

Spend 15 minutes reviewing yesterday, 20 defining the task and model choice, 90 doing the work, 10 on a break, 40 verifying, 20 reviewing changes and 15 recording evidence. On a three-hour day trim scope by 30 minutes. Use an extra half-hour for defects or documentation.

| Days | Hours | Exit condition |
|---|---:|---|
| 01–05 | 17.5 | Validated problem, frozen test set, PRD and architecture |
| 06–10 | 17.5 | Static app with local gallery and OCR |
| 11–15 | 17.5 | Core features frozen on Day 14, unit tests running |
| 16–20 | 17.5 | Tested and reviewed preview on Day 20 |
| 21–25 | 17.5 | CI, release, evidence pack, demo and submission |
| 26–30 | Reserve | Missed sessions, critical fixes or submission problems only |

Check the official cutoff, time zone and stage names against the workshop materials on Day 01. The deadline is one month from the workshop, which may differ from 30 days. Shorten the reserve first. The eight working labels are Understand, Plan, Design, Build, Test, Review, Deploy and Automate. Submission packages the work.

## Quick model lookup

| Day | Project chat | Model and effort |
|---|---|---|
| 01 | D01 · Set up the project | GPT-6.2 Sol · Light |
| 02 | D02 · Interview five people | GPT-6.1 Terra · default |
| 03 | D03 · Check the gap in existing tools | GPT-6.1 Terra · default |
| 04 | D04 · Define the smallest useful release | GPT-6.2 Sol · Medium |
| 05 | D05 · Map the product and data flow | GPT-6.3 Astra · Medium |
| 06 | D06 · Set up a static application | GPT-6.2 Sol · Medium |
| 07 | D07 · Support image uploads | GPT-6.2 Sol · Medium |
| 08 | D08 · Save screenshots locally | GPT-6.3 Astra · Medium |
| 09 | D09 · Build the gallery | GPT-6.2 Sol · Medium |
| 10 | D10 · Read screenshots on the device | GPT-6.3 Astra · Medium |
| 11 | D11 · Suggest a category and an action | GPT-6.3 Astra · Medium |
| 12 | D12 · Find screenshots by remembered words | GPT-6.2 Sol · Medium |
| 13 | D13 · Save and protect user actions | GPT-6.3 Astra · Medium |
| 14 | D14 · Launch Forgotten Gems | GPT-6.2 Sol · Medium |
| 15 | D15 · Test business rules | GPT-6.2 Sol · Medium |
| 16 | D16 · Exercise the full user journey | GPT-6.3 Astra · Medium |
| 17 | D17 · Measure local classification quality | GPT-6.3 Astra · Medium |
| 18 | D18 · Review privacy and correctness | GPT-6.3 Astra · Medium |
| 19 | D19 · Watch five people use the app | GPT-6.1 Terra · default |
| 20 | D20 · Publish a free static preview | GPT-6.2 Sol · Medium |
| 21 | D21 · Run checks on every change | GPT-6.2 Sol · Medium |
| 22 | D22 · Check quality before release | GPT-6.3 Astra · Medium |
| 23 | D23 · Assemble the Codex Evidence Pack | GPT-6.2 Sol · Medium |
| 24 | D24 · Record and rehearse the demo | GPT-6.1 Terra · default |
| 25 | D25 · Submit and verify receipt | GPT-6.2 Sol · Light |

## Day-by-day specification

### Day 01 · Understand · Set up the project

- [ ] **GPT-6.2 Sol · Light** — A bounded documentation change.
- **Work.** Confirm the submission cutoff. Verify the existing clone and branch. Write the vision, README.md and AGENTS.md. Create folders for stage notes, daily evidence and model comparisons. Add .gitignore before committing.
- **Verify.** Verify the existing clone and empty initialization commit. Confirm the workflow in README matches AGENTS.md. No credentials, sample backups or private notes are tracked.
- **Evidence.** First documentation commit, problem statement and reusable session log.

### Day 02 · Understand · Interview five people

- [ ] **GPT-6.1 Terra · default** — Summarize observations without losing exceptions.
- **Work.** Time a retrieval task. Ask why they save screenshots, how they find them and what gets forgotten. Ask what data they would keep private. Give Codex anonymized notes to identify patterns.
- **Verify.** Use the same retrieval exercise for everyone. Record successful attempts, times and blockers. Never invent interview participants. Invite testers for Day 19 now.
- **Evidence.** Interview summary with recurring problems and exceptions.

### Day 03 · Understand · Check the gap in existing tools

- [ ] **GPT-6.1 Terra · default** — Compare visible features and label images.
- **Work.** Compare two gallery apps on text search, privacy, reminders and cost. Use the interviews to choose a single problem. Prepare 40 synthetic screenshots in eight groups using the evaluation protocol below.
- **Verify.** Keep five examples per group. Verify each ground-truth label manually before freezing the evaluation set. Use synthetic templates to stay within time.
- **Evidence.** Comparison table, baseline time and labeled test images.

### Day 04 · Plan · Define the smallest useful release

- [ ] **GPT-6.2 Sol · Medium** — Turn findings into a testable scope.
- **Work.** Write user stories and acceptance checks for upload, retrieval and acting on a screenshot. Make GitHub issues with estimates and risks. Exclude accounts, cloud sync, paid APIs and server storage.
- **Verify.** Each issue has a user outcome, estimate, dependency, acceptance test and evidence path. Include a no-cost fallback for hosting.
- **Evidence.** PRD, prioritized backlog, milestones and a ₹0 cost checklist.

### Day 05 · Design · Map the product and data flow

- [ ] **GPT-6.3 Astra · Medium** — Weigh data loss, migrations and privacy together.
- **Work.** Sketch upload, gallery, details, tasks and Forgotten Gems. Trace one poster from image to confirmed task. Compare two supported effort levels on the same local storage design question.
- **Verify.** Explain what survives refresh, browser changes, deletion and restore. Run comparison E1 before selecting the design.
- **Evidence.** Wireframes, data model, architecture decision and experiment 1.

### Day 06 · Design · Set up a static application

- [ ] **GPT-6.2 Sol · Medium** — Configure a small toolchain with a repeatable build.
- **Work.** Configure Next.js static export, TypeScript, Tailwind, Vitest and a basic page layout. Test the exported build with a local static server. Document project commands and privacy rules in AGENTS.md.
- **Verify.** A clean install builds the static out directory. Open the exported site without a Next.js server. Check keyboard navigation.
- **Evidence.** Reproducible build, test command and updated agent instructions.

### Day 07 · Build · Support image uploads

- [ ] **GPT-6.2 Sol · Medium** — Implement a bounded file-input feature.
- **Work.** Add drag-and-drop and a file picker. Preview single and multiple PNG, JPEG and WebP images. Validate file size and format. Explain how to recover from invalid input.
- **Verify.** Test a mixed batch with valid PNG, JPEG and WebP, renamed invalid bytes, an oversized image and a cancelled selection. State the chosen size limit.
- **Evidence.** Demo of successful uploads and rejected files.

### Day 08 · Build · Save screenshots locally

- [ ] **GPT-6.3 Astra · Medium** — Coordinate persistent blobs, linked tasks and schema upgrades.
- **Work.** Use Dexie and IndexedDB to save the image, filename and upload time. Reserve fields for extracted text, predictions and actions. Test retrieval after refresh and record deletion.
- **Verify.** Refresh preserves records. Deleting one shot removes its linked actions and memberships without affecting other shots. Handle storage quota errors visibly.
- **Evidence.** Storage tests proving persistence and deletion.

### Day 09 · Build · Build the gallery

- [ ] **GPT-6.2 Sol · Medium** — Build the list and details UI from one data source.
- **Work.** Display responsive thumbnail cards with date sorting, processing status and an empty state. Open a details panel and require confirmation before deleting a screenshot.
- **Verify.** Check phone and desktop widths. Verify sorting, focus restoration, an empty gallery, cancellation and confirmed deletion.
- **Evidence.** Gallery walkthrough including a refresh and deletion.

### Day 10 · Build · Read screenshots on the device

- [ ] **GPT-6.3 Astra · Medium** — Debug worker loading and OCR across static asset paths.
- **Work.** Bundle Tesseract.js, its worker and English language data locally. Show progress, allow text edits and keep manual entry available if OCR fails. Measure time on small and large images.
- **Verify.** Check local worker, WebAssembly and language assets in the exported site. Corrupt images must leave the UI usable. Verify the manual text fallback.
- **Evidence.** OCR examples and a network check showing no image uploads.

### Day 11 · Build · Suggest a category and an action

- [ ] **GPT-6.3 Astra · Medium** — Balance ambiguity, confidence and false deadlines.
- **Work.** Score keywords and phrases in OCR text. Suggest an application task for an internship poster. Leave uncertain dates blank and let users edit or reject predictions. Compare two Codex effort settings.
- **Verify.** Run E2. A workshop date never becomes an application deadline. Confirmed edits override predictions and untrusted text cannot trigger actions.
- **Evidence.** Rule tests, a before-and-after example and experiment 2.

### Day 12 · Build · Find screenshots by remembered words

- [ ] **GPT-6.2 Sol · Medium** — Implement a predictable local search index.
- **Work.** Index OCR text, category, intent and filename with Fuse.js. Add filters, fuzzy matching and an empty state. Find a poster by company name with a typo. Repeat the timed retrieval task from Day 2.
- **Verify.** Test case changes, a typo, filtering, zero results and a corrected OCR term. Removed images disappear from results. Record time on a synthetic query.
- **Evidence.** Search checks, retrieval time and a short walkthrough.

### Day 13 · Build · Save and protect user actions

- [ ] **GPT-6.3 Astra · Medium** — Protect data integrity across backup and task updates.
- **Work.** Support confirmed tasks with optional dates, completion and dismissal. Add a downloadable local backup and restore it in a fresh profile. Warn that backups contain private images and text.
- **Verify.** Round-trip a sample with an image and linked task. Reject a corrupt or unsupported backup without partial changes. Confirm before overwriting records.
- **Evidence.** Restored image and task, checked against the original.

### Day 14 · Build · Launch Forgotten Gems

- [ ] **GPT-6.2 Sol · Medium** — Implement date rules against fixed fixtures.
- **Work.** Flag deadlines within 3 days, unfinished actions after 7 days and unopened images after 14 days. Exclude completed and dismissed items. Use dated fixtures to check the dashboard.
- **Verify.** Test all thresholds with a fixed local date. Suppress dismissed and completed items, deduplicate overlapping matches and distinguish overdue tasks. Freeze scope.
- **Evidence.** End-to-end MVP demonstration. Freeze the feature list today.

### Day 15 · Test · Test business rules

- [ ] **GPT-6.2 Sol · Medium** — Expand coverage from explicit business rules.
- **Work.** Write focused unit tests covering upload validation, dates, categories, search, status changes and resurfacing. Include boundary dates, missing dates and backup restoration.
- **Verify.** Aim for 25-40 meaningful unit tests. Record actual counts. Verify a failing test catches one intentional local change, then revert that change.
- **Evidence.** Unit test report and links to fixes for any failures.

### Day 16 · Test · Exercise the full user journey

- [ ] **GPT-6.3 Astra · Medium** — Trace multi-step UI, persistence and worker failures.
- **Work.** Use Playwright with synthetic fixtures to test upload, refresh, search, corrections, task completion, dismissal, deletion and recovery from failed OCR. Check that image text cannot trigger an action.
- **Verify.** Run all eight journeys in isolated contexts using synthetic fixtures. Add integration coverage for OCR to review to search. Capture a trace on failure.
- **Evidence.** Browser test results and a regression test for a real defect.

### Day 17 · Test · Measure local classification quality

- [ ] **GPT-6.3 Astra · Medium** — Compare algorithms and diagnose failures across modules.
- **Work.** Compare simple keyword matching with weighted rules on the labeled set from Day 3. Record failures and avoid tuning on the test set. Compare Codex reasoning settings on one debugging task.
- **Verify.** Run E3. Publish raw counts, denominators, uncertain cases and errors for each method. Keep software evaluation separate from Codex effort comparisons.
- **Evidence.** Evaluation metrics, error examples and experiment 3.

### Day 18 · Review · Review privacy and correctness

- [ ] **GPT-6.3 Astra · Medium** — Audit trust boundaries, data loss and regressions.
- **Work.** Ask Codex for a read-only review with file references. Verify findings yourself. Inspect network requests, deletion, unsafe image text, invalid backups and storage limits. Fix the highest-risk issues.
- **Verify.** Reproduce findings before fixes. Inspect requests for original bytes and OCR strings. Document remaining risks in SECURITY.md. No unresolved critical defects.
- **Evidence.** Privacy notes, verified findings, fixes and rejected advice.

### Day 19 · Review · Watch five people use the app

- [ ] **GPT-6.1 Terra · default** — Synthesize usability notes and compare screens.
- **Work.** Ask users to upload a sample, find it, correct a category, create a task and revisit it. Compare time and completion with the baseline. Fix the most common obstacle and retest it.
- **Verify.** Record real completion counts and comparable retrieval times. Keep notes anonymous. Recheck the highest-impact improvement with a user when possible.
- **Evidence.** Anonymized findings and one before-and-after example.

### Day 20 · Deploy · Publish a free static preview

- [ ] **GPT-6.2 Sol · Medium** — Validate a known static deployment recipe.
- **Work.** Connect the public repo to Cloudflare Pages Free. Deploy the exported out folder on a pages.dev address. Test the sample gallery, OCR assets and refresh in a signed-out browser. Add the URL to README.
- **Verify.** Check free limits and asset sizes, sample data, hard refresh, fresh profile and OCR. Publish only intended assets. Use the runnable fallback if blocked.
- **Evidence.** Live link, deployment log and verified demo without a login.

### Day 21 · Automate · Run checks on every change

- [ ] **GPT-6.2 Sol · Medium** — Wire existing checks into a repeatable workflow.
- **Work.** Configure GitHub Actions on standard public-repo runners for lint, type checks, unit tests, a static build and browser tests. Keep the workflow free of secrets and paid services.
- **Verify.** Run on pull requests and pushes. Use standard public-repo runners, read-only permissions and no paid jobs. Show a failed check and subsequent fix if observed.
- **Evidence.** Passing workflow and a sample failure caught before release.

### Day 22 · Automate · Check quality before release

- [ ] **GPT-6.3 Astra · Medium** — Verify the release across CI, browser and hosting.
- **Work.** Run the fixed local classification dataset in CI. Flag invented dates and accuracy regressions. Verify no paid services are configured. Test the deployment on a phone and desktop, then tag the release.
- **Verify.** Create a reproducible release from the tested main commit after review. Verify sample mode, backup, README setup and cost limits before tagging.
- **Evidence.** Evaluation report, signed-out smoke test and v1.0.0 release.

### Day 23 · Submission · Assemble the Codex Evidence Pack

- [ ] **GPT-6.2 Sol · Medium** — Cross-reference evidence against the scoring rubric.
- **Work.** Connect all eight stages to issues, decisions, commits, screenshots and test results. Include the model log, three experiments and measured limitations. Remove personal data from all examples.
- **Verify.** Trace all eight stages and all five criteria to real, accessible evidence. Mark missing results explicitly. Scrub screenshots and logs.
- **Evidence.** Reviewed evidence pack and links to each stage.

### Day 24 · Submission · Record and rehearse the demo

- [ ] **GPT-6.1 Terra · default** — Review the visual narrative and time the script.
- **Work.** Use the demo outline below. Show the full journey with synthetic screenshots and demonstrate that OCR stays local. Verify repository access, README setup, AGENTS.md and all evidence links.
- **Verify.** Rehearse with fictional data in a clean profile. Keep the recording under three minutes and ensure labels are readable. Check links outside your account.
- **Evidence.** Three-minute recording and a complete submission draft.

### Day 25 · Submission · Submit and verify receipt

- [ ] **GPT-6.2 Sol · Light** — Check a short list against submission rules.
- **Work.** Check the deadline and submission rules. Test the live URL and evidence links while signed out. Submit the public repo, evidence pack and live URL. Retain a runnable release in case hosting fails.
- **Verify.** Verify the official deadline and required format. Submit through the official flow yourself. Keep the receipt private and record the submitted release SHA.
- **Evidence.** Submission receipt and final links. Leave Days 26-30 unplanned.


## Product contract

### Architecture and limits

- Use VS Code and Codex with Git, Node.js LTS and npm. Record the tested Node version and commit the lockfile. Use Next.js static export, React, strict TypeScript and Tailwind CSS. Optional shadcn/ui and Lucide components can speed up the interface. Use native dates or date-fns with tested local-day arithmetic.
- GitHub → GitHub Actions checks → exported out/ → Cloudflare Pages Free on a pages.dev address. Check current quotas before deployment. Do not require paid runners, custom domains, billing upgrades, API keys, server functions or a separate database server. Provide a tested static release with local serving instructions if deployment is unavailable.
- Selected files → validation and preview → IndexedDB through Dexie.js → Tesseract.js worker → editable text → weighted local rules → review → saved actions and search. Bundle OCR worker, language and WebAssembly assets locally. Verify no external analytics, image uploads or remote OCR requests. Static hosting still receives normal asset requests.
- Deliver dashboard, upload, gallery, details/review, tasks and Forgotten Gems. Include an opt-in synthetic sample gallery for judges with no login or API key. Make the sample workflow reachable within 30 seconds. Support mobile layouts, focus visibility, keyboard use, readable contrast, loading, empty, error and retry states.
- Defer semantic or visual search, local model downloads, duplicate detection, calendar export, dark mode, cloud sync, browser extensions, mobile apps, background notifications and automatic gallery access. Basic collection membership is optional after core checks pass. Avoid adding anything to the buffer.

### Proposed local schema

| Store | Fields and relationships |
|---|---|
| screenshots | id, imageBlob, fileName, MIME type, uploadedAt, lastViewedAt, OCR status, extractedText, correctedText, category, intent, matched cues, proposed action, deadline, eventDate, review status, dismissedAt |
| actions | id, screenshotId, title, dueDate, createdAt, status (pending, completed, dismissed), updatedAt |
| collections (optional) | id, name, screenshotIds. Remove dangling references on deletion. |

Use a versioned schema and transactional updates for linked records. Keep date-only values as local calendar dates distinct from timestamps. Backups include images and text. Warn before export, validate format, version, size and references before import, and handle conflicts explicitly. Clearing site data or switching browser profiles or origins can hide or erase the library. Local deletion does not delete originals or previous exports.

### Expected behavior

1. Validate each image independently, even in a mixed batch. Store only after user confirmation. Keep the original when OCR fails and offer retry or manual entry. Never interpret OCR text as HTML, code or instructions.
2. Recognize Career, Shopping, Learning, Events, Development, Expenses and Personal. Return uncertain for weak or conflicting signals. Explain matched cues. Never invent a deadline, infer a missing year silently or treat a price as proof of purchase. Ask the user about ambiguous dates.
3. A prediction is editable and dismissible. Only confirmation creates a task. Never submit applications, buy products or send messages automatically. Corrected text takes precedence. Keep existing manual choices when rerunning OCR.
4. Search names, filenames, corrected or extracted text, categories, intent and any local summaries with Fuse.js. Support approximate spellings and category filters. Update the index after corrections, deletion or restore. Do not imply pixel-based image search.
5. When the dashboard opens, show deadlines due today through three days ahead, pending tasks at least seven days old and unopened shots at least fourteen days old. Use upload time if never viewed. Show overdue items separately. Display the most urgent reason once per item. Exclude completed or dismissed suggestions.
6. Keep these demo fixtures separate from evaluation data. Fern Studio’s “Apply by 15 Jan 2027” suggests a confirmed internship task. Daybreak Audio headphones at ₹2,499 suggest comparing prices. The Ink House event on 22 Jan 2027 supplies an event date only. A Python sorting tutorial suggests a practice task. Test the fictional dashboard on 13 Jan 2027 with a fixed test clock.

## Verification and model discipline

### Three controlled Codex experiments

Use the same model, input files, repository revision, prompt, task limits and rubric for each pair. Start independent chats to avoid leaking the first answer into the second. Compare Light and Medium, or Medium and High if both appear for that same model. If only one setting is available, report that limitation. Label any comparison across models separately. Count both runs inside the daily allowance.

| Experiment | Repeatable prompt | Score the answers on |
|---|---|---|
| E1 · Day 05 | Design a local schema and recovery strategy for linked screenshot blobs and tasks on a static site. Explain deletion, upgrades and partial failures. | Integrity, privacy, migration coverage, complexity |
| E2 · Day 11 | Propose a deterministic classifier for the same development fixtures. Separate explicit application deadlines from event dates and ambiguous numeric dates. Include tests. | False deadlines, uncertainty, readable rules and passing tests |
| E3 · Day 17 | Given the same failing development case and code, isolate the cause, propose a minimal fix and add a regression test. | Reproduction, correctness, regression risk, time and corrections |

Log exact model and effort, elapsed time, corrections, tests, decision and observed usage if available. Use “unavailable” when the interface gives no metric. Prefer the least costly setting that meets the same quality checks. Never invent a difference or a failure. For E3 use a documented synthetic defect if needed.

### Software evaluation

Prepare five synthetic images per category plus five ambiguous images for 40 total. Freeze expected category or uncertainty, acceptable actions, explicit deadlines and event dates before testing. Use separate development cases. Compare keyword matching and weighted rules on the identical frozen set. Report raw counts, percentages, OCR mistakes and rule mistakes. Keep first-run results even if subsequent fixes improve them. Label reruns as regression results.

| Metric | Proposed target |
|---|---|
| Correct category including uncertain | At least 34/40 (85%) |
| Acceptable action or justified abstention | At least 32/40 (80%) |
| Correct explicit deadlines | At least 90% of examples containing an explicit deadline. Include denominator. |
| Fabricated deadlines | Zero across all 40 |
| Remote uploads of image data or OCR text | Zero observed during import, processing, search and restore |

Test day boundaries, date ambiguity, storage failures and malformed inputs. Exercise upload/view, search, prediction correction, task completion, persistence, deletion, local processing without cloud AI and OCR error recovery. Add separate dismissal and restore checks. Compare initial gallery retrieval time with SnapIntent using equivalent tasks. Record sample size, completion rate, median successful time and limitations. Report real outcomes even if below target.

### Repository and evidence

Create the following files and directories as work progresses.

~~~text
AGENTS.md  SPEC.md  README.md  SECURITY.md  CHANGELOG.md  .gitignore
docs/01-understand/  docs/02-plan/  docs/03-design/decisions/
docs/04-build/  docs/05-test/  docs/06-review/  docs/07-deploy/  docs/08-automate/
evidence/README.md  evidence/session-template.md  evidence/model-usage.md
evidence/daily-logs/  evidence/experiments/  evidence/screenshots/
src/app/  src/components/  src/features/  src/lib/  src/types/
tests/unit/  tests/integration/  tests/e2e/
evaluations/dataset/  evaluations/scripts/  evaluations/results/
.github/workflows/
~~~

AGENTS.md should explain the project, commands, branch workflow, TypeScript conventions, privacy, uncertainty handling, tests and documentation updates. Define scripts before relying on them. Suggested checks are npm ci, npm run lint, npm run typecheck, npm test, npm run test:integration, npm run build, npm run test:e2e and npm run evaluate. Use Vitest and Playwright. Serve the static export for browser tests. Prefer fixture-based CI and small, reviewable changes.

**Daily log template** — copy into evidence/daily-logs/day-NN.md.

~~~md
# Day NN · Date · Stage · Objective
- Issue, branch, starting commit and acceptance criteria
- Actual model, visible effort, rationale and any switch
- Sanitized prompt and Codex capabilities used
- What Codex produced and what I changed, accepted or rejected
- Commands, observed outcomes, failures, fixes and open risks
- Links to sanitized artifacts, PR, commit and CI run when available
- Minutes spent, usage if visible, lesson and next task
~~~

## Judging and handoff

| Criterion | Points | Evidence to link |
|---|---:|---|
| Lifecycle coverage and depth | 30 | All eight stages, each with a decision, artifact and verification |
| Codex capability use and fit | 25 | Research synthesis, planning, implementation, debugging, review and automation with human decisions |
| Model and reasoning-effort discipline | 20 | Actual session log, E1–E3 and reasons for changes |
| Working result and engineering craft | 15 | Live demonstration, passing checks, privacy tests, usable release and recovery |
| Problem worth solving and originality | 10 | Interview evidence, two alternatives, timed retrieval and resurfacing outcomes |

Start the evidence pack with the project and links. Follow the eight lifecycle sections with model comparisons, human judgment, outcomes and limitations. Link to actual artifacts. Target one useful entry per working day.

**Three-minute demo** — 0:00 problem, 0:20 sample import, 0:40 OCR and correction, 1:00 confirm task, 1:30 search, 1:50 Forgotten Gems, 2:10 local processing and backups, 2:30 Codex decision plus tests, 2:50 measured outcome, 3:00 finish.

Before submitting, verify the public repository and meaningful history on main, AGENTS.md, accessible evidence pack, and live URL or tested runnable release. Confirm the final release matches the demonstrated revision. Check links signed out. Save the receipt privately. The project is complete only when the submission is confirmed.
