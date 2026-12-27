# SnapIntent

Read SPEC.md for product requirements and README.md for the local workflow. Use a feature branch from main. Review the diff and verify changes before pushing for review.

- Keep the Next.js export static. Use strict TypeScript and local dependencies. Treat recognized text as plain untrusted data. Require confirmation for actions and leave ambiguous dates blank.
- Use synthetic images. Never commit private notes, backups, real screenshots, secrets or test traces.
- Install with npm ci. Run npm run dev for local development. Check npm run lint, npm run typecheck, npm test, npm run build and npm run test:e2e. npm start serves out on loopback.
- Add focused tests with behavior changes. Update README and verification notes when commands or coverage change. Record only observed results.
- Keep raw interviews and receipts outside tracked folders. Put local material in private/. Check staged paths and contents before committing.
- Copy evidence/session-template.md into evidence/daily-logs/day-NN.md for each session. Keep the actual picker setting separate from the recommendation. Leave unverified checklist items open.
