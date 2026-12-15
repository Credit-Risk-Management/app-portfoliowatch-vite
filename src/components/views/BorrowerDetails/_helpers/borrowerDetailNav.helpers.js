import { getBorrowersListHref } from '@src/utils/tableFilterUrlParams';

export const BORROWER_DETAIL_NAV_FROM_MANAGER = 'manager';
export const BORROWER_DETAIL_NAV_FROM_LOAN = 'loan';

/**
 * @typedef {object} BorrowerDetailNavContext
 * @property {'borrowers' | 'manager' | 'loan' | 'managerLoan'} variant
 * @property {string} backHref
 * @property {string} backLabel
 * @property {string} mobileBackLabel
 * @property {string} borrowersListHref
 * @property {string} [managerId]
 * @property {string} [managerName]
 * @property {string} [managerHref]
 * @property {string} [loanId]
 * @property {string} [loanLabel]
 * @property {string} [loanHref]
 */

function formatLoanNavLabel(loan) {
  if (!loan) return 'Loan';
  const num = loan.loanNumber || loan.loanId || loan.id;
  return num ? `L-${num}` : 'Loan';
}

/**
 * React Router location.state when opening a borrower from manager detail.
 */
export function buildBorrowerDetailManagerNavState(manager) {
  if (!manager?.id) return undefined;
  const name = manager.name || manager.email || 'Manager';
  return {
    from: BORROWER_DETAIL_NAV_FROM_MANAGER,
    managerId: manager.id,
    managerName: name,
  };
}

export function buildBorrowerDetailNavState({ manager, loan } = {}) {
  if (loan?.id) {
    return {
      from: BORROWER_DETAIL_NAV_FROM_LOAN,
      loanId: loan.id,
      loanLabel: formatLoanNavLabel(loan),
      ...(manager?.id
        ? {
          managerId: manager.id,
          managerName: manager.name || manager.email || 'Manager',
        }
        : {}),
    };
  }

  return buildBorrowerDetailManagerNavState(manager);
}

export function navigateToBorrowerDetail(navigate, borrowerId, { manager, loan } = {}) {
  const state = buildBorrowerDetailNavState({ manager, loan });
  if (state) {
    navigate(`/borrowers/${borrowerId}`, { state });
    return;
  }
  navigate(`/borrowers/${borrowerId}`);
}

/** State to restore manager context when returning to a loan from borrower detail. */
export function loanDetailStateFromBorrowerNav(locationState) {
  if (!locationState?.managerId) return undefined;
  return {
    from: BORROWER_DETAIL_NAV_FROM_MANAGER,
    managerId: locationState.managerId,
    managerName: locationState.managerName || 'Manager',
  };
}

/**
 * @param {object | null | undefined} locationState — `useLocation().state`
 * @returns {BorrowerDetailNavContext}
 */
export function resolveBorrowerDetailNavContext(locationState) {
  const borrowersListHref = getBorrowersListHref();

  const fromLoan = locationState?.from === BORROWER_DETAIL_NAV_FROM_LOAN
    && locationState?.loanId;

  if (fromLoan) {
    const loanHref = `/loans/${locationState.loanId}`;
    const loanLabel = locationState.loanLabel || 'Loan';
    const hasManager = Boolean(locationState.managerId);

    if (hasManager) {
      const managerName = locationState.managerName || 'Manager';
      const managerHref = `/relationship-managers/${locationState.managerId}`;
      return {
        variant: 'managerLoan',
        managerId: locationState.managerId,
        managerName,
        managerHref,
        loanId: locationState.loanId,
        loanLabel,
        loanHref,
        loanBackState: loanDetailStateFromBorrowerNav(locationState),
        backHref: loanHref,
        backLabel: loanLabel,
        mobileBackLabel: loanLabel,
        borrowersListHref,
      };
    }

    return {
      variant: 'loan',
      loanId: locationState.loanId,
      loanLabel,
      loanHref,
      backHref: loanHref,
      backLabel: loanLabel,
      mobileBackLabel: loanLabel,
      borrowersListHref,
    };
  }

  const fromManager = locationState?.from === BORROWER_DETAIL_NAV_FROM_MANAGER
    && locationState?.managerId;

  if (fromManager) {
    const managerName = locationState.managerName || 'Manager';
    const managerHref = `/relationship-managers/${locationState.managerId}`;
    return {
      variant: 'manager',
      managerId: locationState.managerId,
      managerName,
      managerHref,
      backHref: managerHref,
      backLabel: managerName,
      mobileBackLabel: managerName,
      borrowersListHref,
    };
  }

  return {
    variant: 'borrowers',
    backHref: borrowersListHref,
    backLabel: 'Borrowers',
    mobileBackLabel: 'Borrowers',
    borrowersListHref,
  };
}