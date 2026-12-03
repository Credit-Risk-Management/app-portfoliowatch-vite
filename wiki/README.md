# Wiki

Curated knowledge for **app-portfoliowatch-vite**. Start at [Home](./Home.md).

This wiki lives in the repo so a change and the page it affects land in the same commit. [ADR 0001](./decisions/0001-wiki-lives-in-the-repo.md) records that choice.

## What goes where

| Kind | Location | Examples |
|------|----------|----------|
| Product map, domain language, decisions | `wiki/` | What a watch score is, which screen owns a workflow |
| How-to and reference | [`docs/`](../docs/README.md) | Run locally, env vars, deploy, API client |

Link to `docs/` for procedures. Do not paste those steps into the wiki.

## Pages

| Page | Update it when |
|------|----------------|
| [Home](./Home.md) | You add a wiki page or a `docs/` guide |
| [Product](./product.md) | Routes, screens, or who can open them change |
| [Codebase](./codebase.md) | Folders, the `_helpers` pattern, or state rules change |
| [Glossary](./glossary.md) | A domain term is added or its meaning changes |
| [Decisions](./decisions/0000-template.md) | Later work must follow a new choice |

## How it stays current

1. **Same change as the code.** If a change makes a page above wrong, edit that page before finishing. If the pages still hold, leave them and say which ones you checked.
2. **Cursor rule.** `.cursor/rules/wiki.mdc` applies every session.
3. **Agent entry.** [AGENTS.md](../AGENTS.md) tells any coding agent the same thing.
4. **Stop hook.** `.cursor/hooks.json` records edits under this app. When the agent stops after changing `src/`, `docs/`, or app config and did not touch `wiki/`, Cursor submits one follow-up asking the agent to update the wiki or confirm the pages still hold. The hook fails open and will not block the session.

Open this repo as the Cursor workspace and the hook loads from this `.cursor/hooks.json`. If you open the parent `Portfolio Watch` folder instead, that workspace needs its own `.cursor/hooks.json` calling these same scripts (already set up in the parent folder on this machine).
