# SnapIntent

Read SPEC.md for product requirements and README.md for the local workflow. Use a feature branch from main. Review the diff and verify changes before pushing for review.

- Keep the Next.js export static. Use strict TypeScript and local dependencies. Treat recognized text as plain untrusted data. Require confirmation for actions and leave ambiguous dates blank.
- Use synthetic images. Never commit private notes, backups, real screenshots, secrets or test traces.
- In a fresh checkout run `npm ci`. Use `npm run dev` for development. Use `npm run build` and then `npm start` for the exported app on loopback port 3000. On Windows PowerShell use `npm.cmd`. Stop the development server before rebuilding in the same directory.
- Run `npm run verify` for lint, strict type checking, Vitest, a fresh static build and all Playwright tests with traces off. After a build, `npm run test:static` checks HTML, assets, keyboard navigation and dialog focus. Tests start a separate static server on 127.0.0.1:3176 and refuse to reuse an existing listener. Use Edge on Windows or install Playwright Chromium elsewhere.
- Keep private images, OCR, queries, vectors and captions on the device. Fetch pinned models only during asset preparation. At runtime load the workers, language files and inference assets from the app origin. Never add analytics, hosted inference, paid APIs or user data to build inputs or evidence.
- Use disposable browser profiles and fictional samples for verification. Keep covered previews free of identifying text and thumbnails. Test Tab, Shift+Tab, Enter, Space and Escape when changing dialogs. Return focus to the invoking control when available.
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
