# Portfolio Watch — design system audit

**Canonical lender UI** (lists, detail tabs, settings tables): white `portfolio-surface-card`, neutral table type (`$portfolio-table-*` in `_theme.scss`), **`SignalTable`** + **`PortfolioTableShell`** (lists) or **`DetailSectionCard`** with `contentClassName="p-0"` + **`SignalTable embedded`** (grids inside cards).

When we say **audit**, verify all of the below — not only global SCSS.

## Checklist (every audit)

| Area | Pass |
|------|------|
| **Tables** | `SignalTable` only; no raw `<table>` / bootstrap `<Table>` in lender workspace except public-upload flows. |
| **List pages** | `PortfolioTableShell` + `embedded` + tabs/toolbar pattern (Borrowers, Loans, Managers, Reports). |
| **Card grids** | `DetailSectionCard` + `contentClassName="p-0"` + flush `SignalTable`; supporting copy in padded sub-blocks, not wrapping the header row. |
| **Header row** | Grey band via theme; labels via `signal-table__header-label` (sort only when `sortKey` set). |
| **Body type** | `$portfolio-table-body-text`; no `text-info-*` in cells; table SCSS neutralizes stray info utilities. |
| **WATCH scores** | `WatchScoreTableCell` / `getLoansTableWatchScoreClassName` — never `text-${color}-200`. |
| **Status chips** | `borrower-status-pill--*` / matching `account-user-pill--*` from `scss/_status-pills.scss` (brand `$success`, `$danger`, `$warning`, `$info`, `$primary`, muted grey) — no one-off hex pills. |
| **Card titles** | `detail-section-card-header__title` or `borrower-tab-panel-header__title` (16px / 500 / `$dark`). |
| **Fields & buttons** | `ui-surfaces.mdc` (`pw-field-*`, `pw-btn--*`). |
| **Turquoise** | No `text-info-*` / `bg-info-*` for type in `.app-content` (modals/dark shells = legacy until redesigned). |
| **Responsive** | Shell: drawer nav `<992px`; detail headers/actions stack `<768px`; KPI grids 1→2→3/4→5 cols; wide tables scroll horizontally inside `portfolio-table-shell` (not card layout yet). Spot-check **375px** and **768px**. |

## Status (last full pass)

| Zone | Status | Notes |
|------|--------|--------|
| Borrowers / Loans / Managers / Reports lists | Aligned | Shell + SignalTable |
| Notifications page + bell drawer | Aligned | Shared panel body |
| Loan detail — Guarantors, Covenants | Aligned | Flush embedded tables |
| Loan detail — Collateral | Aligned | Flush table + summary/footer bands |
| Account — users / invitations | Partial | Flush `p-0`; still bootstrap `<Table>` + `<th>` — migrate to `SignalTable` |
| Borrower detail tabs | Aligned | `borrower-detail-tab-card` + flush shell |
| Guarantor loans / financials | Aligned | WATCH cell component |
| Onboarding (super-admin) | Legacy | Turquoise badges/copy; tables use SignalTable but not full shell |
| UniversalModal + document viewers | Legacy | Dark `bg-info-*` shells; neutralized table rows where touched |
| Public financial upload | Legacy | Separate public layout; `primary-table` tokens only |
| Manager detail cards | Aligned | Light `DetailSectionCard` grid; status pills use shared tones |

Update this table when a zone is brought to **Aligned**.