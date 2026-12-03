# Product

What the frontend lets people do. Route guards are declared in [`src/App.jsx`](../src/App.jsx). The same list is in [docs/routing.md](../docs/routing.md); update both when a path changes.

`/` redirects to `/dashboard`. `/home` renders [`Home.jsx`](../src/components/views/Home/Home.jsx), a scaffold welcome page.

## Signed-in app

These routes sit behind `PrivateRoutes` (Firebase session).

| Area | Path | View |
|------|------|------|
| Dashboard | `/dashboard` | `src/components/views/Dashboard` — portfolio value, borrower count, recent loans and comments, watch-score legend |
| Borrowers | `/borrowers`, `/borrowers/:borrowerId` | `Borrowers`, `BorrowerDetails` |
| Loans | `/loans`, `/loans/:loanId` | `Loans`, `LoanDetail` |
| Guarantor | `/guarantors/:guarantorId` | `GuarantorDetails` |
| Relationship managers | `/relationship-managers`, `/relationship-managers/:managerId` | `Managers` |
| Reports | `/reports` | `Reports` |
| Notifications | `/notifications` | `Notifications` |
| Profile | `/profile` | `Profile` |
| Settings | `/settings` | Organization info and invitations |
| Organization settings | `/organization-settings` | `OrganizationSettings` |
| Users settings | `/users-settings` | `UsersSettings` |

### Borrower detail

[`BorrowerDetailsContainer.jsx`](../src/components/views/BorrowerDetails/BorrowerDetailsContainer.jsx) tabs, in order: Detail, Loans, Triggers, Financials, Debt Service, Guarantors, Documents, Industry, Notes.

### Loan detail

[`LoanDetail.jsx`](../src/components/views/Loans/LoanDetail.jsx) shows the loan, watch score, covenants and debt-service figures, collateral, guarantors, credit memos, comments, and an industry-report action.

### Onboarding

`SuperAdminRoute` (nested in the private routes) allows `/onboarding` and `/onboarding/:runId` when `user.isSuperAdmin` is set. The list is per tenant (`orgDb`). Operator notes live in the API repo: `api-portfoliowatch-express/docs/borrower-onboarding-gui.md`.

## Public pages

`PublicRoutes` — no session:

| Path | View folder |
|------|-------------|
| `/login` | `src/components/views/Auth` |
| `/accept-invitation` | `src/components/views/Auth` |
| `/upload-financials/:token` | `src/components/views/PublicFinacialUpload` (folder spelling is missing the second `n`) |
| `/upload-guarantor-financials/:token` | `src/components/views/PublicGuarantorFinancialUpload` |
| `/impact-questionnaire/:token` | `src/components/views/PublicImpactQuestionnaire` |

Unknown paths render `NotFound`.
