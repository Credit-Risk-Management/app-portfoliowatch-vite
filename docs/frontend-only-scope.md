# Frontend-only scope (Portfolio Watch UI)

This document is for **design + Vite/React work** in `app-portfoliowatch-vite`. It matches the Cursor rule `.cursor/rules/frontend-designer-scope.mdc`.

## You work here

| Area | Path |
|------|------|
| App UI | `src/components/`, `src/scss/`, `src/utils/` (presentation/helpers) |
| API **clients** (no server) | `src/api/` — call existing endpoints only |
| Static assets | `public/` |

## You do not work here (unless the team explicitly assigns API work)

| Area | Typical path |
|------|----------------|
| Express API | `api-portfoliowatch-express` (separate repo) |
| Prisma / DB | migrations, `schema.prisma`, seeds |
| Infra | Cloud Run, Secret Manager (beyond documented `VITE_*` env vars) |

## PR self-check

- [ ] Changes are only in `app-portfoliowatch-vite` (or docs/rules in this repo).
- [ ] No new API routes or request fields that the server does not already support.
- [ ] New form fields are either wired to existing API properties or clearly non-persistent (placeholder).
- [ ] Reports/filters use existing loan/borrower query parameters and `/reports` create payload shape.
- [ ] No commits to the API repository in the same “UI polish” PR.

## When something is broken

1. Confirm `VITE_API_BASE_URL` for the environment you’re testing.
2. Inspect network tab: status code and response body shape vs `src/api/*.js`.
3. Only after that, ask backend owners to change the API — do not change it yourself as part of UI tasks.

## Deploy

Frontend: push to `qa` / `main` per team workflow (Firebase Deploy on this repo).

Backend deploys and data changes are out of scope for frontend/design PRs.