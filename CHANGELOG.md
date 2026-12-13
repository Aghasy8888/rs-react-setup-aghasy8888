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
