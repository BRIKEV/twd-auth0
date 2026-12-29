# TWD + Auth0: a mini tutorial

A small notes app behind an [Auth0](https://auth0.com/) login, built with React and [React Router](https://reactrouter.com/), and tested with [TWD (Test While Developing)](https://twd.dev/). Use it to see how to test the pages behind a login without an Auth0 account, one step at a time.

![TWD sidebar next to a React notes app behind an Auth0 login: a test types a title and a text, the new note joins the list of the signed-in user, and then all fourteen tests run, with the new Team page among them](docs/twd-sidebar.gif)

Those are real tests, clicking through the real app in the browser. There is no Auth0 tenant and no backend running: TWD mocks every request.

| Step | What you get |
|---|---|
| [1. Watch tests in the browser](#1-watch-tests-in-the-browser) | A sidebar next to your app that runs tests while you code |
| [2. Read a test](#2-read-a-test) | Mock the API, use the page, check the result |
| [3. Test behind a login](#3-test-behind-a-login) | Signed in, signed out and expired, and what this does not prove |
| [4. Run them headlessly](#4-run-them-headlessly) | The same tests in the terminal, ready for CI |
| [5. Contract testing](#5-contract-testing) | Mocks that cannot drift from your OpenAPI spec |
| [6. Code coverage](#6-code-coverage) | Which lines your tests never reach |
| [7. Video of a test](#7-video-of-a-test) | A clip for whoever reviews your pull request |
| [8. All of it in CI](#8-all-of-it-in-ci) | Two short GitHub Actions workflows |

## Start

```sh
npm install
npm run dev
```

Open <http://localhost:5173>. The TWD sidebar is on the left.

With no backend, the page itself shows an error until you run a test. You need no `.env` file to run the tests. To sign in for real, see [Use the app by hand](#use-the-app-by-hand).

## 1. Watch tests in the browser

In the sidebar:

- Press **Run All**, or the play button next to one test.
- Set **Speed** to 300 or 600 ms to follow each step.
- Click through the log of a test to see every query, event and assertion.

Now edit [`src/twd-test/app.twd.test.ts`](src/twd-test/app.twd.test.ts) and save. The page reloads with your change, ready to run again.

All it takes is one plugin in [`vite.config.ts`](vite.config.ts), and it only runs in the dev server:

```ts
twd({
  testFilePattern: '/**/*.twd.test.ts',
  search: true, // filter box
  pace: true, // speed selector
}),
```

## 2. Read a test

Most tests have three parts: mock, act and check. This is a shorter version of one in `app.twd.test.ts`:

```ts
it("should add a note", async () => {
  // 1. Mock the API, always before the visit
  await mockSignedIn(); // GET /api/me answers with a user
  await mockNotes(); // GET /api/notes answers with an empty list
  await twd.mockRequest("createNote", {
    method: "POST",
    url: "/api/notes",
    response: noteCreatedMock,
    status: 201,
  });

  // 2. Use the page as a person would
  await twd.visit("/");
  await userEvent.type(await screenDom.findByLabelText("Title"), "New Note");
  await userEvent.click(await screenDom.findByRole("button", { name: "Add note" }));

  // 3. Check what happened
  const rule = await twd.waitForRequest("createNote");
  expect(rule.request).to.deep.equal({ title: "New Note", content: "" });
});
```

The queries come from [Testing Library](https://testing-library.com/docs/queries/about/), so they find elements by role, label or text.

After an action, React Router runs the loader of the page again. To see the new note in the list, mock `GET /api/notes` with the new data before you press the button.

That reload also decides when a test can end. Finish with something the page shows once it is idle, like the empty form or the error message. If a test ends in the middle of the reload, its mocks are gone, the request fails, and React Router stops with `Could not find a matching route for errors`, which breaks the tests that come after. This happened here in one of every four runs, until the form waited for the reload before showing its error.

More: [writing tests](https://twd.dev/writing-tests) and [API mocking](https://twd.dev/api-mocking).

## 3. Test behind a login

The frontend of this app has no Auth0 SDK. A small backend, [`backend-service`](backend-service), does the login (the pattern is called BFF, backend for frontend):

1. **Log In** is a plain link to `/auth/login`, a backend route that redirects to Auth0.
2. Auth0 sends the user back to `/auth/callback`. The backend exchanges the code for tokens, keeps them in the session and sets an HttpOnly cookie.
3. The page calls `GET /api/me`. A 200 means signed in, a 401 means signed out.

For the browser, a login is only the answer to `GET /api/me`. So there is no SDK to stub and no token to fake: the tests mock that request. The helpers are in [`authUtils.ts`](src/twd-test/authUtils.ts):

```ts
// Signed in
await mockSignedIn();

// Signed out: the backend answers with plain text, not JSON
await twd.mockRequest("me", {
  url: "/api/me",
  method: "GET",
  status: 401,
  response: "Unauthorized",
  responseHeaders: { "Content-Type": "text/plain" },
});
```

This makes the cases that are hard to reach with a real account easy to test:

| Case | Mock | What the test checks |
|---|---|---|
| Signed out | `/api/me` answers 401 | The page sends you to `/login` |
| The session ends while you write | `POST /api/notes` answers 401 | The action sends you to `/login` |
| A user with fewer permissions | `/api/members` answers without `update:members` | The roles are read-only |
| An admin loses the role with the page open | `PATCH /api/members/{id}` answers 403 | The reason appears and the page becomes read-only |
| The backend is down | `/api/me` answers 500 | You see an error, not the login |

For the second case, change the `me` mock to 401 before you press the button. If it still answers 200, the login page finds a session and sends you back.

### Roles and permissions

The [Team page](src/pages/Team/Team.tsx) lists everyone who has signed in, and an admin can change their roles. The backend decides who may do it, and tells the page with the data:

```json
{ "members": [], "permissions": ["read:members", "update:members"] }
```

So one page has two versions, and a test picks one with a mock. This is the read-only one, from [`team.twd.test.ts`](src/twd-test/team.twd.test.ts):

```ts
await mockMembers({ ...membersMock, permissions: ["read:members"] });
await twd.visit("/team");

await screenDom.findByText("Read-only access. Only an admin can change roles.");
expect(screenDom.queryAllByRole("combobox")).to.have.length(0);
```

Two details to know:

- Auth0 user ids have a pipe, as in `auth0|lena`, and the browser sends it encoded. Mock the encoded URL: `/api/members/auth0%7Clena`.
- The confirmation is a native `<dialog>` inside the page, so `screenDom` finds it. A dialog in a portal needs `screenDomGlobal`.

![A TWD test signed in as an Auth0 admin changes a teammate from Viewer to Editor in the React app: it picks the role, confirms it in a dialog, and the table and a message show the new role](docs/team-access.gif)

### What these tests do not prove

They stop where the browser leaves the app. They check that the **Log In** link points to `/auth/login` and that **Log Out** posts to `/auth/logout`, and they never follow them. A green run says nothing about:

- the Auth0 configuration: domain, client id, secret, callback and logout URLs
- the Auth0 login page, social logins or MFA
- the code exchange, the session cookie or its expiry
- the authorization in the backend: a mocked 401 does not prove that the API protects anything

The backend tests cover part of it, with Auth0 also mocked: the callback, the cookie, the 401 of each route, and who may change a role. They need a SQLite file and placeholder values, not a real tenant:

```sh
cd backend-service
npm install
cp .env.example .env
npm run db:push
npm test
```

For the rest, keep a few end-to-end tests against a test tenant, or sign in by hand before a release.

## 4. Run them headlessly

```sh
npm run test:ci
```

[`twd-cli`](https://twd.dev/ci-execution) starts the dev server, runs the tests in headless Chrome and stops the server. It writes a report to `.twd/report/index.html`.

Some useful options:

```sh
# Only the tests whose name matches
npx twd-cli run --test "add a note"

# Look for flaky tests: slow down the CPU and repeat
npx twd-cli run --cpu-throttle 6 --repeat 5
```

Lint the tests in seconds, without a browser:

```sh
npm run lint:twd
```

## 5. Contract testing

A mock can be wrong and the test still passes. To avoid that, `twd-cli` checks every mock against [`contracts/bff-3.0.json`](contracts/bff-3.0.json), the OpenAPI spec of the backend.

Try it. In [`src/twd-test/mocks/notes.json`](src/twd-test/mocks/notes.json), send the date as a number:

```diff
  "content": "Before the end of the month.",
- "createdAt": "2026-03-02T09:30:00.000Z"
+ "createdAt": 1772443800000
```

Run `npm run test:ci` again. The tests still pass, but the run now fails:

```
MOCK ✗ GET /notes (200) — mock "getNotes" — in "Notes page > should add a note and show it in the list"
    → response.notes[0].createdAt: expected string,null, got number
```

This example is not made up. Before the contract, the types of this app said `createdAt` was a number, and the mock of a new note did not have the `note` object that the backend sends. All the tests passed.

The setup is in [`twd.config.json`](twd.config.json):

```json
"contracts": [
  {
    "source": "./contracts/bff-3.0.json",
    "baseUrl": "/api",
    "mode": "error",
    "strict": true
  }
]
```

The contract also describes the errors, with their content type. If you mock a 401 as JSON, you get a warning (⚠), because the backend answers with plain text. Warnings do not fail the run.

More: [contract testing](https://twd.dev/contract-testing).

## 6. Code coverage

`npm run test:ci` also collects coverage. Print it, or open it as a page:

```sh
npm run collect:coverage:text
npm run collect:coverage:html   # then open coverage/index.html
```

If `npm run dev` is still running, stop it first. `twd-cli` would use that server, which has no coverage turned on.

Look at the uncovered lines rather than the total. The branch column looks low because the React Compiler adds its own cache branches to each component: [`LoginButton.tsx`](src/components/LoginButton.tsx) has no condition and still shows 50%.

More: [coverage](https://twd.dev/coverage).

## 7. Video of a test

```sh
npx twd-cli run --record --test "add a note"
```

This needs [ffmpeg](https://ffmpeg.org/) 8 or later. You get one clip per test in `.twd/report/recordings/`, without the sidebar.

In a pull request, add the `record` label. The recording workflow then records the tests the branch added and comments a link to the videos. See it in [#2](https://github.com/BRIKEV/twd-auth0/pull/2).

The size and speed of the clips are under `record` in `twd.config.json`.

More: [recording](https://twd.dev/recording).

## 8. All of it in CI

| Workflow | When it runs | What it does |
|---|---|---|
| [`ci.yml`](.github/workflows/ci.yml) | Pushes and pull requests to `main` | Lints and runs the tests, comments the contract report on the pull request and prints the coverage |
| [`twd-record.yml`](.github/workflows/twd-record.yml) | A pull request gets the `record` label | Records the tests the branch added and comments a link to the videos |

Neither workflow needs a secret: there is no Auth0 domain or client id to configure, because the tests never open Auth0.

## Use the app by hand

You need an Auth0 application of type Regular Web Application, with `http://localhost:5173/auth/callback` as callback URL and `http://localhost:5173/` as logout URL.

```sh
cd backend-service
npm install
cp .env.example .env   # then write your domain, client id and client secret
npm run db:push        # creates the SQLite tables
npm run dev            # port 3000
```

In another terminal, run `npm run dev` in the root folder and open <http://localhost:5173>. Vite sends `/auth` and `/api` to the backend.

The first user who opens the Team page, or the notes, becomes the admin. The next ones are viewers until an admin changes their role. These roles are in the SQLite database of the example, not in Auth0.

The backend is a small example, not a login to copy into production. It does not send a `state` value to Auth0, it reads the ID token without checking its signature, and its cookie works without HTTPS. Auth0 has an [Express SDK](https://github.com/auth0/express-openid-connect) that takes care of those checks.

## Project structure

```
contracts/               # OpenAPI spec the mocks are checked against
src/
├── api/                 # API client: session, notes and members
├── components/          # Page shell, notes form and shadcn/ui components
├── pages/               # Notes, Team and Login, with their loaders and actions
├── routes.tsx           # Route table
└── twd-test/            # TWD tests, their mocks and the session helpers
backend-service/         # Express backend: Auth0 login, session, notes and members API
twd.config.json          # twd-cli: dev server, contracts, coverage and recording
```

## Other commands

| Command | What it does |
|---|---|
| `npm run build` | Type-checks and builds for production, without TWD or its service worker |
| `npm run preview` | Serves the production build |
| `npm run lint` | Runs ESLint on the whole project |

## Learn more

- [TWD documentation](https://twd.dev/)
- [Auth0 documentation](https://auth0.com/docs)
- [React Router documentation](https://reactrouter.com/)
- The same idea in other projects: [React Router](https://github.com/BRIKEV/twd-react-router), [VanJS](https://github.com/BRIKEV/twd-vanjs-example), [Vue](https://github.com/BRIKEV/twd-vue-example) and [Angular](https://github.com/BRIKEV/twd-angular-example)
