import { useMemo } from 'react';
import { Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { $borrower } from '@src/consts/consts';
import { $borrowerFinancialsView } from '@src/signals';
import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { formatCurrency } from '@src/utils/formatCurrency';
import { formatDate } from '@src/utils/formatDate';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import BorrowerTabPanelHeader from '../../BorrowerTabPanelHeader';
import { formatLoanHeadingDisplay } from '../../../_helpers/borrowerDetail.helpers';
import { $borrowerFinancialsTableView } from '../../../_helpers/borrowerDetail.consts';
import { fetchFinancialHistory } from '../BorrowerFinancialsTab/_helpers/borrowerFinancialsTab.resolvers';
import {
  getWatchScoreTableCellParts,
  getLoansTableWatchScoreClassName,
} from '@src/components/views/Loans/_helpers/loans.helpers';
import { getCovenantBreachLabels } from './_helpers/loanCard.helpers';
import { $loanWatchScoreBreakdowns } from './_helpers/loanCard.consts';
import { fetchLoanWatchScoreBreakdowns } from './_helpers/loanCoard.resolvers';
import BorrowerLoansMobileList from './BorrowerLoansMobileList';

const toSentenceCaseLabel = (label) => {
  if (!label) return label;
  const lower = String(label).trim().toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const BORROWER_LOANS_TABLE_COLGROUP = (
  <colgroup>
    <col className="borrower-loans-col borrower-loans-col--loan" />
    <col className="borrower-loans-col borrower-loans-col--data" span={6} />
  </colgroup>
);

const LOANS_TABLE_HEADERS = [
  { key: 'loan', value: 'Loan' },
  { key: 'principal', value: 'Principal' },
  { key: 'payment', value: 'Payment' },
  { key: 'nextPayment', value: 'Next payment' },
  { key: 'watchScore', value: 'WATCH score' },
  { key: 'flags', value: 'Flags' },
  { key: 'actions', value: '' },
];

const BorrowerLoansTab = () => {
  const navigate = useNavigate();
  const borrowerState = useFycSignalValue($borrower);
  const watchBreakdownsState = useFycSignalValue($loanWatchScoreBreakdowns);
  const financialsTableView = useFycSignalValue($borrowerFinancialsTableView);
  const borrower = borrowerState?.borrower;
  const loans = borrower?.loans || [];

  useEffectAsync(async () => {
    await fetchFinancialHistory();
    await fetchLoanWatchScoreBreakdowns();
  }, [$borrowerFinancialsView.value?.refreshTrigger]);

  const totalPrincipal = useMemo(
    () => loans.reduce((sum, loan) => sum + (Number(loan?.principalAmount) || 0), 0),
    [loans],
  );

  const tableRows = useMemo(
    () => loans.map((loan) => {
      const breakdown = watchBreakdownsState?.breakdowns?.[loan.id] || null;
      const loanIdentifier = loan?.loanId || loan?.loanNumber || loan?.id || '—';
      const productLabel = formatLoanHeadingDisplay(loan?.loanType) || 'Loan';
      const covenantBreachLabels = getCovenantBreachLabels(breakdown);
      const scoreNumber = loan?.currentWatchScore != null
        ? Math.round(Number(loan.currentWatchScore))
        : null;
      const watchParts = getWatchScoreTableCellParts(scoreNumber);
      const watchLabelSuffix = watchParts
        ? `· ${toSentenceCaseLabel(watchParts.label.replace(/^·\s*/, ''))}`
        : null;

      return {
        id: loan.id,
        loan: (
          <div className="borrower-loans-table__loan-cell">
            <Link
              to={`/loans/${loan.id}`}
              state={borrower?.id ? { fromBorrower: borrower.id } : undefined}
              className="portfolio-table-loan-id-link"
            >
              {loanIdentifier}
            </Link>
            <div className="borrower-loans-table__loan-type">{productLabel}</div>
          </div>
        ),
        principal: (
          <span className="portfolio-table-numeric">
            {formatCurrency(loan?.principalAmount) || '—'}
          </span>
        ),
        payment: (
          <span className="portfolio-table-numeric">
            {formatCurrency(loan?.paymentAmount) || '—'}
          </span>
        ),
        nextPayment: (
          <span className="portfolio-table-numeric">
            {loan?.nextPaymentDueDate ? formatDate(loan.nextPaymentDueDate) : '—'}
          </span>
        ),
        watchScore: watchParts ? (
          <span className={`${getLoansTableWatchScoreClassName(scoreNumber)} text-nowrap`}>
            <span className="loans-table-watch-score__num">{watchParts.score}</span>
            {' '}
            <span className="loans-table-watch-score__label">{watchLabelSuffix}</span>
          </span>
        ) : (
          '—'
        ),
        flags: covenantBreachLabels.length > 0 ? (
          <span className="borrower-loans-table__flags">
            <span className="borrower-status-pill borrower-status-pill--danger">Covenant issue</span>
          </span>
        ) : (
          '—'
        ),
        actions: (
          <div className="borrower-loans-table__actions">
            <Button
              type="button"
              variant="link"
              className="p-0 portfolio-table-view-link"
              onClick={() => navigate(
                `/loans/${loan.id}`,
                borrower?.id ? { state: { fromBorrower: borrower.id } } : {},
              )}
            >
              View loan
            </Button>
          </div>
        ),
      };
    }),
    [loans, watchBreakdownsState?.breakdowns, borrower?.id, navigate],
  );

  if (loans.length === 0) {
    return (
      <div className="borrower-tab-empty text-muted">No loans found for this borrower.</div>
    );
  }

  if (watchBreakdownsState?.isLoading || financialsTableView?.isTableLoading) {
    return (
      <div className="borrower-tab-empty text-muted">Loading loans…</div>
    );
  }

  const breakdowns = watchBreakdownsState?.breakdowns;

  return (
  <>
      <BorrowerLoansMobileList
        loans={loans}
        borrowerId={borrower?.id}
        totalPrincipal={totalPrincipal}
        breakdowns={breakdowns}
      />

      <section className="borrower-detail-tab-card borrower-detail-tab-card--flush-table borrower-loans-tab d-none d-md-block">
        <BorrowerTabPanelHeader
          title="Loans"
          count={loans.length}
          meta={(
            <>
              Total principal
              {' '}
              <strong>{formatCurrency(totalPrincipal)}</strong>
            </>
          )}
        />
        <PortfolioTableShell
          flush
          className="borrower-detail-loans-table borrower-loans-table-shell"
        >
          <SignalTable
            embedded
            responsive={false}
            paginationTone="light"
            hasPagination={false}
            colgroup={BORROWER_LOANS_TABLE_COLGROUP}
            headers={LOANS_TABLE_HEADERS}
            rows={tableRows}
            rowCursor="default"
          />
        </PortfolioTableShell>
      </section>
    </>
  );
};

export default BorrowerLoansTab;