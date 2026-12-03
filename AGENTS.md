# Agents

Frontend for Portfolio Watch (React + Vite). API repo: `api-portfoliowatch-express`.

## Wiki

Read [wiki/Home.md](./wiki/Home.md) before work that changes routes, screens, domain language, or architecture.

Update the wiki in the same change when a page would otherwise be wrong:

- Routes or who can open them → `wiki/product.md` and `docs/routing.md`
- Folders or the signals / `_helpers` pattern → `wiki/codebase.md` and `docs/architecture.md`
- A term's meaning → `wiki/glossary.md`
- A choice later work must follow → next ADR in `wiki/decisions/`
- A new guide under `docs/` → link it from `wiki/Home.md`

If those pages still hold, do not edit them. Name the pages you checked.

Do not contradict an accepted ADR. If the request conflicts, stop and cite the file.

## Code

`.cursor/rules/portfolio-watch-react.mdc` and `.cursor/rules/bootstrap-scss.mdc` match the codebase page: signals instead of `useState`, API calls only from resolvers, `UniversalInput` and `SignalTable`.
