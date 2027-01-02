# 2027-01-02 · Day 21 · Automated checks

Started at `489b6db` on `feature/project-setup`. The Day 21 branch is `feature/day-21-checks`. The user authorized a push and a draft PR without merging. The existing feature branch is the base so the review covers this change alone. No issue was opened.

The plan recommends GPT-6.2 Sol at Medium for connecting existing checks. Picker labels, effort and usage metrics were unavailable. No model switch was verified.

## Workflow

The [workflow](../../.github/workflows/verify.yml) checks pushes and pull requests. One standard Ubuntu runner uses Node 24, locked npm dependencies and Playwright Chromium. Separate steps report lint, TypeScript, unit tests, the filtered static build and browser tests. Superseded runs of the same event and ref are canceled. A 25-minute timeout bounds each job.

GitHub reported the repository as public. [Standard hosted runners in public repositories are free](https://docs.github.com/en/billing/concepts/product-billing/github-actions). The job skips nonpublic repositories. It requests read-only contents access, disables persisted checkout credentials and npm caching, and uses no project secrets, artifact uploads or traces. Both actions are pinned to release commits. Cloudflare deployment remains independent.

## Failure caught before release

On Windows, running `node scripts/check-pages.mjs` after the normal static build failed with `Unexpected export entry: samples/code1.jpeg`. Next copies the entire public folder. The workflow uses the existing `build:pages` command to isolate the generated sample copies and check the reviewed export before running browser tests. No original images were edited or added to the change.

## Verification

Windows `npm.cmd run verify` passed lint, strict TypeScript, 153 unit tests, the static build and 59 Edge tests. After the rejection above, `node scripts/check-pages.mjs --filter-samples` and a second check without filtering both passed with 83 files and a maximum size of 22,000,000 bytes. Local YAML assertions checked both triggers, action pins, read permissions, runner and required commands.

See the [local commands](../../README.md#continuous-integration) and [workflow history](https://github.com/codeschnell/snapintent/actions/workflows/verify.yml). Review both event types before merging. Time was not tracked.
