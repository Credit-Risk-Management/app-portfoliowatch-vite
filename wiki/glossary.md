# Glossary

One section per term. Keep definitions to what this frontend does. Aliases are optional.

## Borrower

A customer in the bank's portfolio. List at `/borrowers`, detail at `/borrowers/:borrowerId`.

**See:** [Product](./product.md)

## Debt service

Borrower tab and loan figures for debt-service coverage, including covenant comparison. The tab is `BorrowerDebtServiceTab`.

## Guarantor

A person or entity on a loan's guarantee. Detail at `/guarantors/:guarantorId`. They can submit a personal financial statement through a public upload link.

## Impact questionnaire

Unauthenticated form at `/impact-questionnaire/:token`.

## Loan

A credit facility, listed at `/loans` and opened at `/loans/:loanId`. Carries a watch score.

## Onboarding run

Super-admin workflow that brings a bank tenant onto Portfolio Watch. List at `/onboarding`. A tenant is chosen by `orgDb`.

## Organization

The bank tenant the signed-in user belongs to. Org profile and invitations are under Settings.

## Personal financial statement

Guarantor financial document type. Also called PFS. Collected on the public guarantor upload and stored as a financial document.

**Aliases:** PFS

## Public upload link

Token URL that accepts financial files without a Firebase session. Borrower: `/upload-financials/:token`. Guarantor: `/upload-guarantor-financials/:token`.

## Relationship manager

Bank user assigned across borrowers. List at `/relationship-managers`.

## Signal

Reactive state object from `@fyclabs/tools-fyc-react`. Feature state is stored in `_helpers/consts.js`.

**See:** [Codebase](./codebase.md)

## Trigger

A borrower alert based on a change in cash, debt-service coverage, EBITDA, profit margin, inventory, accounts receivable, or accounts payable. Shown on the borrower Triggers tab.

## Watch score

Loan score from 1 to 5, or N/A. Labels in `WATCH_SCORE_OPTIONS` (`src/consts/consts.js`): 1 Winning, 2 Anchor, 3 Typical, 4 Concerning, 5 High Risk. Loan detail and the borrower Loans tab can load a breakdown from the API.
