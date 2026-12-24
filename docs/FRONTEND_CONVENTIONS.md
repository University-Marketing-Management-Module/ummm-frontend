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

## How to add a page
1. Write the screen in your module's `pages/`, for example `src/dev4/marketing/pages/CampaignsPage.tsx`. Its calls go in `api.ts`, its types in `types.ts`.
2. Add a route file that only imports it, in the folder for who may open it, for example `src/app/staff/campaigns/page.tsx`:
```tsx
import CampaignsPage from "@/dev4/marketing/pages/CampaignsPage";
export default CampaignsPage;
```
3. Add a link to it in that area's layout `Header` links, run `npm run build`, open a PR.

Layouts already provide `<main>` and padding, so pages don't add their own.

## Layers
page -> hook -> api.ts -> `api()`. Pages and components don't call `api.ts` directly.

## Calling the backend
Never use `fetch` directly. Use `api()` from `@/shared/lib/api-client`, inside your module's `api.ts`.
Both plain functions and one object per module (`leadApi.getLead`) are fine.
```ts
import { api, buildQuery } from "@/shared/lib/api-client";
import type { PageResponse } from "@/shared/types/api";

export const getCampaigns = (active?: boolean) =>
        api<PageResponse<Campaign>>("/campaigns" + buildQuery({ active }));
```
- If someone is logged in, the access token is added automatically. You do not pass `token`.
- Guests (no login) pass their token: `{ linkToken }` or `{ otpToken }`.
- Upload a file: `api("/applications/1/documents", { method: "POST", body: formData })` with a `FormData` body.
- Download a file: `apiBlob("/documents/5/file")`.
- Options: `token` (use a specific JWT, no automatic refresh), `auth: false` (send no token).
  Endpoints and shapes: `docs/API_CONTRACT.md`. Add an endpoint there before you call it.

## Login
- `login(email, password)` and `logout()` are in `@/shared/lib/auth`. The session (access and refresh token) is kept in `sessionStorage` for the tab.
- If the server answers 401, the client refreshes the access token once and repeats the request. If the refresh fails, the user is logged out and must log in again.
- `useSession()` gives the current session (`userType`, `roles`) or `null`.
- `<RequireAuth userType="STAFF">` hides a screen from people who are not logged in. This only hides the screen. The backend checks every request again.

## Loading data
```tsx
const { data, loading, error, reload } = useAsync(() => getCampaigns(active), [active]);
if (loading) return <Spinner />;
if (error) return <ErrorMessage error={error} />;
```
Use `useAsync` inside your module's hooks. Lists from the backend are `PageResponse<T>`: `content`, `page` (starts at 0), `size`, `totalElements`. Show them with `Table` and `Pagination`.

## Errors and validation
- Failed calls throw `ApiError` `{status, code, message, fields}`. Show it with `<ErrorMessage error={e} />`.
- Pass `fields` messages to `error=` of `TextInput` / `Select` / `Textarea`.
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
- Shared components (`@/shared/components`): Button, TextInput, Textarea, Checkbox, FileInput, Select, Table, Pagination, Badge, Modal, Spinner, ErrorMessage, Header, Footer, RequireAuth.
  Need Toast, Switch, EmptyState or another one? Ask, then add it to `shared/components`.
- Components: `PascalCase.tsx`. Other files: `camelCase.ts`.
- Files that use state, effects or event handlers start with `"use client";`.
- Use the `@/` import alias, not `../../` paths.
- No secrets in code. Only `NEXT_PUBLIC_` variables reach the browser.

## Git
- Branch `devN/<feature>`, commit `type(scope): description`, PR to `develop` with the PR template.
- Merge `develop` into your branch daily.