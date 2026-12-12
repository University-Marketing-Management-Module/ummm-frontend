# Frontend Conventions

## Run
```
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL if the backend is not on localhost:8080
npm run dev                    # http://localhost:3000
npm run build                  # must pass before every PR
```
Backend must be running on port 8080 (`mvn spring-boot:run`).

## Folder rules
- `src/app/` = routes only (thin). A route file just imports a page component.
  - `src/app/(public)/...` no login (home, enquiry, status, start application)
  - `src/app/staff/...` staff login
  - `src/app/applicant/...` applicant login or link/OTP token
- `src/devN/<module>/` = your module: `pages/`, `components/`, `api.ts`, `types.ts`. Edit only your own `devN` folder.
- `src/shared/` = shared code. Do not edit directly; ask in the team chat or open a small PR.
  - `shared/components` UI parts, `shared/lib/api-client.ts` API calls, `shared/types` shared types, `shared/hooks` hooks.

Example: route `src/app/staff/events/page.tsx`
```tsx
import EventsPage from "@/dev4/marketing/pages/EventsPage";
export default EventsPage;
```

## Calling the backend
Never use `fetch` directly. Use `api()` from `@/shared/lib/api-client`, inside your module's `api.ts`.
```ts
import { api } from "@/shared/lib/api-client";
export const getApplication = (id: number, token?: string) => api<Application>(`/applications/${id}`, { token });
```
Options: `token` (JWT), `otpToken` (X-Otp-Token), `linkToken` (X-Link-Token).
Endpoints and shapes: `docs/API_CONTRACT.md`.

## Errors
Every failed call throws `{status, code, message, fields}` (type `ApiError`). Show it with `<ErrorMessage error={e} />`.
`fields` has per-field messages: pass them to `error=` of `TextInput` / `Select`.

```tsx
try { await save(); } catch (e) { setError(e); }
```

## Shared components (`@/shared/components`)
Button (variant: primary/secondary/danger, loading), TextInput, Select, Table, Modal, Spinner, ErrorMessage, Header, Footer.
Use them instead of writing your own. Missing one? Ask first, then add it in a small PR.

## Style
- Tailwind classes only. No inline styles, no new CSS files. Brand colour: `bg-brand`, `text-brand`.
- Components: `PascalCase.tsx`. Other files: `camelCase.ts`.
- Pages that use state, forms or click handlers start with `"use client";`.
- Use the `@/` import alias (`@/shared/...`), not long `../../` paths.
- No secrets in code. Only `NEXT_PUBLIC_` env vars are visible to the browser.

## Git
- Branch `devN/<feature>`, commit `type(scope): description`, PR to `develop` with the PR template.
- Run `npm run build` before pushing. Merge `develop` into your branch daily.
