# Frontend Conventions

## Run
```
npm install
cp .env.example .env.local     # set NEXT_PUBLIC_API_URL if the backend is not on localhost:8080
npm run dev                    # http://localhost:3000
npm test                       # must pass before every PR
npm run build                  # must pass before every PR
```
Backend must be running on port 8080 (`mvn spring-boot:run`).

## Folder rules
- `src/app/` = routes only. A route file just imports a page component.
  - `(public)/` no login, `staff/` staff login, `applicant/` applicant login or link/OTP token.
- `src/devN/<module>/` = your module. Edit only your own `devN` folder.
- `src/shared/` = used by two or more modules. Change it through a small PR, announced in the team chat.

```
src/devN/<module>/
  pages/          puts the screen together
  components/     display
  hooks/          loading, saving, form state
  api.ts          backend calls only
  types.ts        data shapes
  constants.ts    fixed values
  utils.ts        validation and formatting
  utils.test.ts   tests
```
Every module has this same structure. Fill in the files as you build.

Route example, `src/app/staff/events/page.tsx`:
```tsx
import EventsPage from "@/dev4/marketing/pages/EventsPage";
export default EventsPage;
```
Layouts already provide `<main>` and padding, so pages don't add their own.

## Layers
page -> hook -> api.ts -> `api()`. Pages and components don't call `api.ts` directly.

## Calling the backend
Never use `fetch` directly. Use `api()` from `@/shared/lib/api-client`, inside your module's `api.ts`.
Both plain functions and one object per module (`leadApi.getLead`) are fine.
Pass `token`, `otpToken` or `linkToken` where the endpoint needs it.
Endpoints and shapes: `docs/API_CONTRACT.md`. Add an endpoint there before you call it.
One shared login and token helper will be owned by Dev1. Until then, keep any temporary sign-in in one file.

## Errors and validation
- Failed calls throw `ApiError` `{status, code, message, fields}`. Show it with `<ErrorMessage error={e} />`.
- Pass `fields` messages to `error=` of `TextInput` / `Select`.
- Decide by `code` or `status`, not by the message wording.
- Every data screen handles loading, empty and error states.
- Form checks go in `utils.ts`, each with a test.

## Code quality
- No `any`.
- No unexplained numbers, roles, limits or repeated messages in logic. Put them in `constants.ts`.
- One short comment on each file's main function. No commented-out code.
- Keep indentation consistent.

## Style
- Tailwind classes only. No inline styles, no new CSS files. Brand colour: `bg-brand`, `text-brand`.
- Use shared components: Button, TextInput, Select, Table, Modal, Spinner, ErrorMessage, Header, Footer.
  Need Toast, Switch, EmptyState or another one? Ask, then add it to `shared/components`.
- Components: `PascalCase.tsx`. Other files: `camelCase.ts`.
- Files that use state, effects or event handlers start with `"use client";`.
- Use the `@/` import alias, not `../../` paths.
- No secrets in code. Only `NEXT_PUBLIC_` variables reach the browser.

## Git
- Branch `devN/<feature>`, commit `type(scope): description`, PR to `develop` with the PR template.
- Merge `develop` into your branch daily.
