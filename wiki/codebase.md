# Codebase

Stack: React 18, Vite, Bootstrap 5 + SCSS, JavaScript. State is signals from `@fyclabs/tools-fyc-react`. Node 22 (`package.json` engines).

Deeper how-to: [architecture](../docs/architecture.md), [API layer](../docs/api-layer.md), [styling](../docs/styling.md).

## Layout

| Path | Role |
|------|------|
| `src/components/views/<Feature>/` | One screen or flow |
| `src/components/global/` | Shared UI: `AppWrapper`, route guards, `SignalTable`, `UniversalInput` |
| `src/api/*.api.js` | HTTP modules. `client.js` sends the Firebase token. `publicClient.js` does not |
| `src/signals/` | Signals shared across views |
| `src/consts/consts.js` | Shared constants, including watch-score labels |
| `src/config/config.js` | Env profile, including Firebase config |
| `src/utils/` | Formatting, auth, Firebase, debounced API helper |
| `src/scss/` | Global styles and tokens (`_vars.scss`) |

## Feature shape

A view file holds imports, `useEffect` / `useEffectAsync`, and JSX. Next to it, `_helpers/`:

| File | Holds |
|------|--------|
| `consts.js` | Signals and constants |
| `events.js` | Clicks, submits, navigation |
| `resolvers.js` | The only layer that calls `src/api/*` |
| `helpers.js` | Pure functions |

Flow: user action → `events.js` → `resolvers.js` → `src/api` → signal update → render.

## Rules already in force

- Feature state lives in signals. Do not use `useState`.
- UI flags (loading, modals, validation) stay out of the object sent to the API.
- Read signals in JSX (`$borrowers.value?.list || []`).
- Tables use `SignalTable`.
- Fields use `UniversalInput`.
- Reads that take filters are debounced in the API module. Creates, updates, and deletes are not.

Cursor restates these in `.cursor/rules/portfolio-watch-react.mdc` and `.cursor/rules/bootstrap-scss.mdc`.
