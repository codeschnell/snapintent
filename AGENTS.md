# SnapIntent

Read SPEC.md for product requirements and README.md for the local workflow. Use a feature branch from main. Review the diff and verify changes before pushing for review.

- Keep the Next.js export static. Use strict TypeScript and local dependencies. Treat recognized text as plain untrusted data. Require confirmation for actions and leave ambiguous dates blank.
- Use synthetic images. Never commit private notes, backups, real screenshots, secrets or test traces.
- Install with npm ci. Run npm run dev for local development. Check npm run lint, npm run typecheck, npm test, npm run build and npm run test:e2e. npm start serves out on loopback.
- Add focused tests with behavior changes. Update README and verification notes when commands or coverage change. Record only observed results.
- Keep raw interviews and receipts outside tracked folders. Put local material in private/. Check staged paths and contents before committing.
- Copy evidence/session-template.md into evidence/daily-logs/day-NN.md for each session. Keep the actual picker setting separate from the recommendation. Leave unverified checklist items open.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
