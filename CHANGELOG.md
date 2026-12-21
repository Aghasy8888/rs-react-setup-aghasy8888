# Decision log — Character Catalog (Task 2)

## 2026-12-17 — GitHub Pages deploy

- **Did:** Cherry-picked `d3720c7` onto `routing_aghasy8888`: `deploy` script (`pnpm build && gh-pages -d dist`), `gh-pages` devDependency, and Vite `base: '/rs-react-setup-aghasy8888/'`. Regenerated `pnpm-lock.yaml` here because the lockfile from the other branch conflicted.
- **Options considered:** Reuse the GitHub Pages commit from `functional-components_aghasy8888`, or set up a new deploy target.
- **Decision & justification:** Cherry-pick that commit so this branch can be deployed the same way.
- **Concepts explained:** A cherry-pick copies one commit onto the current branch. The lockfile was regenerated with `pnpm install` instead of hand-merging the other branch's lockfile.
- **TODO:** Run `pnpm deploy` when the site should be published. App features (router, pages, tests) are still ahead.

## 2026-12-17 — Router choice

- **Did:** No app code. Recorded the router for the catalog.
- **Options considered:** React Router vs TanStack Router. Criteria: nested layout, params, and search params this app will use; where loading and errors live; learning cost; pairing with a later stack (Path A React Router → Redux Toolkit → RTK Query, Path B TanStack Router → Zustand → TanStack Query, Path C React Router → Zustand → TanStack Query). Reading: `docs/router.md` (Getting Started, API Reference) and the TanStack Router docs.
- **Decision & justification:** React Router. "The catalog needs a parent layout, a nested route whose Outlet is the detail pane, a route param for the selected item, and search params for the page and the filter. React Router covers that with nested routes, Outlet, useParams, and useSearchParams, without a typed route tree. This also fits Path A afterward: Redux Toolkit, then RTK Query. TanStack Router’s type-safe search params matter when the URL state gets complex. This catalog’s page and search strings do not need that."
- **Concepts explained:** A router matches the URL to screens. A nested layout stays on screen while a child route changes. Search params and route params are two different places a value can live in the URL.
- **TODO:** Lock data mode vs declarative mode, then the URL schema, before any router code.
- **Skills used:** /options, /log-decision, /explain

## 2026-12-17 — Declarative mode

- **Did:** No app code. Recorded how data will be loaded.
- **Options considered:** Declarative mode (`BrowserRouter`, `Routes`, `Route`, components fetch) vs data mode (`createBrowserRouter`, `RouterProvider`, route `loader`s). Criteria: how many screens fetch, who owns the detail loading indicator while the list stays visible, how a unit test supplies fake data, whether navigation waits for data. Reading: `docs/router.md` → Getting Started and the data-router links; declarative installation/routing; `RouterProvider`.
- **Decision & justification:** Declarative mode. "Only the list and detail screens fetch data, so component-level fetching is sufficient. It allows the detail view to manage its own loading and error states while keeping the list visible, and lets us test data fetching by mocking fetch around rendered components. Navigation can happen immediately without waiting for the data to load."
- **Concepts explained:** In declarative mode the router matches the URL and renders the component; the component starts the request and renders loading and error itself. In data mode a loader can run as part of the navigation.
- **TODO:** Lock the URL schema, then install React Router and add the first routes.
- **Skills used:** /options, /log-decision

## 2026-12-17 — URL schema

- **Did:** No app code. Recorded the URL shape for page, search, and the selected character.
- **Options considered:** Query for page and search plus a path param for the character (`/?page=2&search=rick`, `/5?page=2&search=rick`); path segments for page and character with search in the query (`/2?search=rick`, `/2/5?search=rick`); all three in the query string (`/?page=2&search=rick&details=5`). Criteria: a detail route with a param rendered through the list `Outlet`; shareable links; Back/Forward; resetting page to 1 when search changes; an explicit page on the first visit. Reading: `docs/router.md` → URL values, `useSearchParams`, `useParams`.
- **Decision & justification:** List `/?page=2&search=rick`, detail `/5?page=2&search=rick`, first visit `/?page=1`. "The character ID is a path parameter in a child route, so the detail gets its own matched route and renders through the list's Outlet. Page and search remain in the query string, making it easy to reset the page to 1 when the search changes while preserving the current URL structure. Opening or closing a character updates the URL while preserving the page and search, so direct links and browser Back and Forward navigation restore the correct list and detail state."
- **Concepts explained:** A path param (`:id`) creates a matched child route. A query param (`page`, `search`) stays on the URL without adding a route. Both are part of a shareable link.
- **TODO:** Install `react-router` and wrap the app in `BrowserRouter` with the GitHub Pages basename. Route table comes after that.
- **Skills used:** /options, /log-decision

## 2026-12-17 — Mount BrowserRouter

- **Did:** Student installed `react-router` `^8.5.4` and wrapped `<App />` in `BrowserRouter` with `basename="/rs-react-setup-aghasy8888"`. The coaching comment in `src/main.tsx` stayed in place. No routes yet.
- **Options considered:** None new. This follows the logged declarative-mode decision and the Vite `base` already chosen for GitHub Pages.
- **Decision & justification:** Declarative mode, already logged. `BrowserRouter` is the SPA entry, and the basename matches the deployed folder so later routes resolve on localhost and on GitHub Pages.
- **Concepts explained:** `basename` is the directory prefix the router strips off before matching. Vite's `base` has a trailing slash; the router basename does not.
- **TODO:** Add the route table: layout, catalog with a nested `:id` outlet, About, and 404. No fetching yet.
- **Skills used:** /log-decision

## 2026-12-17 — Route table

- **Did:** Student added the declarative route tree in `App.tsx`: `RootLayout` at `/`, a pathless `CatalogPage` with an index state "No character selected" and a child `:id` detail, plus `/about` and a splat 404. Nav links use `NavLink`. The unit smoke test renders `App` inside `MemoryRouter`. Global CSS and module CSS were added. No fetching yet.
- **Options considered:** None new. The tree follows the logged URL schema and declarative mode.
- **Decision & justification:** Already logged. The detail is a child route so it renders in the catalog `Outlet`; page and search stay in the query string.
- **Concepts explained:** A pathless parent route stays mounted for both the index and `:id`. `Outlet` is the slot where the matched child appears. `MemoryRouter` gives the test a location without a browser.
- **TODO:** Fix `basename` so a reload of the catalog link stays inside the Vite base. Then read `page` from the URL and load the list.
- **Skills used:** /log-decision

## 2026-12-17 — Basename trailing slash

- **Did:** Student set `BrowserRouter` `basename` to `"/rs-react-setup-aghasy8888/"`, the same string as Vite's `base`. Pages were moved into per-page folders with `src/pages/index.ts`.
- **Options considered:** Basename without a trailing slash, or with one so a link to `/` keeps the slash Vite serves.
- **Decision & justification:** Keep the trailing slash. A home link is built from the basename alone, so without the slash the catalog address was `/rs-react-setup-aghasy8888?page=1` and a reload missed the app.
- **Concepts explained:** `prependBasename` returns the basename unchanged when the pathname is `/`, then the search string is appended. The slash has to already be on the basename.
- **TODO:** Read `page` from the URL, normalize a missing or invalid page to `1`, and render the character list from the API.
- **Skills used:** /log-decision

## 2026-12-18 — Note

`CHANGELOG.md` was edited directly by the student (not through the AI-maintained record): the router-choice entry's skills line now includes `/explain`.

## 2026-12-18 — Character list from the URL

- **Did:** Student added a typed Rick & Morty fetch (`fetchCharacters`), page-param helpers, and `useCharacterPage`. `CatalogPage` redirects a missing or invalid `page` to `page=1` with `replace`, then renders loading, the API error, an empty state, or the character names. The in-flight request is aborted on cleanup.
- **Options considered:** None new. Fetching stays in the component layer, as logged for declarative mode. `page` and `search` stay in the query string.
- **Decision & justification:** Already logged. The page in the URL chooses which character page is requested.
- **Concepts explained:** `AbortController` drops a response after the page or search changes. `replace` on the invalid-page redirect keeps the broken URL out of the back stack.
- **TODO:** Add previous/next controls that write `page` into the URL and keep `search`.
- **Follow-up:** `deriveRequest` now returns `page: null` while the stored page belongs to a different URL, so the list shows "Loading…" instead of the previous names. That edit is in the working tree; the staged copy of `src/helpers/character-request.ts` still has `previousPage` until it is added again.

## 2026-12-18 — Review of completed features

- **Did:** Compared the finished features with the task requirements. No application code changed.
- **Decision & justification:** Unresolved (not student's call) — review only. The 404 matching question is still open.
- **Concepts explained:** A dynamic segment matches any single path piece, so that URL is a matched route.
- **TODO:** Decided in the next entry.
- **Skills used:** /review

## 2026-12-18 — Unknown one-segment URL

- **Did:** No app code. Recorded when a one-segment path is the 404 page.
- **Options considered:** The review finding: `:id` matches every single segment, so `/does-not-exist` renders the detail route. Reading: `docs/router.md` → Basic Routing → Routing, and Feature 7 in `docs/TASK.md`.
- **Decision & justification:** "A one-segment URL reaches the 404 page when the segment is not a character id. :id stays the detail route, so /5 still renders in the catalog Outlet. /does-not-exist renders the same 404 page as a multi-segment miss."
- **Concepts explained:** A dynamic segment matches any one path piece. React Router paths do not take a "digits only" pattern, so the splat route does not receive `/does-not-exist`. The multi-segment 404 is a sibling of the catalog, so the list is not mounted on that screen.
- **TODO:** Deferred by student — a numeric id the API does not have uses this same 404 page once the detail request exists. Student writes the non-id check so `/does-not-exist` shows that 404 screen.

## 2026-12-18 — Non-id segment renders the 404

- **Did:** Student made `CatalogPage` return `NotFoundPage` when the `:id` param is present and is not a positive integer. `/5?page=1` still renders the list and `CharacterDetail`. `/` still renders the list and "No character selected". Lint, format, typecheck, and `pnpm test` passed.
- **Options considered:** Already logged. The check lives in `CatalogPage` so the list is not mounted, matching the splat 404 screen.
- **Decision & justification:** "CatalogPage owns the check. It is the component already mounted when :id matches, and it renders NotFoundPage instead of the list when that segment is not a character id. /does-not-exist still matches :id, so the splat never runs. The catalog returns the 404 page before the list and the outlet, which is why the names are gone and the URL stays /does-not-exist. That screen matches /foo/bar."
- **Concepts explained:** `useParams` in the parent sees the child `:id`. The early return skips the list and the `Outlet`. Hooks above that return still run.
- **TODO:** Deferred by student — a numeric id the API does not have uses this same 404 once the detail request exists. Next list slice: previous/next controls that write `page` into the URL and keep `search`.

## 2026-12-19 — Review of staged list and 404 changes

- **Did:** Compared the staged changes with the task requirements. No application code changed.
- **Decision & justification:** Unresolved (not student's call) — review only.
- **Concepts explained:** This slice loads the list from the URL page and sends a non-id segment to the 404. Pagination controls, search, detail behavior, and the coverage bar are still open.
- **TODO:** Student chooses which open requirement to tackle next.
- **Skills used:** /review

## 2026-12-19 — Pagination controls

- **Did:** No app code yet. Recorded how previous and next change the page.
- **Options considered:** Links whose `to` is the next or previous `page` plus the current `search`, or buttons that call `setSearchParams`. Criteria: how the control stays on page 1 and on the last page; whether Back restores the previous page and its names; keyboard activation. Reading: `docs/router.md` → Navigating (`Link`) and Hooks (`useSearchParams`).
- **Decision & justification:** Buttons. "Previous is disabled on page 1, and Next is disabled on the last page. Each click calls setSearchParams, sets page to one less or one more, and keeps the current search. That navigation adds a history entry, so Back restores the previous page and its results. The invalid-page redirect keeps using replace. Buttons are in the tab order and activate with Enter or Space. A disabled button cannot be activated. I chose buttons because pagination is an action that modifies the current query state, and buttons provide a straightforward way to enforce page boundaries through the native disabled attribute."
- **Concepts explained:** `disabled` stops activation. `setSearchParams` without `replace` pushes a history entry. `replace` is only for correcting a bad `page`.
- **TODO:** Student writes the two buttons in `CatalogPage`, shown after a page has loaded.
- **Skills used:** /log-decision

## 2026-12-19 — Previous and Next

- **Did:** Student added `Pagination` with Previous and Next buttons. `withPage` copies the current query and sets `page`. `CatalogPage` renders the controls after a successful load. Previous is disabled on page 1. Next is disabled on the last page. A click pushes a history entry and keeps `search`.
- **Options considered:** Already logged. Buttons with `setSearchParams`.
- **Decision & justification:** Already logged. Buttons enforce the page limits with `disabled` and update the query.
- **Concepts explained:** `withPage` returns a function `setSearchParams` can call, so the other query values stay. The controls read `page` from the URL, so Back shows the previous page and its names.
- **TODO:** Add a search control that writes `search` into the URL and resets `page` to 1.

## 2026-12-19 — Page numbers

- **Did:** Student added numbered page links beside Previous and Next. The current page is a non-link with `aria-current="page"`. Each other number is a `Link` that sets `page` and keeps `search`. Ellipsis marks a skipped range when there are more than 7 pages.
- **Options considered:** Page numbers as links, or as buttons like Previous and Next. Criteria: a page number is a destination that should open in a new tab; the current page should not add a history entry; Previous and Next still refuse the edges.
- **Decision & justification:** "Page numbers are links. Previous and Next stay buttons. Each number links to that page and keeps the current search, because a page number is a destination and the URL should be openable in a new tab. The current page is not a link, so it does not add a history entry. Previous stays disabled on page 1, and Next stays disabled on the last page, because those two controls still have to refuse the edges."
- **Concepts explained:** A `Link` can change only the query by setting `to={{ search }}`, so the path and the other query values stay. `aria-current="page"` marks the page the user is on.
- **TODO:** Add a search control that writes `search` into the URL and resets `page` to 1.
- **Skills used:** /log-decision

## 2026-12-19 — Search writes the URL on submit

- **Did:** No app code yet. Recorded when the search control updates the URL.
- **Options considered:** Write `search` on every keystroke, or keep the draft in the input and write the URL on submit. Criteria: whether Back undoes one letter or one search; when the page resets to 1; where a shared link's `search` value is shown; how a test types and submits. Reading: `docs/router.md` → Hooks (`useSearchParams`); `docs/TASK.md` Feature 5.
- **Decision & justification:** Write the URL on submit. "The input holds the draft text locally. When the user submits the form, with Enter or the Search button, withSearch updates the search parameter and resets page to 1 in the same navigation. That creates one history entry per search. The list then follows the new URL. Writing on every keystroke would update the URL before the user finishes typing. After three keystrokes, the address would already contain three letters, and browser Back could undo each letter separately if each change pushes a history entry. It could also reset the page to 1 before the user submits the new search. The value shown in the control comes from the URL search parameter, so a shared link such as /?page=1&search=rick displays rick. A test can type a search, submit the form, and verify both the updated URL and the filtered character names."
- **Concepts explained:** A controlled input can hold a draft that is not yet in the URL. Submit is the moment the draft becomes `search`, and `withSearch` sets `page` to 1 in that same update.
- **TODO:** Student writes the search form. After Back, the input text must match the `search` now in the URL.
- **Skills used:** /log-decision

## 2026-12-20 — Search form

- **Did:** Student added `SearchBar` on `CatalogPage`. The input holds a draft. Submit calls `setSearchParams(withSearch(draft))`, which sets `search` and `page=1`. An empty submit removes `search`. When the query string changes, the draft is reset from the URL `search`.
- **Options considered:** Already logged. Write the URL on submit.
- **Decision & justification:** Already logged. Submit writes one history entry, and the input follows the URL after Back.
- **Concepts explained:** The draft can differ from the URL until submit. Syncing the draft when the query string changes makes Back show the search that is actually in the address.
- **TODO:** Make each character name a link to `/:id` that keeps `page` and `search`. Then load the detail, show a loading state, and add a close control.

## 2026-12-20 — Review of staged pagination and search

- **Did:** Compared the staged changes with the task requirements. No application code changed.
- **Decision & justification:** Unresolved (not student's call) — review only.
- **Concepts explained:** Pagination and search now write the URL. The detail view, the coverage bar, end-to-end journeys, and deploy are still open. The search-form log entry is not in the staged changelog.
- **TODO:** Student chooses which open requirement to tackle next.
- **Skills used:** /review

## 2026-12-20 — Character links

- **Did:** Student turned each list name into a `Link` to `/:id` that keeps the current query. The catalog `Outlet` sits beside the list. Opening Rick Sanchez goes to `/1?page=1` and shows "Character 1" while the list stays. Opening a name from `/?page=2&search=rick` keeps both query values. Back returns to the list and "No character selected".
- **Options considered:** None new. The URL shape was already logged: the id is a path param and `page` and `search` stay in the query.
- **Decision & justification:** Already logged. The detail is a child route rendered in the catalog `Outlet`.
- **Concepts explained:** A link can set both `pathname` and `search`, so the selected id and the current page and filter travel together.
- **TODO:** Fetch the character in `CharacterDetail`, show a loading indicator, and add a close control that keeps `page` and `search`. A numeric id the API does not have should show the 404 page.

## 2026-12-20 — Detail view review

- **Did:** Compared the staged detail view with `docs/TASK.md`. Loading, close, and the list staying visible match Feature 4. `/99999?page=1` shows "Character not found" beside the list, not the 404 page. `src/helpers/image-ready.ts` calls `addEventListener` and assigns `image.src`. Unit tests, Playwright journeys, coverage, and deploy are still open.
- **Decision & justification:** Unresolved (not student's call) — review only. The missing-id 404 was deferred earlier and is not implemented as that 404 page.
- **Concepts explained:** Feature 7 asks for a 404 page on an unknown route. Feature 8 and Feature 9 still need tests that cover routing, pagination, and the detail view.
- **TODO:** Student chooses which finding to tackle first.
- **Skills used:** /review

## 2026-12-20 — Missing character and image handlers

- **Did:** Student made `CatalogPage` return `NotFoundPage` when the character request is missing, and moved the detail request into the catalog so `CharacterDetail` reads it through the outlet. Close keeps `page` and `search`. Image loading uses React `onLoad` / `onError` with a retry key. `src/helpers/image-ready.ts` is gone.
- **Options considered:** None new. The missing numeric id uses the same 404 page that was deferred earlier.
- **Decision & justification:** Already logged as deferred, then implemented: a numeric id the API does not have uses this same 404 page.
- **Concepts explained:** Returning the 404 from `CatalogPage` skips the list. `Outlet` context carries the request the parent already started.
- **TODO:** Unit tests, Playwright journeys, coverage, and deploy.

## 2026-12-20 — Review after the missing-id and image fixes

- **Did:** Compared the staged app with `docs/TASK.md`. `/99999?page=1` and `/does-not-exist` show Page not found and a link back to the catalog. `/1?page=1` shows Rick beside the list, Loading… while a delayed request is in flight, and Close returns to `/?page=1`. Close on `/218?page=2&search=rick` keeps `page=2&search=rick`. First visit lands on `/?page=1` with no character selected. About shows `aghasy8888` and the RS School React course link. No `addEventListener` remains in `src/`. Unit tests still cover only the smoke heading; coverage is statements 50.19%, lines 51.17%, branches 28.48%, functions 35%. The Playwright smoke test is the only e2e spec. The live GitHub Pages site still serves the Task 1 Weather Dashboard, and `/1` and `/about` on that host return 404.
- **Decision & justification:** Unresolved (not student's call) — review only.
- **Concepts explained:** Features 1–7 match the paths checked this session. Feature 8, Feature 9, coverage, and deploy still decide the remaining points.
- **TODO:** Testing strategy is still unlogged. Then unit tests, Playwright journeys, and a deploy with SPA fallback.
- **Skills used:** /review

## 2026-12-20 — Request failures and overflow pages

- **Did:** Student mapped request failures to error kinds and user-facing messages, extracted shared fetch/timeout/JSON handling into `requestJson`, treated a list 404 on a page greater than 1 as an overflow that resets to page 1, kept a named search 404 on page 1 as an empty result, and added a `catch` in `useKeyedRequest`. List and detail screens still render `request.message` from function components.
- **Options considered:** Show raw API error strings, or map failures to explicit kinds and messages. Reset overflow pages to 1, or leave the failed page in the URL.
- **Decision & justification:** "Map request failures to explicit error kinds and user-friendly messages instead of displaying raw API error strings. This gives the UI consistent messaging and lets it distinguish rate limiting, network failures, timeouts, server errors, and invalid responses. Reset the page to 1 whenever a list request returns 404 for a page greater than 1, regardless of whether a search is active. This handles invalid pagination consistently and recovers automatically. A named search returning 404 on page 1 remains an empty result because no matches is a valid search outcome, not a loading failure. Make useKeyedRequest handle rejected loaders so unexpected rejections and abort-related failures don't become unhandled promise rejections. Extract the shared fetch, timeout, JSON parsing, and error-handling logic into requestJson to avoid duplication and keep list and detail requests consistent."
- **Concepts explained:** A 404 from the list API is not always a missing route. Page 1 with a search can mean no matches. A later page can mean the page number is past the last page. The catch in `useKeyedRequest` stops a rejected promise; it does not store a failed request by itself.
- **TODO:** Review this slice against the features already treated as done, then decide the unit-testing strategy.

## 2026-12-20 — Review of done features after request-failure changes

- **Did:** Compared Features 1–7 and the staged request-failure changes with `docs/TASK.md`. First visit is `/?page=1` with no character selected. `/?page=2&search=rick` shows the searched page and pagination. Opening Mechanical Rick goes to `/218?page=2&search=rick` and Close keeps that query. Searching `rick` from page 2 lands on `/?page=1&search=rick`. `/?page=43` recovers to `/?page=1`. `/?page=9&search=rick` recovers to `/?page=1&search=rick`. `/?page=1&search=zzzznotacharacter` shows No characters found. `/99999?page=1` and `/does-not-exist` show Page not found. About shows the author and the RS School React course link. A mocked 429 shows the rate-limit message. A mocked network `TypeError` shows the network message. Lint, format, and typecheck passed. No class components remain in the UI.
- **Decision & justification:** Unresolved (not student's call) — review only.
- **Concepts explained:** The done routing features still match the checked paths after the request-failure changes. The empty `catch` in `useKeyedRequest` swallows a rejection without writing an error result.
- **TODO:** Testing strategy is still unlogged.
- **Skills used:** /review

## 2026-12-21 — Unit testing strategy

- **Did:** No test code. Recorded how unit tests will cover the catalog.
- **Options considered:** RTL screen tests with a stubbed `fetch`; focused helper/hook tests plus a thinner RTL layer; MSW in front of rendered screens; or a mix. Criteria: Feature 8 coverage of routing, pagination, and the detail view; mocked network; user-visible assertions; which edge cases belong in helpers; what stays a Playwright journey. Reading: `docs/README.md` → Vitest / React Testing Library; `docs/TASK.md` Feature 8.
- **Decision & justification:** A + B + C. "Test routing, pagination, search reset, and detail loading through rendered screens with MSW, and use focused unit tests for validation and parsing edge cases. The screen tests prove the URL and the Outlet; MSW keeps fetch and checks the real request; helper tests lock the edge cases. RTL uses controlled responses, and Playwright still checks those journeys in a real browser against the built app."
- **Concepts explained:** A screen test renders the route tree and asserts what the user sees. MSW answers `fetch` with a controlled response, so the test can also see which URL was requested. Helper tests cover parsers and param checks without mounting the app. Playwright stays a separate browser check against the built app.
- **TODO:** Install MSW, start the mock server in the Vitest setup, and write the first screen test for the catalog list.
- **Skills used:** /log-decision

## 2026-12-21 — Install MSW

- **Did:** Student added `msw` `^3.0.12` as a devDependency and updated `pnpm-lock.yaml`. No handlers, no mock server, and no new tests yet. `vitest.setup.ts` still only loads jest-dom.
- **Options considered:** None new. MSW was already chosen as the network mock for screen tests.
- **Decision & justification:** Already logged. Screen tests will answer `fetch` through MSW.
- **Concepts explained:** Installing the package does not intercept requests. Vitest still needs a Node mock server, handlers for the character API, and a start/reset/stop cycle in the setup file.
- **TODO:** Start the MSW server from `vitest.setup.ts`, add a default character-list handler, then write the first catalog screen test.
- **Skills used:** /review

## 2026-12-21 — MSW server for Vitest

- **Did:** Student added `src/mocks` with default Rick and Morty fixtures, list and detail handlers, and a Node `setupServer`. `vitest.setup.ts` starts the server with `onUnhandledFrame: 'error'`, resets handlers after each test, and closes it after the run. `pnpm test`, lint, format, and typecheck passed. The smoke test still only asserts the heading. `vitest.setup.ts` and `src/mocks/` were not staged.
- **Options considered:** None new. The mock server follows the logged MSW decision.
- **Decision & justification:** Already logged. Screen tests answer `fetch` through MSW.
- **Concepts explained:** The list handler returns the default page for `page=1`. Any other page returns 404, which the app treats as an overflow and resets to page 1. A later pagination test will need a handler that can return page 2.
- **TODO:** Stage `vitest.setup.ts` and `src/mocks/`. Then write the first screen test: render `/?page=1`, wait for the mocked names, and assert that no character is selected.
- **Skills used:** /review

## 2026-12-21 — First catalog screen test

- **Did:** Student staged the MSW setup and replaced the smoke test. `App.test.tsx` renders `/?page=1`, waits for the Rick Sanchez link, and asserts that No character selected is on screen. The default fixtures now have two pages: page 1 is Rick and Morty, page 2 is Summer. `pnpm test`, lint, format, and typecheck passed.
- **Options considered:** None new. This follows the logged screen-test strategy.
- **Decision & justification:** Already logged. Screen tests prove the URL and the list with MSW.
- **Concepts explained:** `findByRole` waits for the mocked list. The first test covers routing and the unselected catalog. Pagination and the detail `Outlet` are still untested.
- **TODO:** Add a screen test that moves from page 1 to page 2 and asserts the new names and that the visible page matches.
- **Skills used:** /review

## 2026-12-21 — Pagination screen test

- **Did:** Student added a pagination test in `App.test.tsx`. It renders `/?page=1`, clicks Next, waits for Summer Smith, asserts that Rick and Morty are gone, checks `aria-current="page"` on 2, Previous enabled, Next disabled, and a `SearchProbe` showing `page=2`. `pnpm test`, lint, format, and typecheck passed.
- **Options considered:** None new. This follows the logged screen-test strategy.
- **Decision & justification:** Already logged. Screen tests prove pagination and the URL.
- **Concepts explained:** The probe reads `useSearchParams` inside the same `MemoryRouter`, so the test can see the query the controls wrote. Search reset and the detail `Outlet` are still untested.
- **TODO:** Add a screen test that searches from page 2 and asserts that the URL becomes `page=1` with that search, and that the filtered names appear.
- **Skills used:** /review

## 2026-12-21 — Search reset screen test

- **Did:** Student added a search test in `App.test.tsx`. It opens `/?page=2`, types `rick`, submits Search, waits for Rick Sanchez, asserts that Summer Smith is gone, and checks that the probe query has `page=1` and `search=rick`. The pagination assertion now selects the current page with `[aria-current="page"]`. `pnpm test`, lint, format, and typecheck passed.
- **Options considered:** None new. This follows the logged screen-test strategy.
- **Decision & justification:** Already logged. Screen tests prove search reset and the URL.
- **Concepts explained:** Submitting search writes `search` and `page=1` together. The detail `Outlet` is still untested.
- **TODO:** Add a screen test that opens a character from the list, waits for the detail fields, then closes it and checks that page and search stay in the query.
- **Skills used:** /review

## 2026-12-21 — Detail screen test

- **Did:** Student added a detail test in `App.test.tsx`. It delays the character request, opens Summer Smith from `/?page=2`, asserts Loading…, the detail fields, and that the list link stays. Close returns to No character selected and keeps `page=2`. `pnpm test`, lint, format, and typecheck passed. Coverage is statements 72.51%, lines 72.97%, branches 60.09%, functions 70.66%. Statements and lines are still below 80%.
- **Options considered:** None new. This follows the logged screen-test strategy.
- **Decision & justification:** Already logged. Screen tests prove detail loading and close.
- **Concepts explained:** `server.use` replaces one handler for a single test. `afterEach` resets handlers. About, 404, helper edge cases, and the coverage bar are still open.
- **TODO:** Raise coverage to the thresholds. Remaining gaps include About, 404, helper parsers, and error mapping.
- **Skills used:** /review

## 2026-12-21 — Routing, helper tests, and coverage

- **Did:** Student added `App.routing.test.tsx` for About, 404 routes, a missing character, an invalid page, list/detail load errors, and an empty search. Helper tests cover error mapping, parsers, page params, overflow reset, and pagination windows. The detail test now opens Rick from `/?page=1&search=rick` and checks that Close keeps both query values. `pnpm test` passed 29 tests. Coverage is statements 94.15%, lines 94.29%, branches 88.26%, functions 94.66%. Lint, format, and typecheck passed.
- **Options considered:** None new. This follows the logged mix of screen tests and helper tests.
- **Decision & justification:** Already logged. Screen tests prove routing; helper tests lock the edge cases.
- **Concepts explained:** Feature 8 needs routing, pagination, detail, a mocked network, and coverage at the thresholds. Those unit-test bars are now met. Playwright journeys are still open.
- **TODO:** Decide E2E scope and structure, then write the Playwright journeys against the built app.
- **Skills used:** /review

## 2026-12-21 — E2E structure

- **Did:** No Playwright specs yet. Recorded how the end-to-end files will be organized.
- **Options considered:** One spec file with inline selectors; one spec file per journey; shared page-object helpers plus specs. Criteria: Feature 9 journeys; role-based locators; whether helpers hide the user steps; how `page.goto` reaches the Vite base path. Reading: `docs/README.md` → Playwright; `docs/TASK.md` Feature 9; `e2e/example.spec.ts`.
- **Decision & justification:** B — one spec file per journey. "One spec file per journey keeps each user path visible from start to finish without adding unnecessary abstraction."
- **Concepts explained:** Each spec owns one user path from the first navigation to the last assertion. The journeys Feature 9 names are pagination, open and close a detail, search, and 404.
- **TODO:** Confirm the spec file list, make `page.goto` hit the built app under `/rs-react-setup-aghasy8888/`, then write the first journey.
- **Skills used:** /log-decision

## 2026-12-21 — E2E journeys

- **Did:** No Playwright specs yet. Recorded which journeys Playwright will cover.
- **Options considered:** The four Feature 9 journeys only, or also empty search and a missing character id. Criteria: Feature 9's named journeys; what Vitest already covers; keeping E2E on user-visible behavior.
- **Decision & justification:** Four spec files. "e2e/pagination.spec.ts — paginating the list; e2e/detail.spec.ts — opening and closing a detail view; e2e/search.spec.ts — searching; e2e/not-found.spec.ts — hitting a 404. Empty search and a missing character id stay in Vitest. Playwright covers the four journeys Feature 9 names."
- **Concepts explained:** Feature 9 names pagination, detail, search, and 404. Cases already covered by unit tests can stay there.
- **TODO:** Make `page.goto` hit the built app under `/rs-react-setup-aghasy8888/`, then write `e2e/pagination.spec.ts`.
- **Skills used:** /log-decision

## 2026-12-21 — Pagination Playwright journey

- **Did:** Student pointed the smoke test at `/rs-react-setup-aghasy8888/?page=1` and added `e2e/pagination.spec.ts`. The pagination spec intercepts the character list API, opens page 1, clicks Next, and asserts that Summer Smith appears and Rick Sanchez leaves. The routing unit tests now split the list and detail errors and assert `page=1` after an invalid page. `pnpm e2e` passed 2 tests.
- **Options considered:** None new. The spec follows the logged one-file-per-journey decision.
- **Decision & justification:** Already logged. Playwright covers paginating the list.
- **Concepts explained:** `page.goto` needs the Vite base path. `page.route` can answer the list request inside the browser test. The current page 2 marker is a span, so the spec checks that the Page 2 link is gone.
- **TODO:** Write `e2e/detail.spec.ts` for opening and closing a detail view.
- **Skills used:** /review

## 2026-12-21 — Detail Playwright journey

- **Did:** Student added `e2e/detail.spec.ts`. It opens `/?page=1&search=rick`, waits for the Rick Sanchez link, opens that character, asserts Status, Species, Gender, that the list link stays, and that the URL is `/1?page=1&search=rick`. Close returns to No character selected and keeps `?page=1&search=rick`. The pagination spec now uses the live API and asserts Aqua Morty and `?page=2`. Playwright config sets `workers: 1` and `retries: 2`. Lint, format, and typecheck passed. `pnpm e2e` was not reliably green: one run marked pagination flaky and still exited 0; a later run failed the detail spec on every retry. Failure snapshots showed the catalog list, then "Couldn't reach the server...". A direct request to the character API returned HTTP 429.
- **Options considered:** None new for the detail journey itself. The spec follows the logged one-file-per-journey decision. How Playwright gets character data is still open: live API, or answering the list and detail requests inside the test.
- **Decision & justification:** Already logged for the detail journey. Playwright covers opening and closing a detail view. Network source for E2E is still unresolved.
- **Concepts explained:** Feature 9 needs the journeys to pass headlessly against the built app. Role locators and URL checks match that bar when the names actually appear. A live API that refuses requests can leave the list empty, so the same spec can fail even when the UI logic is right. The smoke test only waits for the heading, so it can pass while the list is in an error state.
- **TODO:** Decide how E2E gets character data so `pnpm e2e` can pass without depending on a refused live API. Then write `e2e/search.spec.ts`.
- **Skills used:** /review, /e2e-review

## 2026-12-21 — E2E review fixes

- **Did:** Student made the three Playwright specs answer the character API with `page.route` fixtures. Pagination returns Rick and Morty on page 1 and Summer on page 2. Detail returns Rick for the list and for `/character/1`. The smoke test now waits for the Rick Sanchez link and No character selected. `playwright.config.ts` is back to CI-only retries and the default worker count. Lint, format, and typecheck passed. `pnpm e2e` passed 3 tests on two consecutive runs.
- **Options considered:** Live API versus answering list and detail requests inside the test. Criteria: Feature 9 must pass headlessly; whether a run depends on the live API; what E2E should prove beyond the mocked unit tests; how many requests four journeys make.
- **Decision & justification:** Student implemented answering the requests inside each spec. Reason logged in the next entry.
- **Concepts explained:** `page.route` can fulfill the built app's `fetch` calls before they leave the browser. Pagination, detail, and the smoke test now assert names that the fixtures return. Search and 404 journeys are still unwritten.
- **TODO:** Give a one-line reason for answering the character API inside the Playwright specs. Then write `e2e/search.spec.ts`.
- **Skills used:** /review, /e2e-review

## 2026-12-21 — E2E network source

- **Did:** Recorded why the Playwright specs answer the character API. No new spec files yet.
- **Options considered:** Live API versus answering list and detail requests inside each spec. Criteria: Feature 9 must pass headlessly; whether a run depends on the live API; what E2E should prove beyond the mocked unit tests; how many requests four journeys make. Reading: `docs/TASK.md` Feature 9; Playwright link in `docs/README.md`.
- **Decision & justification:** Answer the character API in each spec. "I answer the character API in each spec so the journey stays readable and pnpm e2e still passes when the live API refuses requests."
- **Concepts explained:** The spec still drives the built app in the browser. `page.route` only replaces the character responses those journeys need.
- **TODO:** Write `e2e/search.spec.ts` for the search journey.
- **Skills used:** /log-decision

## 2026-12-21 — Search Playwright journey

- **Did:** Student added `e2e/search.spec.ts`. It answers the list API, opens `/?page=2`, waits for Summer Smith, fills Name with `rick`, submits Search, waits for Rick Sanchez, asserts Summer is gone, and checks the URL is `/?page=1&search=rick`. Lint, format, and typecheck passed. `pnpm e2e` passed 4 tests on two consecutive runs.
- **Options considered:** None new. The spec follows the logged one-file-per-journey and answer-the-API decisions. Empty search stays in Vitest.
- **Decision & justification:** Already logged. Playwright covers searching.
- **Concepts explained:** Starting on page 2 makes the search reset visible. The route handler returns Summer when `name` is absent and Rick when `name` is `rick`. Role locators cover the search box and the Search button.
- **TODO:** Write `e2e/not-found.spec.ts` for hitting a 404.
- **Skills used:** /review, /e2e-review

## 2026-12-21 — 404 Playwright journey

- **Did:** Student added `e2e/not-found.spec.ts`. It opens `/does-not-exist` under the Vite base, asserts Page not found and Back to the catalog, then follows that link and checks the catalog heading, the Rick Sanchez link, No character selected, and `/?page=1`. The list request after returning is answered with a Rick fixture. Lint, format, and typecheck passed. `pnpm e2e` passed 5 tests on two consecutive runs. `pnpm test` passed 30 tests. Coverage is statements 94.15%, lines 94.29%, branches 88.26%, functions 94.66%.
- **Options considered:** None new. The spec follows the logged journeys. A missing character id stays in Vitest.
- **Decision & justification:** Already logged. Playwright covers hitting a 404.
- **Concepts explained:** An unknown path under the base URL reaches the React 404 page on localhost preview. Returning to the catalog mounts the list again, so that request needs a fixture.
- **TODO:** Stage `e2e/not-found.spec.ts`. Then deploy the catalog with an SPA fallback and put the live link in the PR. Nested URLs on the current GitHub Pages site still 404, and the published app is still the Task 1 Weather Dashboard.
- **Skills used:** /review, /e2e-review

## 2026-12-21 — Course Pages deploy

- **Did:** No app code. Recorded how the catalog will be published.
- **Options considered:** The existing course Pages workflow on `main`; a manual `gh-pages` publish of `dist`; another host. Criteria: live link for the PR; nested URLs and reloads; keeping earlier module deploys; matching the public base path. Reading: `docs/TASK.md` technical requirement 5; `main` README → Deploy a static module to GitHub Pages.
- **Decision & justification:** Use the existing course Pages workflow. "I’ll use the existing course Pages workflow because it publishes Routing under /routing/ while preserving the previously deployed modules, without needing a separate deployment workflow."
- **Concepts explained:** CI must succeed before Pages deploys. The workflow rebuilds with `--base` ending in `/routing/` and copies the routing `index.html` to `404.html`. The public catalog URL is `/rs-react-setup-aghasy8888/routing/`. Local preview and Playwright still use the Vite `base` in `vite.config.ts`.
- **TODO:** Decide how Vite `base`, `BrowserRouter` `basename`, and the Playwright `goto` paths will match both local preview and the deployed `/routing/` URL. Then get CI green and push.
- **Skills used:** /log-decision

## 2026-12-21 — Router basename from Vite base

- **Did:** No app code yet. Recorded how the router will follow Vite’s base.
- **Options considered:** Hardcode `/rs-react-setup-aghasy8888/routing/` everywhere; keep the local preview base and read `import.meta.env.BASE_URL` in the router; keep two explicit bases. Criteria: Playwright on preview; deployed `/routing/` assets and nested reloads; trailing slash on the basename. Reading: `docs/TASK.md` technical requirement 5; `main` README deploy section.
- **Decision & justification:** Keep the current local base for preview and CI, and set the router basename from Vite. "I’ll keep the current local base for preview and CI, and set BrowserRouter’s basename from import.meta.env.BASE_URL, so the router and asset URLs stay aligned with Vite’s base in both environments without maintaining separate hardcoded paths."
- **Concepts explained:** Vite writes the active `base` into `import.meta.env.BASE_URL` at build time. A Pages build with `--base=.../routing/` therefore gives the router that same prefix, while local preview keeps `/rs-react-setup-aghasy8888/`.
- **TODO:** Set `BrowserRouter` `basename` from `import.meta.env.BASE_URL` in `src/main.tsx`. Leave Vite `base` and the Playwright paths unchanged. Then run `pnpm e2e`.
- **Skills used:** /log-decision

## 2026-12-21 — Basename wired to Vite base

- **Did:** Student set `BrowserRouter` `basename` to `import.meta.env.BASE_URL` in `src/main.tsx`. Vite `base` and the Playwright paths stayed `/rs-react-setup-aghasy8888/`. Lint, format, and typecheck passed. `pnpm e2e` passed 5 tests. A local `pnpm build --base=/rs-react-setup-aghasy8888/routing/` wrote asset URLs and a router basename under `/rs-react-setup-aghasy8888/routing/`.
- **Options considered:** None new. This follows the logged basename decision.
- **Decision & justification:** Already logged. The router reads Vite’s base at build time.
- **Concepts explained:** Local preview still serves `/rs-react-setup-aghasy8888/`. The Pages workflow’s `--base` rewrite is what puts `/routing/` into both the assets and `BASE_URL`.
- **TODO:** Confirm GitHub Pages source is GitHub Actions. Commit and push so CI can run. After a successful Pages deploy, open the `/routing/` URL, reload a nested route, and put that link in the PR.
- **Skills used:** /review
