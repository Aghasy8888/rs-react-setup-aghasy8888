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
