# TWD Project Patterns

## Project Configuration

- **Framework**: React 19 + React Router 7 (data router, `createBrowserRouter`)
- **Vite base path**: /
- **Dev server port**: 5173
- **App URL**: http://localhost:5173
- **Dev command**: npm run dev
- **Default branch**: main
- **Entry point**: src/main.tsx
- **Public folder**: public/
- **Test location**: src/twd-test/, with JSON mocks in src/twd-test/mocks/
- **Type-check and build**: npm run build
- **Test lint**: npm run lint:twd
- **Closing run**: full suite

TWD is wired through the `twd()` Vite plugin in `vite.config.ts` — there is no TWD code in `src/main.tsx`.

### Runner Commands

twd-cli drives its own headless browser and starts the app itself via `webServer` in `twd.config.json` (`npm run dev:ci -- --strictPort`). If `http://localhost:5173` is already answering, it reuses that server.

```bash
# Run all tests
npm run test:ci

# Run specific tests by name (matches "suite > test", case-insensitive; repeatable)
npx twd-cli run --test "should render the list"
npx twd-cli run --test "should create" --test "should show the error"

# Only the tests this branch added or changed
npx twd-cli run --changed-since origin/main

# Look for flaky tests
npx twd-cli run --cpu-throttle 6 --repeat 5

# Record a run to video (one clip per matched test, needs ffmpeg)
npx twd-cli run --record --test "should render the list"
```

Every run writes `.twd/report/`: `run.json` (the result), `summary.md` and `index.html`. The folder is replaced on each run.

## Standard Imports

```typescript
import { twd, userEvent, screenDom, expect } from "twd-js";
import { describe, it, beforeEach, afterEach } from "twd-js/runner";
import { mockNotes, mockSignedIn, mockSignedOut } from "./authUtils"; // the session, as the BFF reports it
```

## Visit Paths

```typescript
await twd.visit("/");
await twd.visit("/login");
await twd.visit("/team");
```

## Standard beforeEach / afterEach

```typescript
beforeEach(() => {
  twd.clearRequestMockRules();
});

afterEach(() => {
  twd.clearRequestMockRules();
});
```

No store or cache to reset: the data lives in the React Router loaders, and `twd.visit()` leaves the current screen first, so each visit starts with a new component and new data.

After an action, React Router runs the loaders again. Mock the `GET` with the new data before the submit.

End a test only when that reload has finished: wait for something the page shows when it is idle, like the error message or the empty form. If the test ends before, its mocks are cleared, the late request fails, and React Router throws "Could not find a matching route for errors", which breaks every test after it.

## Contract Validation

`twd.config.json` checks the mocks under `/api` against `contracts/bff-3.0.json` in strict `error` mode. The spec describes `backend-service/routes`, errors included:

- `401` is `text/plain` with the body `Unauthorized` (Express `sendStatus`)
- `500` is `text/html` (Express error handler)
- other errors are JSON: `{ "error": "..." }`

Set `responseHeaders: { "Content-Type": ... }` in the mock of a 401 or a 500.

## API Service Types

Service/API types are located in: `src/api/` (axios client in `client.ts`, `auth.ts`, `notes.ts`, `members.ts`)

Read files in this folder to understand endpoint URLs and response shapes when writing mock data.

## CSS / Component Library

- **Library**: Tailwind CSS 4 + shadcn/ui (`src/components/ui/`)
- **Docs**: https://ui.shadcn.com/docs/components

When writing tests, refer to library docs for correct ARIA roles and component structure.

## Third-Party Modules

"Test what you own, mock what you don't." These external modules should be stubbed in tests:

| Module | Import Pattern | Stub Strategy |
|--------|---------------|---------------|
| Auth0 (via the BFF in `backend-service/`) | No Auth0 SDK in the frontend. The session is an HttpOnly cookie and the app calls `GET /api/me` (`src/api/auth.ts`) | Mock the network, not a module: `mockSignedIn()` (200 + user) or `mockSignedOut()` (401) in `src/twd-test/authUtils.ts`. No Sinon needed. |

Register `mockSignedIn()` or `mockSignedOut()` before `twd.visit(...)`. For a session that ends in the middle of a test, answer 401 to the next request and call `mockSignedOut()` before it: the login loader calls `/api/me` too.

`/auth/login` and `/auth/logout` are full page navigations to the BFF. Assert the `href` or the form action, never follow them. Use placeholder users (`auth0|ana`, `ana@example.com`), never a real tenant, client id or user id.

## Permissions

`GET /api/members` returns `permissions`. With `update:members` the Team page shows a select for each member, without it only badges. Pick the version with the mock. User ids are encoded in URLs: `/api/members/auth0%7Clena`.

## Portals and Dialogs

The role confirmation is a native `<dialog>` inside the root, so `screenDom` finds it.


Use `screenDomGlobal` instead of `screenDom` for elements rendered in portals (modals, dropdowns, tooltips):

```typescript
import { screenDomGlobal } from "twd-js";
const modal = screenDomGlobal.getByRole("dialog");
```
