import {
  hasFourConsecutiveQuartersWithEbitdaThroughLastYearend,
  resolveLoanDetailDebtServiceActual,
  resolveLoanDetailCurrentRatioActual,
} from '@src/components/views/BorrowerDetails/_components/TabContent/BorrowerDebtServiceTab/_helpers/debtService.helpers';
import { formatCurrency } from '@src/utils/formatCurrency';
import { formatLoanDetailDash } from './loanDetail.helpers';
import { formatRatio, getCovenantStatus } from './loans.helpers';

const displayMetric = (formatted) => formatLoanDetailDash(
  formatted === '-' || formatted === 'N/A' ? null : formatted,
);

export const covenantStatusPillClass = (status) => {
  if (status === 'Meeting') return 'borrower-status-pill borrower-status-pill--success';
  if (status === 'Warning') return 'borrower-status-pill borrower-status-pill--warning';
  if (status === 'Below') return 'borrower-status-pill borrower-status-pill--danger';
  return 'borrower-status-pill borrower-status-pill--muted';
};

/** Mobile comp copy (desktop table keeps full status names). */
export const formatCovenantMobileStatusLabel = (statusResult, requiredDisplay) => {
  const hasRequired = requiredDisplay && requiredDisplay !== '—';
  if (!hasRequired) return 'No covenant';
  if (statusResult.status === 'Meeting') return 'Met';
  if (statusResult.status === 'N/A') return 'No covenant';
  return statusResult.status;
};

export const mobileCovenantStatusPillClass = (statusResult, requiredDisplay) => {
  const label = formatCovenantMobileStatusLabel(statusResult, requiredDisplay);
  if (label === 'No covenant') {
    return 'borrower-status-pill borrower-status-pill--muted loan-covenants-mobile__status-pill';
  }
  if (label === 'Met') {
    return 'borrower-status-pill borrower-status-pill--success loan-covenants-mobile__status-pill';
  }
  if (label === 'Warning') {
    return 'borrower-status-pill borrower-status-pill--warning loan-covenants-mobile__status-pill';
  }
  if (label === 'Below') {
    return 'borrower-status-pill borrower-status-pill--danger loan-covenants-mobile__status-pill';
  }
  return 'borrower-status-pill borrower-status-pill--muted loan-covenants-mobile__status-pill';
};

export const buildLoanCovenantMetricRows = (loan) => {
  if (!loan) {
    return {
      hasFourQuarterEbitdaChain: true,
      covenantDebtServiceActual: null,
      rows: [],
    };
  }

  const borrowerFinancials = loan.borrower?.financials ?? [];
  const hasFourQuarterEbitdaChain = loan.hasFourQuarterDscrChain
    ?? hasFourConsecutiveQuartersWithEbitdaThroughLastYearend(borrowerFinancials);
  const covenantDebtServiceActual = loan.covenantDebtServiceActual
    ?? resolveLoanDetailDebtServiceActual(loan.debtService, borrowerFinancials);
  const covenantCurrentRatioActual = loan.covenantCurrentRatioActual
    ?? resolveLoanDetailCurrentRatioActual(borrowerFinancials);

  const definitions = [
    {
      key: 'dscr',
      name: 'Debt service coverage',
      actual: covenantDebtServiceActual,
      required: loan.debtServiceCovenant,
      actualDisplay: displayMetric(formatRatio(covenantDebtServiceActual)),
      requiredDisplay: displayMetric(formatRatio(loan.debtServiceCovenant)),
    },
    {
      key: 'currentRatio',
      name: 'Current ratio',
      actual: covenantCurrentRatioActual,
      required: loan.currentRatioCovenant,
      actualDisplay: displayMetric(formatRatio(covenantCurrentRatioActual)),
      requiredDisplay: displayMetric(formatRatio(loan.currentRatioCovenant)),
    },
    {
      key: 'liquidity',
      name: 'Liquidity total',
      actual: loan.liquidity,
      required: loan.liquidityCovenant,
      actualDisplay: displayMetric(formatCurrency(loan.liquidity)),
      requiredDisplay: displayMetric(formatCurrency(loan.liquidityCovenant)),
    },
    {
      key: 'liquidityRatio',
      name: 'Liquidity ratio',
      actual: loan.liquidityRatio,
      required: loan.liquidityRatioCovenant,
      actualDisplay: displayMetric(formatRatio(loan.liquidityRatio)),
      requiredDisplay: displayMetric(formatRatio(loan.liquidityRatioCovenant)),
    },
  ];

  const rows = definitions.map((row) => ({
    ...row,
    status: getCovenantStatus(row.actual, row.required),
  }));

  return {
    hasFourQuarterEbitdaChain,
    covenantDebtServiceActual,
    rows,
  };
};

export const cushionFillClass = (variant) => {
  if (variant === 'success') return 'loan-covenant-cushion__fill--success';
  if (variant === 'warning') return 'loan-covenant-cushion__fill--warning';
  if (variant === 'danger') return 'loan-covenant-cushion__fill--danger';
  return 'loan-covenant-cushion__fill--muted';
};