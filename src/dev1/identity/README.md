# dev1/identity
To build: login, staff accounts, roles, templates, form config.

Build each screen in this order. Fill in the files as you go:
1. `types.ts`: data shapes from `docs/API_CONTRACT.md`.
2. `api.ts`: backend calls, using `api()` from `@/shared/lib/api-client`.
3. `constants.ts`, `utils.ts`, `utils.test.ts`: fixed values, form checks, tests.
4. `hooks/`: loading, saving, error state.
5. `pages/` and `components/`: Tailwind and `@/shared/components`.
6. Route: `src/app/<(public)|staff|applicant>/<name>/page.tsx` that imports the page.

Full rules: `docs/FRONTEND_CONVENTIONS.md`.
