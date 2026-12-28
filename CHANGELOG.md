# Decision log — Mini-shop (Task 3)

## 2026-12-24 — Roadmap for the Mini-shop

- **Did:** No app code. Read `docs/TASK.md` and agreed a roadmap of 29 small steps covering Features 1–9, the deploy, and the pull request. The student writes all the code; the assistant coaches, reviews, and keeps this log.
- **Options considered:** None yet. The decision points are placed in the roadmap just before the step that needs them.
- **Decision & justification:** Unresolved (not student's call) — no decision point has been asked yet. State library, store shape, product source, router, Context vs store, persistence, unit testing strategy, and E2E scope are all open.
- **Concepts explained:** The course Pages workflow publishes this branch under `/state-management/` after a green CI run. All modules on the same `github.io` origin share `localStorage` and one `404.html`.
- **TODO:** Run the starter's unit tests, coverage, and E2E as a baseline. Then sketch the components and where each piece of state lives. The Zustand links in `docs/state-management.md` return 404; the current pages are under `https://zustand.docs.pmnd.rs/learn/`.

## 2026-12-24 — Baseline on the untouched starter

- **Did:** No app code. Student installed Playwright's Chromium and ran the starter's checks. `pnpm coverage` passed 1 test with 100% on every metric (`App.tsx` is the only measured file). `pnpm e2e` built the app and passed 1 test against the preview.
- **Options considered:** None. This step has no design choice.
- **Decision & justification:** Unresolved (not student's call) — no decision point in this step.
- **Concepts explained:** Coverage counts every file in `src/`, including files no test imports, so the percentage drops when untested code is added. `src/main.tsx` is excluded from coverage.
- **TODO:** Student explains what an E2E run can catch that the unit tests miss. Then sketch the screens, components, and state before any code.

## 2026-12-24 — App sketch

> Reopened on 2026-12-25: a course curator said the shop may also be a single page. Two screens were chosen again, for new reasons. See "Navigation requirement clarified" and "Screens and hash URLs" below.

- **Did:** No app code. Student sketched the shop before choosing tools.
  - Screens: Products (`/`) and Cart (`/cart`). The header (shop name, links, theme switch) and the cart summary are visible on both.
  - Components: `RootLayout`, `ThemeSwitch`, `CartSummary`, `ProductsPage`, `ProductCard`, `CartPage`, `CartItem`.
  - Changing state: theme, products request, cart items, current screen (the URL).
  - Calculated, not stored: item count, row total, cart total, and whether the cart or product list is empty.
  - Cart behavior: adding a product already in the cart raises its quantity by 1. The − button is disabled at 1, and only Remove deletes a row.
  - Products request: loading, failed (short message and "Try again"), empty, or loaded. The header and cart summary stay usable in all four.
- **Options considered:** One screen or several. Criteria: what "persists across navigation" in Feature 4 of `docs/TASK.md` requires.
- **Decision & justification:** Two screens. "Feature 4 needs at least two screens, because the summary must persist across navigation."
- **Concepts explained:** For each piece of state, listing who reads it separately from who changes it, before deciding where it lives.
- **TODO:** Record why the products come from FakeStore API rather than a local `products.json`. Decide the state library, then where the products request lives. What a unit test misses that an E2E run catches is still to be explained; revisit at the testing decisions.

## 2026-12-24 — Cart item shape

- **Did:** No app code. Recorded what one cart item holds.
- **Options considered:** Product id and quantity, with the product looked up when needed; or a copy of the product's fields and the quantity. The student reached this in the sketch, ahead of the store shape step.
- **Decision & justification:** A copy of `id`, `title`, `price` and `image`, plus the quantity. "The cart summary is on every screen and the cart is restored after a reload (Feature 7). With the copy, the total shows immediately, even if the products request is slow or fails."
- **Concepts explained:** None new. The follow-up question is what the cart shows when a product's price changes after it was added.
- **TODO:** Finish the store shape after the library choice: where the products request lives, and which selectors the components need.

## 2026-12-24 — State library

> Superseded on 2026-12-25: the student changed the library to Redux Toolkit. See "State library changed to Redux Toolkit" below.

- **Did:** No app code. Recorded the state library.
- **Options considered:** Redux Toolkit or Zustand. Criteria: structure and setup for "add to cart", how `CartSummary` subscribes to only the count and total, immutable updates and what an accidental mutation looks like, persistence for Feature 7, testing and resetting the store. The pairing with Task 4 was stated (Redux Toolkit → RTK Query, Zustand → TanStack Query). Reading: getting started, updating state, selectors, and testing pages of both libraries.
- **Decision & justification:** Zustand. "This shop's global state is small: the store and its actions fit in one file, there is no provider, and the built-in `persist` middleware covers saving the cart (Feature 7)." On Redux Toolkit: "Its best argument is safety: Immer prevents accidental mutations [...] With Zustand, the cart types will be readonly, so TypeScript rejects `item.quantity += 1` before it runs. That leaves Redux Toolkit with more setup and no built-in way to save the cart."
- **Concepts explained:** A component re-renders when the value its selector returns changes. An action selected on its own keeps the same reference, but calling the store hook without a selector subscribes to the whole store. `readonly` is a compile-time check only.
- **TODO:** Student's prediction, to check with the Profiler: clicking "Add to cart" re-renders only `CartSummary`, and not `RootLayout`, `ThemeSwitch`, `ProductsPage` or any `ProductCard`. The persistence approach is still confirmed in its own step.
- **Correction (same day):** Student withdrew the "fit in one file" reason. With slices the store becomes three small files: one per slice and one that combines them. The choice stays, because there is still no provider and `persist` is still built in.

## 2026-12-24 — Product source

- **Did:** No app code. Recorded where the products come from.
- **Options considered:** FakeStore API or a local `products.json`, the two sources suggested in `docs/TASK.md`.
- **Decision & justification:** FakeStore API. "A real request makes the loading and error states in the sketch real, and Task 4's query library needs a real API to work with."
- **Concepts explained:** None new.
- **TODO:** Finish the store shape: where the products request lives, how the cart items are stored, and what each component selects.
- **Correction (2026-12-25):** Student pointed out that Task 4 is a separate app, so the second reason does not apply. The course's `queries` branch confirms it: Task 4 is a GitHub explorer with its own API. The first reason, real loading and error states, does not depend on Task 4. The criterion "what Task 4 replaces" in the first store shape entry was the assistant's and was wrong for the same reason. What carries over to Task 4 is the library pairing, not this app's code.

## 2026-12-24 — Store shape

> Superseded on 2026-12-25 by "Store shape for Redux Toolkit" below. The array for cart items stays.

- **Did:** No app code. Recorded where the products live, how cart items are stored, and what each component selects.
  - `CartSummary`: the item count and the total, with two separate selectors.
  - `ProductsPage`: the products request, and the load action for "Try again".
  - `ProductCard`: the `add` action.
  - `CartPage`: the items and the total.
  - `CartItem`: the change quantity and remove actions; its item comes as a prop.
  - `RootLayout` and `ThemeSwitch`: nothing from this store.
- **Options considered:** Products in the same store as the cart, in their own store, or in `ProductsPage` through a hook. Cart items as an array or as an object keyed by product id. Criteria: the wording of `docs/TASK.md`, returning to Products after visiting Cart, what gets saved to `localStorage`, what Task 4 replaces, finding an item, row order, and re-renders when one row changes. Reading: Choosing the state structure (React), and the Zustand pages on slices, preventing re-renders, and `persist`.
- **Decision & justification:** One store with a products slice and a cart slice. "The list is still in the store, so it shows immediately. Kept in ProductsPage, it would load again on every visit." A separate products store "lost because that saves only one line and moves away from the task's wording." Cart items are an array "because it keeps the order in which they were added"; an object sorts number keys. Pressing + re-renders the other rows too, "but that is cheap for so few rows, so I'm not adding memo."
- **Concepts explained:** A selector that returns a new object on every read never looks unchanged, so the component keeps re-rendering; student reported "Maximum update depth exceeded" in a test. `readonly` fields do not protect the array, so the array and the `items` property have to be readonly too.
- **TODO:** Student explains one cart update from click to screen without notes. Install Zustand and write the typed store. Student plans `persist` with `partialize` so only the cart items are saved; confirm it in the persistence step.

## 2026-12-24 — Typed store

> Superseded on 2026-12-25 by "Typed store with Redux Toolkit" below. This version was never committed.

- **Did:** Student installed `zustand` `^5.1.1` and wrote the store: `Product`, `CartItem` and a generic `RequestState` union in `src/types`, a cart slice with `items` and `add`, a products slice with its starting state, and `useShopStore`, which combines them. Types, lint, format and the production build passed. Adding A, B, A gave quantities 2 and 1 in that order, and earlier states were not changed. Coverage is 6.25% of statements because the store has no tests yet.
- **Options considered:** None new. The code follows the logged library and store shape decisions.
- **Decision & justification:** Already logged. One store with two slices, and cart items in an array.
- **Concepts explained:** A discriminated union allows `data` only on success and `message` only on error. TypeScript checks that the required fields exist, but it does not remove extra fields at runtime, so spreading a product copies everything the API sent.
- **TODO:** `add` stores every field of the object it receives, while the logged cart item has only `id`, `title`, `price`, `image` and `quantity`; student decides where the extra fields are dropped. Student explained a cart update from click to screen: the action runs, the store updates immutably, the subscribed components re-render, and the total is recalculated. In that explanation + calls `add`, while the logged selection for `CartItem` is a change quantity action; student settles which one in the cart actions step. No store tests yet, so CI fails on coverage until they exist.

## 2026-12-25 — Load the products

> Superseded on 2026-12-25 by "Load the products with RTK Query" below. This version was never committed.

- **Did:** Student wrote the products request. `requestJson` adds a 10-second timeout and reads the body as `unknown`, `readProducts` checks its shape, and `loadProducts` returns a success or error state. The slice got `requestProducts(signal)`, and `useProducts` starts it from an effect. `add` now copies only `id`, `title`, `price` and `image`. Types, lint, format and the existing unit test passed. Checked outside the project: the real API returned 20 products; HTTP 500, HTTP 429, offline, a body that is not JSON, a malformed product and a timeout each ended in `error` with a message; leaving the page kept `loading`; coming back after a success sent no new request.
- **Options considered:** Drop the extra API fields when the response arrives or inside `add`; how to know a request is needed; how to handle `StrictMode` running the effect twice; which failures end in `error`. Reading: Using Fetch (MDN), and the student's own request code from Task 2.
- **Decision & justification:** Chosen in the code; the student's reasons are still owed. Extra fields are dropped inside `add`. A request starts only while the status is `loading`. In `StrictMode` two requests start and the cleanup aborts the first. A response that is not OK, a network failure, a timeout, and invalid data all end in `error`.
- **Concepts explained:** An effect cleanup that aborts the request makes the second `StrictMode` run safe, because the aborted response is ignored.
- **TODO:** Student gives a one-line reason for each choice above. "Try again" needs a design: nothing sets the status back to `loading` after an error yet, so calling `requestProducts` again would leave the error on screen until the response arrives. Next is the product list UI.

## 2026-12-25 — State library changed to Redux Toolkit

- **Did:** No app code yet. Student replaced the Zustand decision before the store had any UI or tests. `src/store`, `src/hooks/use-products.ts` and the slice types in `src/types/shop.ts` depend on Zustand and will be rewritten. `src/api`, `src/helpers`, `src/constants`, `Product`, `CartItem` and `RequestState` do not depend on it.
- **Options considered:** Redux Toolkit or Zustand, for the second time, with the same criteria and reading as the first decision. The pairing with Task 4 was stated then (Redux Toolkit → RTK Query, Zustand → TanStack Query).
- **Decision & justification:** Redux Toolkit. "I changed my decision and want to have learning path with redux toolkit and redux toolkit query."
- **Concepts explained:** None new.
- **TODO:** Student answers the two arguments they made against Redux Toolkit in the first decision: more setup, and no built-in way to save the cart. Store shape, typed store and product loading are redone for Redux. The screens, cart item shape, product source and cart behavior stay as logged. The plan to use Zustand's `persist` no longer applies, so the persistence step is fully open again.

## 2026-12-25 — Redux Toolkit: the two arguments against it

- **Did:** No app code. Student answered the two arguments they had made against Redux Toolkit in the first decision.
- **Options considered:** The same two libraries. The question was whether "more setup" and "no built-in way to save the cart" still count against the new choice.
- **Decision & justification:** Redux Toolkit stays, with RTK Query for the products. On setup: "I write the store, provider and typed hooks once. After that, each feature is one more slice [...] For a shop this small Zustand needs less code, but I'm choosing for a project that could grow." On saving the cart: "Feature 7 saves one small array, and Zustand's `persist` doesn't check the saved data either, so I'd write that check with both libraries."
- **Concepts explained:** RTK Query does not repeat a failed request by default. "Try again" is the student's button calling `refetch()`.
- **TODO:** The persistence approach is still decided in its own step.

## 2026-12-25 — Store shape for Redux Toolkit

- **Did:** No app code. Student decided where the products request lives, how cart items are stored, and what each component selects and dispatches.
  - `CartSummary`: selects the count and the total with two selectors; dispatches nothing.
  - `ProductsPage`: gets the list, loading and error from `useGetProductsQuery()`; "Try again" calls `refetch()`.
  - `ProductCard`: selects nothing; dispatches `add(product)`.
  - `CartPage`: selects the items and the total; dispatches nothing.
  - `CartItem`: selects nothing, its item is a prop; dispatches `changeQuantity({ id, quantity })` and `remove(id)`.
  - `RootLayout` and `ThemeSwitch`: neither.
- **Options considered:** Products in a slice, in `ProductsPage` through a hook, or in an RTK Query API slice. Cart items as an array, an object keyed by id, or Redux Toolkit's entity adapter. Criteria: which earlier reasons still hold, how much of the existing request code stays, what to learn here and what in Task 4, keeping the added order, and finding, updating and removing one item. Reading: App structure, Immer in reducers, entity adapter, `useSelector`, RTK Query overview, and the Redux style guide (found by the student).
- **Decision & justification:**
  - Products: an RTK Query API slice. "RTK Query keeps its data inside the Redux store" and "the list is still there when I come back from Cart." A products slice with a thunk "was the closest alternative, but I'd have to write the status, retry and caching by hand." This task covers "slices, Immer, selectors and partial updates with the cart, plus one simple query"; cache time, invalidation, pagination and cached details are left for Task 4.
  - Cart items: an array, because it keeps the added order. The entity adapter "helps with large collections, but a cart is a short flat list even in a big shop. It would also give me two structures to check when I load a saved cart."
- **Concepts explained:** In a slice reducer `item` is an Immer draft, so `item.quantity += 1` builds a new state; the same line in a component, selector or thunk is a real mutation. `useSelector` compares results with `===`. The student's answers were tested outside the project: a mutation outside a reducer throws, the cache time is 60 seconds by default, and aborting the query in an effect cleanup under `StrictMode` leaves it failed with "Aborted". One detail was corrected: a selector that returns a new object re-renders after every action that changes any state, not after an action that changes nothing.
- **TODO:** `loadProducts` returns `{ status, data }` or `{ status, message }`, but `queryFn` has to return `data` or `error`. Returned as it is, a failure ends as a successful query with no data, and TypeScript rejects it; student decides what changes when loading the products. While "Try again" is running, `isLoading` is true but `error` still holds the old message; handle it in the product list. This entry settles that + and − use `changeQuantity`, not `add`.

## 2026-12-25 — Store creation and cart selectors

- **Did:** No app code yet. Student decided how the store is created and where the cart selectors live, before writing the Redux store.
- **Options considered:** One exported store, or a function that creates a store. Cart selectors inside `createSlice`, or separate functions that take the whole state. Criteria: how each test starts with an empty cart, where a saved cart could enter, who needs to know where the cart sits in the state, and what a selector test has to pass in. Reading: TypeScript quick start, `createSlice`, Writing tests, and Deriving data with selectors (Redux).
- **Decision & justification:**
  - Store: a function, `setupStore(preloadedState)`. "Each test gets its own store, and the app calls the function once, in `main.tsx`. One exported store was the alternative, but all tests would share the same cart and I'd have to reset it by hand."
  - Selectors: inside `createSlice`. "They belong next to the state they read [...] Separate functions were the alternative, but each one would repeat `state.cart` and need the type of the whole state." The root reducer uses `[cartSlice.reducerPath]` as its key, "so the two can't get out of step." A selector that needs both the cart and the products would be a separate function, "because it belongs to neither slice"; the shop has none.
  - Products query: `queryFn` calls `loadProducts(signal)` and turns the result into `{ data }` on success or `{ error }` on failure.
- **Concepts explained:** The products cache lives in the store, so a new store starts with an empty cache as well as an empty cart (tested outside the project). A saved cart passed to `setupStore` goes into the state without any check, so the check has to run before that call.
- **TODO:** Student writes the typed store. Student explains why `item.quantity += 1` compiles in the reducer although `quantity` is `readonly` in `CartItem`. The Zustand version is not committed yet.

## 2026-12-25 — Typed store with Redux Toolkit

- **Did:** Student replaced `zustand` with `@reduxjs/toolkit` and `react-redux`, deleted the old store files and `use-products.ts`, and wrote the Redux store: a cart slice with `add` and the count and total selectors, `rootReducer`, `setupStore(preloadedState)`, `useAppSelector` and `useAppDispatch`, and the `Provider` in `src/main.tsx`. Types, lint, format, the starter's unit test and the production build passed. Checked against the student's store: adding A, B, A gave quantities 2 and 1 in that order, each item had only the five logged fields, earlier states were not changed, and a second store started empty. Coverage is 1.53% of statements because the store has no tests yet.
- **Options considered:** Commit the unused Zustand version first as a safe point, or leave it out of the history. The rest of the code follows the logged decisions.
- **Decision & justification:** The Zustand version was not committed, "because it was never used and I didn't want it in the history. The change of library is explained in CHANGELOG.md."
- **Concepts explained:** `setupStore` needs the type of the whole state as its parameter. Taking that type from the store it returns is a circular reference; the student takes it from `rootReducer` instead.
- **TODO:** Student explains why `item.quantity += 1` compiles in the reducer although `quantity` is `readonly` in `CartItem`. Next is loading the products with RTK Query: what `loadProducts` returns, what the query's `error` holds, where extra API fields are dropped, and what one malformed product does to the list. CI fails on coverage until the store has tests.

## 2026-12-25 — Load the products with RTK Query

- **Did:** Student wrote `shopApi` with one `getProducts` query and connected its reducer and middleware to the store. The approach changed from the logged plan: `fetchBaseQuery` with a 10-second timeout replaces `queryFn` with `loadProducts`, so `requestJson`, `loadProducts`, `ApiError`, `STATUS`, `ERROR_KIND` and `RequestState` were deleted. `validateStatus` accepts a response only if it is OK and `isProductList` passes. `productsErrorMessage` turns the query's error into a message. Types, lint, format, the starter's unit test and the production build passed. Checked against the student's store: the real API returned 20 products; HTTP 500, offline, a timeout, a body that is not JSON and a malformed product each ended in `error` with a message; `StrictMode` sent one request; leaving the page during the request and coming back sent no second one.
- **Options considered:** What the request function returns, what the query's `error` holds, where the extra API fields are dropped, and what one malformed product does to the list. Reading: RTK Query tutorial, `queryFn`, RTK Query with TypeScript.
- **Decision & justification:** Chosen in the code, with the student's reasons added afterwards.
  - `fetchBaseQuery` replaced `queryFn`: "It now sends the request, checks the status, reads the JSON, stops after my 10-second timeout and returns a typed error."
  - The store keeps RTK Query's error, and the message is worked out from it. With only the message, "I would lose the status, so the code couldn't tell a 429 from a timeout, and changing the wording would mean changing what's in the store."
  - Extra API fields are dropped in `add`. Otherwise "`description`, `category` and `rating` would be saved with every cart item, although the cart never uses them."
  - One malformed product fails the whole list. If it were skipped, "nobody would notice, because the shopper would see 19 products and no error, and neither would I."
- **Concepts explained:** Student explained why `item.quantity += 1` compiles in the reducer: "In the reducer it's an Immer draft, not a CartItem. The draft type removes readonly, because changing a draft is safe: Immer turns it into a new state. Everywhere else the item is still readonly." `fetchBaseQuery` reads the body before it calls `validateStatus`, so a body that is not JSON never reaches the status check.
- **Fixed in review:** HTTP 429 with a body that is not JSON arrived as `PARSING_ERROR` and showed "Could not load the products." The student now reads `originalStatus` for that error. Retested: a 429 with a JSON, HTML or empty body shows the rate limit message, and the other failures kept theirs.
- **TODO:** While "Try again" is running, `error` still holds the old message; handle it in the product list.

## 2026-12-25 — Navigation requirement clarified

- **Did:** No app code. Student brought a course curator's answer about "persists across navigation" (Features 4 and 9). The shop can be a one-page app, and then that requirement does not apply; or it can have several routes, for example one per product, and then the cart total has to persist across them.
- **Options considered:** One page with the cart in a flyout, or several routes with the summary on all of them. Criteria: what a second screen would give the shopper, how a reviewer who has not seen the curator's answer would check Features 4 and 9, which E2E journeys remain, what a hard reload of a nested URL does on GitHub Pages, and which logged reasons depend on leaving the products page. Reading: `docs/TASK.md` Features 4 and 9, `docs/router.md`.
- **Decision & justification:** Unresolved (not student's call) — the answer has just reopened the question. The earlier reason for two screens, "Feature 4 needs at least two screens", no longer holds as a requirement.
- **Concepts explained:** None new.
- **TODO:** Student decides between one page and several routes, and adds a link to the curator's answer here and in the pull request.

## 2026-12-25 — Screens and hash URLs

- **Did:** No app code. Student decided how many screens the shop has and what their URLs look like. Checked on the live site: `/state-management/cart` returns 404 and opens the Task 2 app, and `/state-management/#/cart` opens the Mini-shop. The Pages workflow copies its one `404.html` from the routing module.
- **Options considered:** One page with the cart in a flyout, or several routes with the summary on all of them. Criteria: what a second screen gives the shopper, how a reviewer who has not seen the curator's answer checks Features 4 and 9, which E2E journeys remain, reloading a nested URL on GitHub Pages, and which logged reasons depend on leaving the products page.
- **Decision & justification:** Two screens, Products and Cart, with hash URLs through `HashRouter`, "by choice and not because Feature 4 requires it." In the student's own words: "I chose two screens and hash URLs because a separate cart page lets me show that the cart summary persists across navigation, and gives the shopper more room to edit the cart. The hash is needed because all my course modules share one 404.html on GitHub Pages, so reloading a normal /cart URL would open my Task 2 app instead of the shop." One page with a flyout was the closest alternative; it "lost because the router costs little, and showing navigation is safer than explaining its absence."
- **Concepts explained:** None new.
- **TODO:** The router library is still confirmed in its own step, with a reason. A link to the curator's answer is still to be added. In-page links such as `#main` use the same part of the URL as hash routes, so check them when building the layout.

## 2026-12-26 — Product list

- **Did:** Student built `ProductsPage` and `ProductCard`, a `formatPrice` helper, a `useImageReady` hook that shows an image once it has loaded or a "No image" box if it fails, and plain CSS with shared variables. The starter's unit test now renders `App` inside a `Provider` with its own store. Types, lint, format, the unit test and the production build passed. Checked in Chromium: loading, failed, empty and loaded all show as planned; two extra presses during a retry sent no extra request and kept the focus on the button; the real API showed 20 cards; no sideways scrolling at 320 px. Coverage is 46% of statements because the store and the page states have no tests yet.
- **Options considered:** What the shopper sees in each state and during a retry, and which query fields decide it; how prices are formatted and where that code lives; a description or an empty `alt`. Reading: Conditional rendering and Rendering lists (React), `Intl.NumberFormat` (MDN), alt decision tree (W3C).
- **Decision & justification:**
  - States: check `isFetching`, then `isError`, then the number of products. `error` does not decide the message, "because it still holds the old error during a retry." The "Try again" button stays during a retry with `aria-disabled`, because "removing or disabling it drops keyboard focus back to the page." Messages are in an `aria-live="polite"` element.
  - Prices: one `formatPrice` helper with `en-US` and USD. "The API names no currency, so dollars are my choice. The locale is fixed because the interface is in English." Rounding "happens only when the price is shown."
  - Images: `alt=""`, because "the title is right next to the image. With the title as alt, a screen reader would read up to 97 characters twice."
- **Concepts explained:** Student worked out why the starter's test broke: `main.tsx` puts a `Provider` around `App` and the test did not.
- **TODO:** After a successful retry the button disappears and the focus goes back to the page; student decides whether to handle it now or in the accessibility review. Student explains `useImageReady`, which was not part of the plan. The unit test starts a request to the real API; settle that in the testing strategy. Next are the cart actions.

## 2026-12-27 — Cart actions

- **Did:** Student added `changeQuantity({ id, quantity })` and `remove(id)` to the cart slice, and a "Products found: 20" message after loading. Types, lint, format, the unit test and the production build passed. Checked against the student's store: 0, -1, 2.5, `NaN`, `Infinity` and a text value were ignored and left the same state object; so were unknown ids; removing the middle row kept the other rows' references; removing the last row gave a count and total of 0. Coverage is 41% of statements because these actions have no tests yet.
- **Options considered:** An invalid quantity: ignore it, correct it, or trust the UI. A maximum quantity or none. An unknown `id`: do nothing or throw. Criteria: who else could dispatch the action, what protects the total, what the shopper would see, and what helps while developing. Reading: `createSlice`, Immer in reducers, Redux style guide.
- **Decision & justification:**
  - Invalid quantity: ignored in the reducer. "If only the button had the rule, −2 backpacks would make the total negative." Correcting 2.5 to 2 "is a guess, and it hides the bug that sent it."
  - Maximum: none. "The task doesn't ask for one, and the API has no stock number."
  - Unknown `id`: nothing happens. "Removing a row that's already gone has the result the shopper wanted, so it shouldn't crash."
  - Focus after a successful retry: not moved, because that needs `ref.current.focus()` and the task allows direct DOM work only for the theme. The new message tells a screen reader user that loading worked. Checked in Chromium: the focus drops to the page, and the next Tab goes to the first control in the list.
- **Concepts explained:** Student explained `useImageReady`: it stores the `src`, so its state resets by itself if a product's image address changes. That cannot happen today, and the student keeps it because `true`/`false` "would save only the `=== src` comparison."
- **TODO:** Check the retry with a real screen reader in the accessibility review. The testing strategy and store tests move ahead of the cart controls.

## 2026-12-27 — Unit testing strategy

- **Did:** No test code yet. Student chose how to test the cart and the products, and listed 18 store tests as plain sentences before writing them.
- **Options considered:** Call the reducer directly, or go through `setupStore()`, dispatch and selectors. What belongs in store tests and what in component tests. Products in unit tests: replace `fetch`, use MSW, or mock the `useGetProductsQuery` hook. Criteria: which tests survive a renamed field, how clear a failure is, which mistakes only a component test catches, how much of the student's own code still runs, and setup cost. Reading: Writing tests (Redux), Mocking requests (Vitest), Guiding principles (Testing Library).
- **Decision & justification:**
  - Cart: through the store. "A direct call is slightly quicker to read. With one behavior per test, the test name already tells you what broke."
  - Split: "Store tests check the rules, component tests check the connections." Only a component test catches "a card that adds the wrong product, + sending the wrong number, − not disabled at 1, or a summary that doesn't update."
  - Products: MSW, because it "answers the request at the network level, so all of our own code runs." Replacing `fetch` was the closest alternative, "but it answers any address unless you check it yourself." It gets installed with the product page tests, because store tests send no requests.
- **Concepts explained:** Student explained why `items = items.filter(...)` does nothing in the reducer: "`items` is only a local variable that points to the array in the state." `state.items = state.items.filter(...)` works, but it always creates a new array, so an unknown id would change the state; that is why `remove` uses `splice`. Checked outside the project, and both hold. In MSW 3 the setting that blocks unexpected requests is `onUnhandledFrame`; the old name `onUnhandledRequest` only warned and let the real request through.
- **TODO:** Student looks for a logged store decision that none of the 18 tests protects, and decides how the "changes nothing" tests prove it. Then add `selectCartItems` and write the store tests.

## 2026-12-27 — Store tests

- **Did:** Student wrote 22 store tests from 19 planned names (20 for the cart slice, 2 for `setupStore`) and added the `selectCartItems` selector. All 23 unit tests, types, lint, format and the production build passed. Coverage is 64% of statements; the product page tests cover the rest. Student ran the tests against 30 broken copies of the store. In review they ran against 18 more, and 15 were caught.
- **Options considered:** How to prove that "nothing changed": compare the state object with `toBe`, or its content with `toEqual`. How to compare totals: exact or close to. Several invalid quantities in one test or in one test each. Reading: `expect` and `test.each` (Vitest).
- **Decision & justification:**
  - "Nothing changed" is checked with `toBe`. "I'm protecting 'the same object', not 'the same content'. A new array would re-render the cart page for nothing."
  - The total uses `toBeCloseTo` with two decimals. "Whole-number prices would avoid the problem, but they'd hide how real prices behave."
  - `it.each` for invalid quantities. "In a loop, a failure on 0 would stop the test, and you'd learn nothing about the other three values."
- **Concepts explained:** Student found the unprotected decision: no test checked that `setupStore` uses the cart it is given. Test 19 now covers it.
- **Fixed in review:** Three broken copies passed all tests: adding again raised the first row instead of the matching one, `changeQuantity` set the first row instead of the matching one, and `selectCartItems` returned a new array on every read. Student found the shared cause of the first two: the product was "always the first row, or the only one." Both tests now act on the second of two rows, and a new test reads the items twice and compares them with `toBe`. All three copies now fail; 24 unit tests pass.
- **Fixed in review (second round):** A copy that raised the last row instead of the matching one still passed. Both tests now use three rows, act on the middle one and check all three.

## 2026-12-27 — Plan for the product page tests

- **Did:** No test code yet. Student listed 19 tests as plain sentences, covering loading, loaded, empty, failed, the retry, the status area, images, `App` and the helpers.
- **Options considered:** Test each error message through the page, or call `productsErrorMessage` directly. Find things by text and role, or by class name. How to notice a request that has no MSW handler. Reading: MSW quick start, `server.listen` options, Testing Library queries.
- **Decision & justification:**
  - Error messages: through the page, six cases in one `it.each`. A direct call proves "only that an error object I made up gives the right text. That's how the 429 bug got through: the real error had a different shape than expected."
  - Queries: text and roles, "because they survive a redesign and class names don't." The message area changes from `aria-live="polite"` to `role="status"` so that tests can find it by role.
  - Missing handler: record the request and fail the test in an `afterEach`, because a test that expects "Couldn't reach the server." would otherwise pass wrongly.
- **Concepts explained:** Tried outside the project with MSW 3: a function given to `onUnhandledFrame` that only records lets the request reach the real server, and so does calling `defaults.error()` inside it, which only prints. The setting `'error'` and a function that throws both block it. jsdom has no `img.decode()`, so a load event in a test throws. A fake clock does trigger the 10-second timeout.
- **TODO:** Student decides how an unexpected request is both recorded and blocked, then writes the tests.

## 2026-12-27 — Product page tests

- **Did:** Student installed `msw` and wrote the planned tests for the page, `ProductCard`, `App` and the helpers. The message area is now an `<output>` element, which has the `status` role. All 56 unit tests, types, lint, format and the production build passed. Coverage: 97.5% of statements, 98% of branches, 97% of functions, 98.6% of lines, so all four limits are met for the first time. `src/mocks` is excluded from coverage. In review the page tests ran against 18 broken copies of the page, and 14 were caught.
- **Options considered:** How to both record and block a request that has no handler: MSW's `'error'` setting with its `request:unhandled` event, or a catch-all handler. How to test image loading without `img.decode()` in jsdom.
- **Decision & justification:** The `'error'` setting blocks the request, the event records it, and an `afterEach` in `vitest.setup.ts` fails the test and names it. "Each part does one job, and both are normal MSW features. The catch-all handler also works, but it makes every request look expected." Student checked it by removing the products handler from a test that expects "Couldn't reach the server.": the message appeared and the test still failed.
- **Concepts explained:** None new.
- **Fixed in review:** Four broken copies passed: one dropped the products cache as soon as the shopper left, two let `useImageReady` ignore a changed `src`, and one did not handle a failing `decode()`. Student found that the first was a problem in the app too: the default cache time of 60 seconds is shorter than a visit to the cart, so "my reason for choosing it wouldn't have held." The list is now kept for 5 minutes, and the test spends four minutes in the cart. The hook is now used by a shared `ProductImage` component and has its own tests. All four copies now fail.

## 2026-12-27 — Cart controls

- **Did:** Student added "Add to cart" to each product card, and a `CartPage` with a `CartRow` per item: −, quantity, +, Remove, the row total and the cart total. `Button` and `ProductImage` are shared components. `CartPage` is shown below the products until the screens exist. All 72 unit tests, types, lint, format and the production build passed, with 99% statement coverage. In review 17 broken copies were all caught. Checked in Chromium: adding, changing and removing; two extra presses on − at 1 did nothing; no sideways scrolling at 320 px.
- **Options considered:** How to name 20 "Add to cart" buttons; `disabled` or `aria-disabled` for − at 1; what the page says after Remove and when the cart is empty. Reading: Label in name (WCAG), Button pattern (ARIA APG), `aria-disabled` (MDN).
- **Decision & justification:**
  - Names: the visible words first, then the product, like "Add to cart: Backpack". Voice control still matches "click Add to cart"; "'Add Backpack to cart' would break that." The symbols are named "Decrease quantity" and "Increase quantity".
  - − at 1: `aria-disabled`, because with `disabled` "the button loses the focus as soon as the quantity reaches 1." A press that gets through sends 0, and the reducer ignores it. "The rule stays in one place."
  - After Remove: an `<output>` says which product was removed, and that the cart is empty after the last row. The message disappears when the product is added again.
  - The component is called `CartRow`, because `CartItem` is already a type.
- **Concepts explained:** None new.
- **TODO:** Check the re-render prediction with the Profiler, and decide whether the other cart rows may re-render when one changes.

## 2026-12-27 — Partial updates measured

- **Did:** No app code. Student wrote down which components re-render for three cart actions, then measured with the React Profiler. All predictions were right: `App`, `ProductsPage` and all 20 product cards stay still; `CartPage` and every cart row re-render. Repeated in review with render counters in a copy of the app, with the same result.
- **Options considered:** Let the other cart rows re-render when one changes, or prevent it with `memo`. Criteria: how many rows a cart has, how long the render takes, whether `memo` alone is enough with the props `CartPage` passes, and whether another row is "unrelated UI" in the task's sense. Reading: React Developer Tools, Render and commit, `memo` (React).
- **Decision & justification:** No `memo`. "This shop has 20 products, so 20 rows is the most possible." It "would also need `useCallback`, which is more code to save about 1 ms." Another row is not unrelated UI: "It belongs to the list that just changed." A cart with hundreds of rows, or rows that are slow to draw, would change the decision.
- **Concepts explained:** Development timings are much higher than production ones, because development React does extra checks and `StrictMode` renders twice. Measured in review, middle of 12 presses on +: 0.6 ms with 3 rows and 1.5 ms with 20 rows in a production build; 7 ms and 36 ms in development. The student's recording shows 21 ms because it was made in development.
- **Corrected by student:** The unchanged rows re-render "because their parent, `CartPage`, re-rendered. By default, React renders everything inside a component that renders, even if the props are the same." A new `onRemove` "only matters with `memo`, because `memo` is what makes React compare the props." The decision stays the same.

## 2026-12-27 — Router and screens

- **Did:** Student installed `react-router` and split the app into two screens. `RootLayout` has the shop name, links to Products and Cart, and the current screen. `NotFoundPage` is shown for any unknown address. Each screen has its own page title. New tests cover opening four addresses, following the links, and the cart after navigating. All 78 unit tests, the starter E2E test, types, lint, format and the production build passed, with 99% statement coverage. Checked in Chromium under the same path as on GitHub Pages: links, Back, Forward, reload on the cart and unknown addresses all work, and nothing scrolls sideways at 320 px.
- **Options considered:** React Router, TanStack Router, or a small router based on `hashchange`. A "not found" message or a redirect for unknown addresses. The router inside `App` or around it. Criteria: what the student already knows, setup for two routes, what must be written and tested without a library, how a test opens the cart screen directly. Reading: `docs/router.md`, React Router modes, `HashRouter`, TanStack history types, `hashchange` (MDN).
- **Decision & justification:**
  - Router: React Router in declarative mode. "I know it from Task 2, and it already has hash addresses, links that mark the current screen, and a 'not found' route." With TanStack Router, "two routes with no params don't need its extra setup." The cost is about 14 kB of gzipped JavaScript, confirmed in review (101.5 kB before, 115.5 kB after). "I don't need its data loading, because RTK Query does that."
  - Unknown address: a "Page not found" message with a link to the products. With a redirect, people "could think the link worked."
  - Place: `HashRouter` goes around `App` in `main.tsx`, and the routes stay inside `App`. A test wraps `App` in `MemoryRouter` and opens directly on the cart. With `HashRouter` inside `App`, "each test would have to change the browser address first and reset it afterwards."
- **Concepts explained:** None new.
- **Found in review:** 17 of 20 broken copies were caught. Three passed: the Cart link replacing the history entry (Back then skips the products), `<main>` turned into a `<div>`, and the "not found" sentence removed. The address `#/cart/` opens the cart, but the Cart link is not marked as current.
- **TODO:** Student decides which of the three gaps need a test, and at which level. After following a link, check what a screen reader says about the new screen (accessibility review). The cart is still empty after a reload until persistence is added. Next is the cart summary.

## 2026-12-27 — Plan for the cart summary

- **Did:** No app code yet. Student decided what the summary looks like and listed 14 tests as plain sentences. In review the plan was tried in throwaway copies of the app in Chromium.
- **Options considered:** A line in the header, a bar that stays visible, or a panel that lists the items. What to show for an empty cart and on the Cart screen. Reading the store in `RootLayout` or in a separate component. Criteria: what the shopper sees after scrolling, space on a 320 px screen, covered focus, keyboard use, whether it needs a DOM call. Reading: Deriving data with selectors (Redux), Disclosure pattern (ARIA APG), `<details>`, Popover API and `<dialog>` (MDN), Status messages (WCAG).
- **Decision & justification:**
  - Form: a one-line bar that sticks to the top, "Cart: 3 items, $154.55", with a "View cart" link. "A line in the header would have scrolled away." A panel lost "because the Cart screen already does that." The bar can hide a focused button, and `scroll-padding-top` fixes it.
  - Empty cart: the bar shows "Cart: 0 items, $0.00", "so the page doesn't jump on the first add."
  - Cart screen: the bar stays, "because the page total is below the rows and can be off screen." The link stays too, because "removing it would lose the keyboard focus right after it is pressed."
  - Store access: a separate `CartSummary` with one selector for the count and one for the total. Student predicted that "Add to cart" re-renders only `CartSummary` and its link, but `RootLayout`, all three links and `Outlet` if the layout reads the store. Both predictions held in review.
  - Screen readers: the text is in an `<output>` that is always on the page, so the whole line is read and "the focus stays on the button."
  - Gaps from the router step: Back gets an E2E test, "because it is about the real Back button." `<main>` is covered by the unit test helper. The "not found" sentence gets no test, because "a test would only repeat the wording."
- **Concepts explained:** A sticky element stays only as long as its parent is on screen. Tried in review: inside `<header>` the bar scrolled away with it.
- **Found in review:** The covered button is real, and a padding of 39 px fixes it while the bar has one line. At 320 px a cart of 16 items for $10,447.30 wrapped the bar to 62 px, and the same padding left a button 56% covered. Nineteen presses of Shift+Tab from the bottom of the page never showed the problem even without the fix, because the browser centers a button that is off screen.
- **TODO:** Student decides what a screen reader user should hear on the Cart screen, where + changes two status elements (the row quantity and the summary) and Remove changes two as well. Student decides whether to make the E2E decisions now or keep the four E2E tests for that step.

## 2026-12-27 — Cart summary

- **Did:** Student built `CartSummary` and a sticky bar in `RootLayout` that holds the Products and Cart links and the summary. All 86 unit tests, types, lint, format and the production build passed, with 99% statement coverage. `tsc` now checks `e2e/` too. Checked in Chromium at 280, 320, 640 and 1280 px, on low screens and with doubled text: the bar never covered the focused button, and nothing scrolled sideways.
- **Options considered:** Where the bar sits and which landmark it belongs to. Whether longer text wraps, is cut off, or changes the scroll padding. On the Cart screen, hear both changed messages or only one. Reading: Landmark regions (ARIA APG), `<output>` (MDN).
- **Decision & justification:**
  - One link to the cart: the planned "View cart" link was dropped, "because the navigation already has one", and in the sticky bar "it stays in reach, even after product 20."
  - Place: between `<header>` and `<main>`, directly in the layout wrapper. "The wrapper is as tall as the page, so the bar never scrolls away." The summary is a region named "Cart summary", "because it belongs to the whole shop and not to one screen."
  - Longer text: the bar wraps, "because cutting off the total would be worse." `scroll-padding-top` is 7rem, so "it grows with the user's text size."
  - Low screens: the bar sticks only from a height of 20rem, "so it can't fill a small or zoomed screen."
  - Announcements: one press, one message. On the Cart screen the summary is visible but silent. "The long line would repeat after every press, and when two live regions change together, one message can get lost."
- **Concepts explained:** None new.
- **Found in review:** 14 of 15 broken copies were caught by the unit tests. The other one, a wider route pattern for the silent summary, changes nothing a user can notice.
- **TODO:** Try the announcements with a real screen reader (accessibility review).

## 2026-12-27 — End-to-end tests: approach and first journeys

- **Did:** Student wrote five Playwright tests: the summary and Cart link after adding the last product, a focused button behind the bar (completely and partly), Back from the cart, and opening the cart by its address. All six E2E tests pass, and 10 runs of each in a row had no failure.
- **Options considered:** A stubbed or the real product API. How to organize the spec files. Doing this now or after the unit tests of the remaining features.
- **Decision & justification:**
  - Now, because "only a real browser can check the sticky bar and the covered button."
  - Stubbed API, "so prices never change and the tests work offline."
  - One file per journey, with the shared products in `fixtures.ts`.
  - The covered-button tests start with the button already behind a two-line bar. Student checked that both fail without the padding, and that the "partly" case also catches a padding that is too small.
- **Concepts explained:** None new.
- **Found in review:** 9 of 11 broken copies were caught, including a padding of 4.5rem and a bar inside `<header>`. Two passed: the bar sticking on low screens too, and the bar without `z-index`. The starter smoke test does not use the fixture, so it still calls the real API.
- **TODO:** Student decides whether the low-screen rule needs a test and what happens to the smoke test, and explains why the bar needs `z-index`. Still to come: E2E for changing a quantity, the cart after a reload, and the theme.

## 2026-12-28 — Review points from the cart summary closed

- **Did:** Student added two E2E tests, deleted the starter smoke test, committed and pushed. All 86 unit tests and 7 E2E tests pass, and six runs of each E2E test in a row had no failure. Student reports that CI is green.
- **Options considered:** Whether the low-screen rule needs a test, and at which level. Keep, change or delete the smoke test.
- **Decision & justification:**
  - Low-screen rule: one E2E test, because "nobody would notice if it broke, except people who zoom in a lot", and "jsdom has no layout, so only a real browser can check it."
  - Smoke test: deleted. "Every other E2E test already opens the app", and the check for "Mini-shop" moved to `navigation.spec.ts`. No E2E test calls the real API now.
- **Concepts explained:** Student explained why the bar needs `z-index`: "an element with opacity below 1 gets its own stacking context and is painted at the same level as positioned elements", and at the same level "the one later in the page wins." Student also found that an image that is still loading would take the click meant for the Cart link, and wrote a test for it.
- **Found in review:** Without `z-index`, and without the low-screen rule, exactly the matching new test fails.

## 2026-12-28 — Context or store: theme and cart

- **Did:** No app code. Student compared how the theme and the cart are used in this app. The final written rationale follows once the theme is built.
- **Options considered:** Criteria: how often each value changes, which components read it, what re-renders when it changes, what is gained or lost the other way round. Reading: Passing data deeply with context, `useContext` (React).
- **Decision & justification:**
  - The theme changes "rarely, usually zero to two times in a visit." The cart "can change dozens of times."
  - Only the theme switch will read the theme, "because every other component gets its colors from CSS variables." The cart is read by `CartSummary` and `CartPage`.
  - With the cart in Context, one press of + would also re-render all 20 product cards. "The cards only need the function that adds a product, but it comes from the same Context as the items, and React re-renders every component that reads a Context when its value changes."
  - The theme would work in the store too, but "a rarely changed value with one reader would need its own slice, and a selector saves nothing when only one component reads the value."
- **Concepts explained:** None new.
- **Found in review:** Measured on a one-page copy of the app. One press of + re-rendered 0 product cards with the store and 20 with one Context, as the student predicted. With two Contexts, one for the items and one for the dispatch function, it was 0 again, the same as with the store.
- **Follow-up answered by student:**
  - Why the store, if two Contexts avoid the extra re-renders: "Not re-renders in today's app." The store is already there for RTK Query, so "the cart is only one more slice." With Context the student would have to write the provider, the hooks and the copying updates, and would lose Redux DevTools and the development error for changes outside a reducer. If the cart later gets a coupon, a component that selects only the count and the total would not re-render. "For a small app without RTK Query, two Contexts and a reducer would be a good choice."
  - Why Context, if only the switch reads the theme: "The theme belongs to the whole app, not to one button." Its value, its saving and the attribute stay in one provider. "Two switches with their own `useState` could show different states, but with Context they always agree." The task also requires it.
- **TODO:** Student writes the final rationale after the theme is built.

## 2026-12-28 — Plan for the theme

- **Did:** No app code yet. Student decided how the theme starts, how it is changed, where the control sits and what a missing provider does.
- **Options considered:** Light, system or saved theme on the first visit. A button, a switch or a choice of three. Header or sticky bar. An error or a default value without a provider. Reading: Switch pattern (ARIA APG), `prefers-color-scheme` (MDN), `createContext` (React).
- **Decision & justification:**
  - First visit: the system's theme. The visitor has "already made that choice once, so a light page in a dark system would ignore it."
  - Reload: the choice is saved in `localStorage`, but only when the visitor presses the switch. "Saving on the first visit would store the system's theme as if it were their choice."
  - Control: a `<button role="switch">` named "Dark theme". It has two states, "and that is exactly what a switch is for." The name stays and `aria-checked` changes. A third "system" option was rejected because following the system is already the default until the first press. Known cost: "after a press there is no button to go back to 'system'."
  - Place: the header. In the sticky bar the switch would make it 116 px instead of 78 px high at 320 px. "The bar stays on screen all the time, so it should hold only what the shopper needs often."
  - Missing provider: `useTheme` throws. A default such as "light" "would hide the mistake: the page would look fine, but the switch would do nothing."
- **Concepts explained:** jsdom has no `window.matchMedia`, so tests need a stand-in for it.

## 2026-12-28 — Plan for the theme: remaining details

- **Did:** No app code yet. Student made the four open decisions, predicted the re-renders and listed 15 tests as plain sentences. In review the color idea was tried in throwaway copies of the app.
- **Options considered:** What the page shows before the effect has run, with the attribute allowed only in a `useEffect`. Follow a system change at once or on the next load. What to do with a bad saved value. The provider in `main.tsx` or in `App`. Reading: `useEffect` and `useState` (React), `prefers-color-scheme`, `color-scheme` and `matchMedia` (MDN).
- **Decision & justification:**
  - Before the effect: the colors use `light-dark()` with `color-scheme: light dark`, so a dark system is dark from the first frame. A saved dark theme on a light system is light for a moment. "A script in `index.html` would prevent it, but the task doesn't allow that, so I accept it."
  - System change: followed right away with `useSyncExternalStore`, because "nothing saved means 'follow the system', and many devices turn dark in the evening." After a press, system changes are ignored.
  - Bad saved value: it counts as nothing saved and is removed. If `localStorage` throws, the switch still works, but the choice is not remembered. The key is `mini-shop:theme`, "because a plain `theme` could be overwritten by another course app on the same `github.io` address."
  - Provider: inside `App`, around the routes. The router and the store stay outside, "because tests need their own versions of them. The theme needs no other version, so the tests should use the real one."
  - Prediction: a press re-renders only `ThemeProvider` and `ThemeSwitch`. The routes are passed in as `children`, "so React sees the same element and skips them."
- **Concepts explained:** The production build replaces `light-dark()` with its own CSS variables, which depend on the `color-scheme` rules in the CSS. Tried in review: the plan works in development and in the production build, for both system themes, with either saved choice and without JavaScript. Without `color-scheme: light dark` on the root, the production page lost its background color. With the attribute rules placed before the `:root` rule and with equal weight, the choice had no effect.
- **TODO:** Student decides when the bad value is removed, and how product photos with a white background look on the dark page.

## 2026-12-28 — Theme switch

- **Did:** Student built `ThemeProvider`, `useTheme`, `useSystemTheme` and the "Dark theme" switch in the header, gave every color a dark value, and wrote the 15 planned tests. All 102 unit tests pass with 99% coverage, and all 12 E2E tests pass against the production build.
- **Options considered:** Remove a bad saved value or leave it, given what a component may do while rendering. Leave the product photos as they are on the dark page, or change something. Reading: Keeping components pure (React).
- **Decision & justification:**
  - Bad saved value: never removed, which changes the earlier plan. "The first read runs during render, and a render must not change anything outside." Leaving it is harmless: "it counts as nothing saved, and the next press overwrites it."
  - Photos: a white background and rounded corners in both themes. On the dark page the real photos "look like clean tiles", and the background "also fills the space around photos that aren't square."
- **Concepts explained:** Student explained which test guards which production build trap: only test 12 notices a missing `color-scheme: light dark`, "because in test 13 the attribute sets the scheme itself."
- **Found by student:** With a mouse, the pressed color never appeared, "because the hover rule was stronger." It was an older mistake, found by the new contrast test and fixed for buttons and links.
- **Found in review:**
  - The prediction holds: on both screens a press re-renders only `ThemeProvider` and `ThemeSwitch`.
  - All text on the three screens has a contrast of at least 7:1 in both themes. The switch fits at 320 px and stays visible in forced-colors mode.
  - 16 of 17 broken copies were caught by unit tests. The one that passed never stops listening to the system theme.
  - 5 of 9 broken copies were caught by the theme E2E tests. Two that passed matter to visitors: without the `data-theme='light'` rule, a press on a dark system moves the switch but the page stays dark; and dark text on the dark page is not noticed. The other two were the switch without a focus outline and the photos without a background.
- **TODO:** Student decides which of these gaps need a test.

## 2026-12-28 — Written rationale: theme in Context, cart in the store

- **Did:** Student wrote the rationale in `README.md`, under "Why Context for the theme and a store for the cart".
- **Options considered:** `README.md` or `CHANGELOG.md`. Reading: Passing data deeply with context (React).
- **Decision & justification:** The theme "is one value that rarely changes" and only the switch reads it. For the cart, "re-renders alone don't decide it": the store wins "because RTK Query already uses one for the products, so the cart is just one more slice", plus DevTools, simple immutable updates and selectors. "In a small app without RTK Query, two Contexts would be enough."
- **Concepts explained:** None new. The earlier argument about testing without React was dropped after review, because a reducer for `useReducer` can be tested without React too.
- **Found in review:** The README says the student ran the one-page test, while this log mentioned only the measurement made in review, so the student was asked about it. The README shows that all 20 cards re-render, but not the general rule about Context behind it.
- **Follow-up:** Student first asked to take the sentence about the test out of the README, then remembered having run the test too and put the sentence back. The numbers in the README are the same as those measured in review. Student considers the README finished. The general rule is in this log in the student's words, under "Context or store: theme and cart": "React re-renders every component that reads a Context when its value changes."
- **TODO:** None.

## 2026-12-28 — Theme tests: two gaps closed

- **Did:** Student extended one E2E test and added another. All 102 unit tests and all 15 E2E tests pass, the E2E tests against the production build.
- **Options considered:** For each gap found in review: add a test, or explain why none is needed.
- **Decision & justification:**
  - Light choice on a dark system: tested. The old test "never tried a dark system and a press to light, and that is the only case where the light rule matters." It now runs in both directions, each with a reload.
  - Normal text: tested, because "everything a visitor reads has to be readable: headings, prices, the cart summary and messages, not only links and buttons." The new test checks all text on the three screens in both themes. The check of hovered and pressed colors stays a separate test, "because those colors appear only while the mouse is on the control."
- **Concepts explained:** Student added the general rule to the README: "A component can't subscribe to only a part of a Context: when the value changes, every component that reads it re-renders, even if the part it uses stayed the same."
- **Found in review:** All 7 broken copies were caught, each by exactly one test. They include both earlier gaps, and text that is unreadable only on the Cart screen or only on the "Page not found" screen.
- **TODO:** Three smaller things have no test, and the student has not been asked about them yet: the listener for the system theme is removed when it is no longer needed, the focus outline of the switch, and the white background of the photos.

## 2026-12-28 — Plan for saving the cart

- **Did:** No app code yet. Student decided how the cart is saved and restored, and listed 16 tests as plain sentences. The theme and the rationale are committed and pushed; student reports that CI is green.
- **Options considered:** A store subscription, Redux Toolkit's listener middleware, redux-persist or a custom hook. Criteria: when it writes, whether the saved cart is there on the first render, whether it can be tested without React. Also: a broken saved cart, a changed price, two open tabs. Reading: Store (Redux), `createListenerMiddleware` (Redux Toolkit), redux-persist, Reusing logic with custom hooks (React), `storage` event (MDN).
- **Decision & justification:**
  - Saving: a store subscription. "It is a few lines next to the store, needs no React, and writes only when the cart itself changed." The saved cart is read before the store is created, "so it is there on the first render."
  - Broken saved cart: the bad row is dropped and the others stay, because "losing one row is better than losing the whole cart." A row needs everything a product has, plus a `quantity` that is a whole number of at least 1. A value that is not a list, or not JSON, gives an empty cart.
  - Changed price: the visitor sees the current one, because "it is what they would pay today." The saved copy shows first, "so the total is there at once, and the new price replaces it when the products arrive."
  - Two tabs: they stay in step through the `storage` event. "Without it, the second tab overwrites the first: in my test, a product added in the first tab was lost."
- **Concepts explained:** A store subscriber runs after every action, so it has to find out by itself whether the cart changed. A row that gets the same price again counts as unchanged, but a list rebuilt with the same values counts as changed. The `storage` event reaches only the other tabs, never the tab that wrote.
- **Found in review:** Only `ProductsPage` requests the products. A visitor who opens the Cart directly would keep seeing the saved prices, so test 14 can't pass yet. The summary shows the total on every screen, also on "Page not found".
- **TODO:** Student decides where saving and listening start (`setupStore` is also used by every test), which part of the app requests the products and how the current price reaches the cart, and gives a reason for keeping a product that the shop no longer lists.

## 2026-12-28 — The cart is saved and restored

- **Did:** Student built the saving, the current prices and the two tabs in one step: `setupSavedStore` next to `setupStore`, helpers that read, check and write the saved cart, and the product request in `RootLayout`. The 16 planned tests are written. All 128 unit tests pass with 99% coverage, and all 17 E2E tests pass against the production build.
- **Options considered:** Saving inside `setupStore` or in a separate step. Products requested by the Cart page, by `RootLayout` or once at the start. The cart slice reacting to the loaded products, or a selector that finds the current price. Criteria: what every unit test would do, where the total must be current, what gets saved, how many places hold a price, what re-renders. Reading: Prefetching and `createSlice` (Redux Toolkit), Deriving data with selectors (Redux), `storage` event (MDN).
- **Decision & justification:**
  - Where saving starts: only `main.tsx` calls `setupSavedStore`. "Inside `setupStore`, every test would read and write the saved cart." Student tried it, and "gives each store its own cart" failed.
  - Who requests the products: `RootLayout`, because the summary is on every screen, "so the total has to be current on every screen, also on 'Page not found'."
  - How the current price arrives: the cart slice reacts with `extraReducers`. "With a selector, the saved rows would keep the old price", every place that shows a price "would have to remember to use it", and it "would build new rows, so it would need memoizing." Title and image follow the same rule.
  - A product that is no longer listed keeps its row, "because only the shopper should remove something from their cart." If the shop once sent an empty list by mistake, "removing rows would empty every cart."
  - The same product saved in two rows: the first row stays. "The shop never saves two, so the second is damage, and adding them up would guess a quantity."
  - Another tab clears the whole storage: the open tab keeps its cart, because all course apps share this storage, "so another app could have cleared it."
- **Concepts explained:** Student explained why two tabs don't write forever: tab B "writes the same text again", and the browser sends a `storage` event "only when the saved text really changes, so tab A hears nothing and it stops." Student counted one write in each tab and one event.
- **Found in review:**
  - All 23 broken copies were caught by unit tests, and both broken copies for the browser were caught by E2E tests.
  - Confirmed in Chromium: the saved cart is there from the first render, one request on each screen, one write in each tab and one event, and no error when the storage is blocked. When the prices arrive on the Cart screen, `RootLayout` does not re-render.
  - `RootLayout` is always on the page, so the product list is always in use. The cache time of 5 minutes therefore no longer does anything in the app: with a cache time of 1 second and 3 seconds in the cart, there was still only one request. The prices are as new as the last page load.
  - No E2E test changes a quantity yet, which Feature 9 asks for.
- **TODO:** Student decides what happens to the cache time and its test, and whether prices should also be renewed in a tab that stays open. E2E test for changing a quantity.

## 2026-12-28 — Changing a quantity end to end, and the products cache

- **Did:** Student wrote the last E2E journey the task names, "a visitor changes a quantity in the cart, and a reload keeps it", and removed the cache time together with its test. All 128 unit tests pass with 99% coverage, and all 18 E2E tests pass against the production build.
- **Options considered:** Keep, change or remove the cache time that no longer has an effect. For a tab that stays open: accept the prices of the last page load, renew the list when the visitor comes back to the tab, or renew it at intervals. For the E2E test: what the visitor presses, which file it belongs in, what it proves that unit tests can't. Reading: Cache behavior, `setupListeners` and Polling (RTK Query).
- **Decision & justification:**
  - Cache time: removed. Its test passed only because it rendered `ProductsPage` without `RootLayout`, so "it only proved that the setting works in RTK Query, and nothing about my app." A new test uses the whole app: the products are there at once after an hour in the cart, without a second request.
  - Open tab: accepted that prices are as new as the last page load. "Prices hardly ever change in this API", and "the shop also has no checkout, so nobody pays an old price." In a real shop the student would renew the list when the visitor comes back to the tab, "and let the server confirm the price at checkout."
  - Quantity test: its own file, `cart-quantity.spec.ts`, "because it is one of the four journeys the task names." It proves "that a visitor can really press the buttons": student covered the cart with an invisible layer, all unit tests still passed and this test failed.
- **Concepts explained:** Student explained why `RootLayout` uses `useQuerySubscription`: `useGetProductsQuery` "also gives the component the result, so `RootLayout` would re-render whenever the request changes, although it doesn't use the result."
- **Found in review:** The measurement was repeated with the same result: with `useGetProductsQuery`, `RootLayout`, the theme switch, each link and the cart summary re-render two more times while the products load; with `useQuerySubscription` they don't. Both send one request. The new unit test fails when `RootLayout` stops requesting the products. The quantity test caught all three broken copies (an invisible layer, − without effect, no saving) and passed six more runs without a failure.
- **TODO:** Accessibility review, including a real screen reader: the message after a successful retry, the cart summary, and what is said after following a link. Student adds the link to the curator's answer or decides that it is not needed.

## 2026-12-28 — Check against the task before the deadline

- **Did:** Student pushed everything and opened the pull request into `state-management`. In review the project was compared with every feature, technical requirement and penalty in `docs/TASK.md`.
- **Options considered:** Do the remaining optional reviews now (E2E, state, accessibility with a real screen reader), or after the deadline.
- **Decision & justification:** Deferred by student, "as the deadline is very soon." None of these reviews is a scored item. Revisit after the task has been graded.
- **Concepts explained:** None new.
- **Found in review:** Every feature is built and tested, and no penalty was found. CI is green for the pushed commit. The live shop was tried with the real API: adding, changing and removing products, navigating, reloading and the theme all work, without errors.
- **TODO:** After grading: try a real screen reader for the message after a successful retry, the cart summary, and following a link. The link to the curator's answer about navigation was not added.
