# Decision log — Weather Dashboard (Task 1)

## 2026-12-10 — App sketch and saved-list state tool

- **Did:** Agreed the component split and where state lives. No feature code yet.
- **Options considered:** `useState` vs `useReducer` for the saved-locations collection and each item's fetch lifecycle. Criteria: add / remove / refetch stay consistent as the collection changes; each item's `idle → loading → success/error` lifecycle; update logic that can be unit-tested on its own. Reading: `docs/hooks.md` → Basic Hooks (`useState`) and Advanced Hooks (`useReducer`).
- **Decision & justification:** `useReducer` for the saved list in App — "the collection plus each item's idle → loading → success/error lifecycle." Search text and units stay `useState`. The current search result stays separate from the saved list until the user saves it.
- **Concepts explained:** The controlled search input and the units selector are specified as `useState`. The collection is the state-tool decision. Fetch failures must show a human-readable message and leave the console clean; the Error Boundary's thrown error is the one that gets logged.
- **TODO:** Search bar first. Still open before later slices: what the search effect depends on, how `tempC` relates to imperial units, how `useLocalStorage` feeds the reducer, where the per-item refetch effect lives, Error Boundary fallback and recovery, and the test strategy.

## 2026-12-11 — Controlled search bar

- **Did:** Added `SearchBar` with a controlled city input and a metric/imperial `<select>` beside the Search button. `App` stores the last submitted city and units and prints them. Copied the fixed `SavedLocation` shape into `src/types`. Branch is `functional-components_aghasy8888`.
- **Options considered:** On a blank or whitespace-only submit, either skip `onSearch`, or call it and let a later error state handle it.
- **Decision & justification:** A blank city is not a search, so the form never reports one. Skip `onSearch`. The Search button stays disabled until `city.trim()` is non-empty, and the submit handler returns early on the same check. An empty city cannot be fetched, so it should not enter App or the later `useEffect`. The readable fetch error is for a request that failed. Using it for an empty box would make "you did not type a city" look like a network failure, and that failure must not log an error. Trimming before the check means spaces are the same as empty, and a real submit such as " Yerevan " is passed as "Yerevan". The early return covers Enter as well as the button, so both paths follow one rule. App only stores a submit that happened, so "No search yet." stays until the first real city. A blank or whitespace-only city is not a search, so the form does not call `onSearch`. The later error message is for a request that failed, not for an empty box.
- **Concepts explained:** Draft city and units stay in `SearchBar`. `App` only hears about a submit. `LastSearch` is a temporary stand-in until the real search result exists.
- **TODO:** Formatting is fixed (`pnpm format:fix`) and the inline comments on `SavedLocation` were removed, so that Oxlint warning is gone. Next decision: what the search `useEffect` depends on.

## 2026-12-11 — Note

`CHANGELOG.md` was edited directly by the student (not through the AI-maintained record): the 2026-12-11 search-bar entry's justification and TODO were replaced.

## 2026-12-11 — What the search effect depends on

- **Did:** Chose the dependency for the search effect. No effect and no `WeatherCard` yet.
- **Options considered:** The effect depends on the live city text. Or it depends on the city and units stored at submit. Or it depends on that submitted query plus a value that changes on every submit. Criteria: a keystroke must not fetch, Search must fetch, and the same city and units submitted again must fetch again. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** The third. A keystroke must not fetch. Search must fetch. Searching Paris again must fetch again, because submit is a new request even when the city and units are unchanged. `useEffect` repeats only when a dependency changes, so the dependency is a `requestId` stored with the submitted query, not the draft input.
- **Concepts explained:** `useEffect` runs again only when a dependency changes (`Object.is`). A new object still skips a second Paris if the effect depends on that object's fields. Depending on `requestId` makes the repeat explicit.
- **TODO:** `WeatherCard` with no network call. `App` stores `{ city, units, requestId }` on submit. Still open: how `tempC` relates to imperial units, how `useLocalStorage` feeds the reducer, where the per-item refetch effect lives, Error Boundary fallback and recovery, and the test strategy.

## 2026-12-11 — Weather card and submitted query

- **Did:** Replaced `LastSearch` with `SubmittedQuery` (`city`, `units`, `requestId`). Each submit stores a new id (`1`, then previous + 1). `WeatherCard` shows "No search yet." or the city, units, and request id. No effect and no fetch.
- **Options considered:** None new. This slice follows the logged `requestId` decision.
- **Decision & justification:** Same as the search-effect entry: the card shows `requestId` so a second submit of the same city is visible before a fetch exists.
- **Concepts explained:** The functional `setQuery` update reads the previous id, so two quick submits cannot both compute the same next id from a stale render.
- **TODO:** Before the fetch: what `tempC` means for imperial, and how the effect drops a stale response. Still open after that: `useLocalStorage` with the reducer, per-item refetch, Error Boundary, tests.

## 2026-12-11 — Celsius, abort, Open-Meteo

- **Did:** Locked how temperature is stored, how a stale search is dropped, and which API the search uses. Then implemented it: `fetchWeather` geocodes and loads Celsius, `useWeatherSearch` runs that in an effect keyed by `requestId`, city, and units, and `WeatherCard` shows loading, the error, or the converted temperature. No save list yet.
- **Options considered:** Store Celsius and convert for display, or store the selected unit's number in `tempC`. Drop a slow response with `AbortController`, or ignore it with a cancelled flag. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** Always store Celsius. `tempC` should have one consistent meaning across the application, regardless of the user's unit preference. This avoids mixing Celsius and Fahrenheit in application state and simplifies calculations, comparisons, and future features. Imperial units should only affect presentation: convert Celsius to Fahrenheit when displaying the temperature. Refetching a location always stores Celsius again. The cleanup aborts the request. `AbortController` cancels the previous request where possible, so its result is not applied. A second search still wins because a completed Paris response is ignored once London is the current request. Unmount cancels too. An abort is not an error and is not logged. This search uses Open-Meteo: geocode the name, then load the weather. An unknown city is an empty geocoding result. A refetch skips geocoding because the coordinates are already stored.
- **Concepts explained:** Abort cancels the in-flight request. A response that already finished can still arrive, so the effect must not apply it after cleanup. `AbortError` stays out of the UI and the console.
- **TODO:** Still open: `useLocalStorage` with the reducer, per-item refetch, Error Boundary, tests.

## 2026-12-12 — Search effect in a custom hook

- **Did:** Left the search effect in `useWeatherSearch`. No new feature code.
- **Options considered:** Put the effect in `App`, or keep it in `useWeatherSearch`. Criteria: whether `App` should own both layout and the request, and whether the search workflow is easier to reuse and test on its own. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** Keep the effect inside `useWeatherSearch`. The effect is directly related to the weather-search functionality. The custom hook encapsulates the search state, API requests, loading and error handling, and request cancellation in one place. This keeps `App` focused on UI composition, makes the code easier to maintain, and allows the weather-search logic to be reused independently of the component that renders it.
- **Concepts explained:** A custom hook is a function that uses other hooks so the same stateful workflow can live outside one component. `useLocalStorage` is still the hook the task requires by name.
- **TODO:** `useLocalStorage` with the reducer, per-item refetch, Error Boundary, tests.

## 2026-12-12 — Note

`CHANGELOG.md` was edited directly by the student (not through the AI-maintained record): the 2026-12-11 Celsius entry's Did and justification were rewritten, and the 2026-12-12 custom-hook entry was added there.

## 2026-12-12 — Search fetch review

- **Did:** Reviewed `fetchWeather`, `useWeatherSearch`, and `WeatherCard`. Geocoding plus a Celsius forecast, abort cleanup, a readable error, and imperial conversion only in `formatTemperature` match the logged decisions. Typecheck, Oxlint, and the heading test passed.
- **Options considered:** None new.
- **Decision & justification:** Same as the logged Celsius, abort, Open-Meteo, and `useWeatherSearch` choices.
- **Concepts explained:** Feature 6 says the effect drives `loading → success/error`. Loading is currently set in `search()`, before the effect runs. The effect should set `loading` itself, then `success` or `error`.
- **TODO:** Move the loading transition into the effect. Then the saved-list reducer (add and remove only). Still open: duplicate saves, `useLocalStorage`, per-item refetch, Error Boundary, tests.

## 2026-12-13 — Duplicate saves and loading in the effect

- **Did:** `useWeatherSearch` now sets `loading` inside the effect, before `fetchWeather`. `search()` only stores the next query. Duplicate policy chosen; the reducer is not written yet.
- **Options considered:** On a second save of the same place, add another row with a new id, or do nothing when that latitude and longitude are already stored. Criteria: what the user sees, what Remove would delete, and how a pure reducer can decide without fetching.
- **Decision & justification:** Do nothing if that latitude and longitude are already in the list. Duplicate rows would look identical, making it unclear which one Remove would delete. The reducer can prevent duplicates by comparing the stored latitude and longitude, without making another API request.
- **Concepts explained:** The effect owns `loading → success/error`. The reducer stays pure if the new id arrives in the add action instead of being generated inside the reducer.
- **TODO:** Saved list: add and remove only. Still open: `useLocalStorage`, per-item refetch, Error Boundary, tests.

## 2026-12-13 — Saved list add and remove

- **Did:** Reviewed `savedLocationsReducer`, Save on the successful card, and `SavedLocations`. Add returns the same array when latitude and longitude already exist. Remove filters by `id`. The id is created in the click handler. Each row formats temperature with that row's units. Typecheck, Oxlint, and the heading test passed.
- **Options considered:** None new. This slice follows the logged duplicate rule.
- **Decision & justification:** Same as the duplicate-save entry. The disabled Save button and "Already saved." repeat that rule on screen. The reducer is what actually rejects the second add.
- **Concepts explained:** `useReducer` in `App` holds the list. The search hook is unchanged. Refetch and `localStorage` are still separate slices.
- **TODO:** Decide where the per-item refetch effect lives, then implement refetch. After that: `useLocalStorage`, Error Boundary, tests.

## 2026-12-13 — Where the refetch effect lives

- **Did:** Chose a per-row effect for refetch. No refetch code yet.
- **Options considered:** Each row owns an effect that runs when that row's status is `loading`, or one effect beside the list watches every loading row. Criteria: who aborts when Remove happens mid-request, what Strict Mode's second run does, how an in-flight row ignores another click, and how the reducer can be tested without rendering the effect. Reading: `docs/hooks.md` → Basic Hooks (`useEffect`).
- **Decision & justification:** Each row is its own component; its effect runs when that row's status becomes loading, and cleanup aborts only that request. Remove unmounts the row, which aborts its request. Strict Mode's extra cleanup aborts request #1 and reruns request #2; an abort dispatches nothing, so the row stays loading until #2 finishes. A second click while loading returns the same state, and the reducer ignores results for ids that no longer exist, so both are plain reducer tests with no effect rendered. Abort follows the component lifecycle for free, whereas the list-level effect would have to track and abort every in-flight request itself.
- **Concepts explained:** The click only dispatches. The effect performs the forecast. An abort must not dispatch an error or move the row off `loading`.
- **TODO:** Per-row refetch. Then `useLocalStorage`, Error Boundary, tests.

## 2026-12-13 — Per-row refetch review

- **Did:** Reviewed the refetch actions, `fetchForecast` (coordinates only, Celsius), `SavedLocationRow`, and `useSavedLocationRefetch`. A second refetch while `loading` returns the same state. Success and error update a row only when that id exists and is `loading`. Remove unmounts the row. Typecheck, Oxlint, and the heading test passed.
- **Options considered:** None new. This slice follows the logged per-row effect decision.
- **Decision & justification:** Same as the per-row entry. The effect dispatches nothing when the signal is aborted.
- **Concepts explained:** `readRowForecast` currently reports an abort as `{ ok: false, message: '' }`. The hook drops that result because `signal.aborted` is checked before `dispatch`. A distinct aborted outcome would make "dispatch nothing" true in the helper too, not only in the hook.
- **TODO:** Decide how `useLocalStorage` feeds the reducer, including what happens to a `loading` row on reload. Then Error Boundary and tests.

## 2026-12-13 — Refetch dependencies and the two guards

- **Did:** No new behavior. Logged the refetch details that were not in the earlier entries.
- **Options considered:** None new. This follows the logged per-row effect.
- **Decision & justification:** The effect depends on `status`, `id`, `latitude`, and `longitude`. Weather stays out of that list, because a successful update would change `weather` and start another request. The signal check and the reducer's loading check do different jobs. The signal check stops a cancelled request from being applied while a newer request is still loading. The reducer only applies `refetchSuccess` and `refetchError` when the row is still `loading`, so a late result cannot overwrite a row that has already settled. If the cancelled request were allowed to dispatch during the newer loading, that guard would keep the stale result and drop the fresh one. `readRowForecast` is not part of the API module: it catches failures so the request does not reject, and an abort becomes a result the hook ignores. `fetchForecast` itself still throws.
- **Concepts explained:** After success, cleanup still calls `abort()` because `status` changed. The next run returns immediately, and that abort dispatches nothing. The previous temperature stays on screen while loading or error. The stored reading stays Celsius, and the row formats it with that row's units.
- **TODO:** Decide how `useLocalStorage` feeds the reducer, including what happens to a `loading` row on reload. Then Error Boundary and tests.

## 2026-12-13 — Note

`CHANGELOG.md` was edited directly by the student (not through the AI-maintained record): the entry "Refetch dependencies and the two guards" was added there.

## 2026-12-13 — useLocalStorage and loading on reload

- **Did:** Chose how persistence connects to the reducer, and how a `loading` row is stored. Abort is now its own forecast result (`kind: 'aborted'`), and the refetch hook returns without dispatching it. The storage hook is not written yet.
- **Options considered:** A `[value, setValue]` hook with the reducer initialized from `value`, or a hook that takes the current list, returns the stored list for the first render, and writes later changes from an effect inside the hook. Normalize `loading` on write, on read, or both. Criteria: `localStorage` calls live in the hook, bad JSON becomes `[]` instead of crashing, and a reload during Refetch shows the cached temperature. Reading: `docs/hooks.md` → Custom Hooks.
- **Decision & justification:** The hook takes the current list and returns the stored list for the reducer's initial state. An effect inside the hook persists subsequent list changes. The reducer remains the single source of truth. The App never calls `getItem` or `setItem`. Normalize on both write and read: persist `idle` instead of `loading`, and keep the cached weather. On read, a leftover `loading` value becomes `idle`, so a reload during Refetch shows the cached temperature. Malformed JSON and the wrong shape are both handled in the hook: `getItem`, `setItem`, and `JSON.parse` sit in try/catch, a type guard checks the parsed value, and either failure removes the key and falls back to `[]`.
- **Concepts explained:** `useReducer` uses its initial state only on the first render. The stored list has to be that initial state, or the first write would persist `[]` and wipe storage.
- **TODO:** Implement `useLocalStorage`. Then Error Boundary and tests.

## 2026-12-14 — Saved locations persist

- **Did:** Reviewed `useLocalStorage`, `useSavedLocations`, the type guard, and `normalizeSavedLocations`. `App` calls `useSavedLocations` and never touches `localStorage`. The reducer is initialized from the stored list. A later change is written from the effect. `loading` becomes `idle` on read and on write, and `weather` stays. Bad JSON and the wrong shape remove the key and fall back to `[]`. Typecheck, Oxlint, and the heading test passed.
- **Options considered:** None new. This slice follows the logged storage decision.
- **Decision & justification:** Same as the `useLocalStorage` entry. The ref is updated in `useLayoutEffect` before the storage effect reads it, so the first run records the real list and does not write `[]`.
- **Concepts explained:** The first effect run skips the write. A stored `loading` row is `idle` in memory immediately. The key itself still says `loading` until the next list change; the next reload normalizes it again.
- **TODO:** Decide where the Error Boundary sits and how the user retries. Then tests.

## 2026-12-14 — Leftover loading in storage

- **Did:** No code change. The student explained why the first storage write stays skipped.
- **Options considered:** Write the normalized list on the first effect run, or keep skipping that write.
- **Decision & justification:** The screen is what the check is for, and that part is already right. A reload reads the stored `loading` row and shows it as `idle`, with the cached temperature and Refetch enabled. The key can keep saying `loading` because the first write is skipped. That skip is what stops a bad value, after the key is removed, from being written back as `[]`. The leftover `loading` is never shown: the next reload normalizes it again, and the next save or remove stores `idle`.
- **Concepts explained:** Read normalization is what the user sees. The skipped first write is what keeps a removed bad key from coming back as an empty list.
- **TODO:** Error Boundary, then tests.

## 2026-12-14 — Error Boundary placement and recovery

- **Did:** Chose where the boundary sits and how the user retries. No boundary code yet.
- **Options considered:** Wrap the whole dashboard, or wrap the weather card and saved list and leave the search bar outside. Fallback with Try again, or a message and a full reload. Criteria: what disappears when the test button throws, whether Try again shows the same screen, and where the button lives so it is inside the boundary. Reading: `docs/README.md` → Error Boundary.
- **Decision & justification:** Around the weather card and the saved list. The test button lives inside that boundary, so triggering the error replaces those two sections with the fallback, while the search bar stays visible and interactive. A short message and a Try again button. The button is rendered by the boundary itself, so it remains available in the fallback. Clicking it clears the boundary's error state and renders the children again. The throw flag lives in those children, so the remount starts with it cleared. The search result and the saved list are held in App above the boundary, so Try again shows the same screen, including a search submitted while the fallback was up, and the user recovers without reloading.
- **Concepts explained:** The boundary is a class component. A throw inside `onClick` never reaches it. The flag has to live in a child that unmounts with the fallback, or Try again would throw again immediately.
- **TODO:** Implement the Error Boundary and the render-time test throw. Then tests.

## 2026-12-14 — Error Boundary review

- **Did:** Reviewed `ErrorBoundary` and `ErrorBoundaryTest`. The class stores the error, logs it in `componentDidCatch`, and Try again clears that state. The test flag lives in the child and the throw happens during render. `SearchBar` stays outside the boundary. The card, the list, and the test button are inside. `WeatherError` is an `Error` subclass, not a component. Typecheck, Oxlint, and the heading test passed.
- **Options considered:** None new. This slice follows the logged placement and recovery decision.
- **Decision & justification:** Same as the Error Boundary entry. Try again remounts the child, so the flag starts `false` again. Search state and the saved list stay in `App`.
- **Concepts explained:** A throw in `onClick` would not reach the boundary. Logging belongs here and not on a failed fetch.
- **TODO:** Decide the test strategy: what a test is allowed to see, and how the network is mocked. Then write the tests.

## 2026-12-14 — Test strategy

- **Did:** Chose what tests assert and how the network is faked. No new test file yet.
- **Options considered:** Assert user-visible behavior, or assert implementation details. Mock `fetch` with Vitest, or intercept with MSW. Criteria: a rename or a CSS change stays green when the screen still works; a wrong URL or a real request fails the test. Reading: `docs/README.md` → Vitest and React Testing Library.
- **Decision & justification:** User-visible behavior. Tests focus on what users can see and interact with, not implementation details. Render the UI, drive it with `userEvent`, and assert roles and text. The reducer is called as a plain function: pass a list and an action, assert the next list. The custom hook is covered through that same behavior, including a saved list that survives reload. Renaming a helper or changing CSS does not break a test when the functionality stays the same. MSW intercepts requests at the network layer, so a test can return realistic geocoding and forecast JSON for the real Open-Meteo URLs. A wrong URL does not silently receive that success body. The server treats an unhandled request as a failure, so a wrong URL or a real request fails the test.
- **Concepts explained:** The reducer tests do not render and do not need MSW. Component tests come after, and that is when MSW is installed.
- **TODO:** Reducer tests. Then component and hook tests with MSW, then coverage.

## 2026-12-14 — Reducer tests

- **Did:** Reviewed `saved-locations.test.ts`. Thirteen cases call `savedLocationsReducer` and assert the next list: add, duplicate coordinates, remove, missing id, refetch, refetch while loading, and success or error only while `loading`. Rejected updates use `toBe` for the same array. `pnpm test` passed (14 tests, including the existing heading test).
- **Options considered:** None new. This slice follows the logged behavior-test decision.
- **Decision & justification:** Same as the test-strategy entry. These tests do not render and do not touch the network.
- **Concepts explained:** `toBe` checks that a rejected action returned the list it was given. `toEqual` checks the next list when the reducer builds a new one.
- **TODO:** Search UI tests with MSW. Then save, reload, refetch, and the Error Boundary. Then coverage.

## 2026-12-14 — Search UI tests

- **Did:** Reviewed `src/test/server.ts` and `App.search.test.tsx`. MSW handles only the two Open-Meteo hosts, with `onUnhandledRequest: 'error'`. An unknown city gets a `200` with no `results`. Tests cover metric Celsius, imperial Fahrenheit on screen, and "City not found." with no temperature. `localStorage` is cleared before each test. `pnpm test` passed (17 tests).
- **Options considered:** None new. This slice follows the logged MSW and behavior-test decision.
- **Decision & justification:** Same as the test-strategy entry. The assertions are the geocoded name, the temperature text, and the error text.
- **Concepts explained:** `findByText` waits for the request. The input's value is not the card text. Clearing storage in `beforeEach` keeps one test's saved list from leaking into the next.
- **TODO:** Save, duplicate save, and reload. Then refetch and the Error Boundary. Then coverage.

## 2026-12-14 — Save and reload tests

- **Did:** Reviewed the saved-location cases in `App.search.test.tsx`. Save shows Yerevan and `2.5°C` on the card and in the list. A second Save shows "Already saved." and one `listitem`. Unmount and render again shows the row before a new search, and "No search yet." `pnpm test` passed (20 tests).
- **Options considered:** None new. This slice follows the logged behavior-test decision. The custom hook is covered by the list surviving a new render.
- **Decision & justification:** Same as the test-strategy entry. The assertions are the visible name, temperature, "Already saved.", and the list after a fresh render.
- **Concepts explained:** `searchFor` takes the `user` from the test so a later click can Save. `beforeEach` still clears storage, and the reload test does not clear it between the two renders.
- **TODO:** Refetch and the Error Boundary on screen. Then coverage.

## 2026-12-14 — Refetch, remove, and boundary tests

- **Did:** Reviewed the refetch, remove, and boundary cases. Refetch shows "Loading…" with the button disabled, then `10.0°C` with the button enabled. Remove shows "No saved locations yet." The test button shows "Something went wrong.", the City field stays, a search during the fallback is visible after Try again, and `console.error` was called. A failed city search asserts that `console.error` was not called. `pnpm test` passed (23 tests). `pnpm coverage` passed: statements 89.32%, branches 77.58%, functions 97.26%, lines 89.27%.
- **Options considered:** None new. This slice follows the logged behavior-test and MSW decision.
- **Decision & justification:** Same as the test-strategy entry. The delayed forecast handler is only for the refetch test, and `resetHandlers()` restores the `2.5` response.
- **Concepts explained:** An instant forecast response can finish before the test sees "Loading…". The boundary test logs one error; a failed search must not.
- **TODO:** `pnpm build`, deploy, and the pull request into `functional-components` with the live link.
