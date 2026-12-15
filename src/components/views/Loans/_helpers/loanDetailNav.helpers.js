import { getLoansListHref } from '@src/utils/tableFilterUrlParams';
import {
  BORROWER_DETAIL_NAV_FROM_MANAGER,
  buildBorrowerDetailManagerNavState,
} from '@src/components/views/BorrowerDetails/_helpers/borrowerDetailNav.helpers';

export { buildBorrowerDetailManagerNavState as buildLoanDetailManagerNavState };

export function navigateToLoanDetail(navigate, loanId, { manager } = {}) {
  const state = buildBorrowerDetailManagerNavState(manager);
  if (state) {
    navigate(`/loans/${loanId}`, { state });
    return;
  }
  navigate(`/loans/${loanId}`);
}

/**
 * @param {object | null | undefined} locationState
 */
export function resolveLoanDetailNavContext(locationState) {
  const loansListHref = getLoansListHref();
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
      loansListHref,
    };
  }

  return {
    variant: 'loans',
    backHref: loansListHref,
    backLabel: 'Loans',
    mobileBackLabel: 'Loans',
    loansListHref,
  };
}