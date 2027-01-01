# Day 18 · Privacy and correctness

2027-01-01 · Review · Started at `08c0813` on `feature/project-setup`. No new public issue. The user requested the Day 18 review and a short summary.

The plan recommends High effort for the review. The spec lists GPT-6.3 Astra at Medium. No verified picker, model switch, usage or overall work time was available. The active coding session performed a read-only pass before writing tests and fixes. This was not an independent external audit.

## Findings and decisions

The [review](../../docs/06-review/day-18-privacy.md) links both original defects and the fixes. The two new deletion checks failed against the prior export with fictional data. A stale confirmation removed a newer task. The second tab kept a deleted image open. The new transaction rejects stale confirmations and the review now requires a live record. The important distinction is between user edits and routine background updates.

The [request inspection and validation checks](../../tests/e2e/privacy.spec.ts) counted 39 local GET requests with no unexpected requests, bodies, content markers or WebSockets. Malformed JSON and a disguised non-image were rejected. Restore remains excluded per the owner's decision.

## Verification

`npm.cmd run verify` passed lint, strict TypeScript, 153 unit tests, a fresh static build and 58 browser tests with tracing off. The browser suite took 2.2 minutes. Both previously failing cases passed. The HTML served by localhost on port 3000 matched the new export. No critical issue remains open among the reproduced findings. [SECURITY.md](../../SECURITY.md) documents limits, including unsaved drafts in another tab and the lack of encryption.

No commit, review by another person or CI result recorded here. Day 19 calls for observing five participants using fictional samples.
