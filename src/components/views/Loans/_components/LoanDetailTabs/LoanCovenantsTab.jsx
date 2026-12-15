import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import SignalTable from '@src/components/global/SignalTable';
import { $loan } from '@src/consts/consts';
import { COVENANT_YEAREND_PATH_FOOTNOTE } from '@src/components/views/BorrowerDetails/_components/TabContent/BorrowerDebtServiceTab/_helpers/debtService.helpers';
import {
  buildLoanCovenantMetricRows,
  covenantStatusPillClass,
  cushionFillClass,
} from '../../_helpers/loanCovenants.helpers';
import '../LoanDetailOverview.scss';
import LoanCovenantsMobile from './LoanCovenantsMobile';

const buildCovenantRowCells = (row) => {
  const { name, actual, required, actualDisplay, requiredDisplay, status } = row;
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
  const { hasFourQuarterEbitdaChain, covenantDebtServiceActual, rows } = buildLoanCovenantMetricRows(loan);
  const tableRows = rows.map(buildCovenantRowCells);

  return (
    <>
      <LoanCovenantsMobile />

      <div className="d-none d-md-block">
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
            rows={tableRows}
            rowCursor="default"
          />
        </DetailSectionCard>
      </div>
    </>
  );
};

export default LoanCovenantsTab;