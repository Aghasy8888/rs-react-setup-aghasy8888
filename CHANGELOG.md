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
- **Skills used:** /options, /log-decision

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
