# dev5/routing
To build: groups, workload, reassign, flag review.

Build each screen in this order:
1. `types.ts`: data shapes from `docs/API_CONTRACT.md`.
2. `api.ts`: backend calls.
3. `hooks/`: loading, saving, error state.
4. `pages/` and `components/`: Tailwind and `@/shared/components`.
5. `utils.ts` and `utils.test.ts`: form checks and tests.
6. Route: `src/app/<public|staff|applicant>/<name>/page.tsx` that imports the page.

Full rules: `docs/FRONTEND_CONVENTIONS.md`.
