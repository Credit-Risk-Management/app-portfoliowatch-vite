import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import SignalTable from '@src/components/global/SignalTable';
import { $loan } from '@src/consts/consts';
import {
  COVENANT_YEAREND_PATH_FOOTNOTE,
  hasFourConsecutiveQuartersWithEbitdaThroughLastYearend,
  resolveLoanDetailDebtServiceActual,
  resolveLoanDetailCurrentRatioActual,
} from '@src/components/views/BorrowerDetails/_components/TabContent/BorrowerDebtServiceTab/_helpers/debtService.helpers';
import { formatCurrency } from '@src/utils/formatCurrency';
import { formatLoanDetailDash } from '../../_helpers/loanDetail.helpers';
import { formatRatio, getCovenantStatus } from '../../_helpers/loans.helpers';
import '../LoanDetailOverview.scss';

const displayMetric = (formatted) => formatLoanDetailDash(
  formatted === '-' || formatted === 'N/A' ? null : formatted,
);

const covenantStatusPillClass = (status) => {
  if (status === 'Meeting') return 'borrower-status-pill borrower-status-pill--success';
  if (status === 'Warning') return 'borrower-status-pill borrower-status-pill--warning';
  if (status === 'Below') return 'borrower-status-pill borrower-status-pill--danger';
  return 'borrower-status-pill borrower-status-pill--muted';
};

const cushionFillClass = (variant) => {
  if (variant === 'success') return 'loan-covenant-cushion__fill--success';
  if (variant === 'warning') return 'loan-covenant-cushion__fill--warning';
  if (variant === 'danger') return 'loan-covenant-cushion__fill--danger';
  return 'loan-covenant-cushion__fill--muted';
};

const buildCovenantRowCells = (name, actual, required, actualDisplay, requiredDisplay) => {
  const status = getCovenantStatus(actual, required);
  const cushionPct = status.percentage != null
    ? Math.min(100, Math.max(0, status.percentage))
    : 0;

  return {
    covenant: name,
    actual: actualDisplay,
    required: requiredDisplay,
    cushion: (
      <div className="loan-covenant-cushion">
        <div
          className={`loan-covenant-cushion__fill ${cushionFillClass(status.variant)}`}
          style={{ width: `${cushionPct}%` }}
        />
      </div>
    ),
    status: (
      <span className={covenantStatusPillClass(status.status)}>
        {status.status}
      </span>
    ),
  };
};

const COVENANT_TABLE_HEADERS = [
  { key: 'covenant', value: 'Covenant' },
  { key: 'actual', value: 'Actual' },
  { key: 'required', value: 'Required' },
  { key: 'cushion', value: 'Cushion' },
  { key: 'status', value: 'Status' },
];

const LoanCovenantsTab = () => {
  const loan = $loan.value?.loan;
  const borrowerFinancials = loan?.borrower?.financials ?? [];
  const hasFourQuarterEbitdaChain = loan?.hasFourQuarterDscrChain
    ?? hasFourConsecutiveQuartersWithEbitdaThroughLastYearend(borrowerFinancials);
  const covenantDebtServiceActual = loan?.covenantDebtServiceActual
    ?? resolveLoanDetailDebtServiceActual(loan?.debtService, borrowerFinancials);
  const covenantCurrentRatioActual = loan?.covenantCurrentRatioActual
    ?? resolveLoanDetailCurrentRatioActual(borrowerFinancials);

  const rows = [
    buildCovenantRowCells(
      'Debt service coverage',
      covenantDebtServiceActual,
      loan?.debtServiceCovenant,
      displayMetric(formatRatio(covenantDebtServiceActual)),
      displayMetric(formatRatio(loan?.debtServiceCovenant)),
    ),
    buildCovenantRowCells(
      'Current ratio',
      covenantCurrentRatioActual,
      loan?.currentRatioCovenant,
      displayMetric(formatRatio(covenantCurrentRatioActual)),
      displayMetric(formatRatio(loan?.currentRatioCovenant)),
    ),
    buildCovenantRowCells(
      'Liquidity total',
      loan?.liquidity,
      loan?.liquidityCovenant,
      displayMetric(formatCurrency(loan?.liquidity)),
      displayMetric(formatCurrency(loan?.liquidityCovenant)),
    ),
    buildCovenantRowCells(
      'Liquidity ratio',
      loan?.liquidityRatio,
      loan?.liquidityRatioCovenant,
      displayMetric(formatRatio(loan?.liquidityRatio)),
      displayMetric(formatRatio(loan?.liquidityRatioCovenant)),
    ),
  ];

  return (
    <DetailSectionCard title="Covenants" contentClassName="p-0">
      {!hasFourQuarterEbitdaChain && (
        <p className="loan-covenants-tab__notice small text-muted mb-0">
          {covenantDebtServiceActual == null
            ? 'No stored DSCR on the last yearend financial; add annual filing or complete four consecutive quarters.'
            : COVENANT_YEAREND_PATH_FOOTNOTE}
        </p>
      )}
      <SignalTable
        embedded
        hasPagination={false}
        paginationTone="light"
        headers={COVENANT_TABLE_HEADERS}
        rows={rows}
        rowCursor="default"
      />
    </DetailSectionCard>
  );
};

export default LoanCovenantsTab;