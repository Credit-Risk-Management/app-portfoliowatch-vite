# 0001 Wiki lives in the repo

- Status: accepted
- Date: 2026-12-03

## Context

Portfolio Watch already has how-to guides in `docs/`. A hosted GitHub (or GitLab) wiki is a second git history. Pull requests and coding agents do not update it, so it drifts from `src/`.

## Decision

The curated wiki is `wiki/` inside **app-portfoliowatch-vite**.

- `wiki/` holds the product map, glossary, and decisions.
- `docs/` holds procedures and reference (setup, env, deploy, API client).
- A page is updated in the same change that makes it wrong.
- Accepted decisions in `wiki/decisions/` stay as written. A replacement gets a new number and sets the old status to superseded.

## Consequences

- Do not treat a hosted wiki as the source of truth for this app.
- New durable choices get an ADR from [0000-template.md](./0000-template.md).
- Agents follow [AGENTS.md](../../AGENTS.md) and `.cursor/rules/wiki.mdc`.
