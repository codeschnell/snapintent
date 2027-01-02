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

The first [push](https://github.com/codeschnell/snapintent/actions/runs/53254793731) and [pull request](https://github.com/codeschnell/snapintent/actions/runs/53254809192) runs failed the release check on Ubuntu. Next emitted `_not-found/__next._not-found.__PAGE__.txt` where Windows emitted `_not-found/__next._not-found/__PAGE__.txt`. Both paths now consume the same required entry. A regression test accepts either format and rejects a missing segment, both variants together and an extra sample. Local lint, type checks, the Windows export and 154 unit tests passed after this fix.

The [next PR run](https://github.com/codeschnell/snapintent/actions/runs/53255076613) passed the export check. Two browser tests reloaded immediately after clicking Save and observed the old category or a missing task. Both now wait for the review dialog to close after the write succeeds and for the gallery to load before switching views. The saved-value assertions remain in place. Three local repetitions of each test passed, along with lint and type checking.

See [draft PR #1](https://github.com/codeschnell/snapintent/pull/1/checks) for current results, the [local commands](../../README.md#continuous-integration) and the [workflow history](https://github.com/codeschnell/snapintent/actions/workflows/verify.yml). Time was not tracked.
