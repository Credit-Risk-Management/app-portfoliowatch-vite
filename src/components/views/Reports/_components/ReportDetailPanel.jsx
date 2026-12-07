import { useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import BorrowerDocsCell from '@src/components/views/Borrowers/_components/BorrowerDocsCell';
import { TABLE_HEADERS as LOANS_TABLE_HEADERS } from '@src/components/views/Loans/_helpers/loans.consts';
import {
  formatLoansTableCurrency,
  formatLoansTableDate,
  getLoansTableWatchScoreClassName,
  getWatchScoreTableCellParts,
} from '@src/components/views/Loans/_helpers/loans.helpers';
import { formatCurrency } from '@src/utils/formatCurrency';
import LoanChart from './LoanChart';
import {
  buildReportFilterChips,
  formatReportSavedDate,
} from '../_helpers/reportsFilterUi.helpers';
import { computeReportStats } from '../_helpers/reports.helpers';

const ReportDetailPanel = ({ report, filteredLoans, managers }) => {
  const navigate = useNavigate();

  if (!report) {
    return (
      <div className="reports-detail-empty">
        <p className="reports-detail-empty__title mb-8">Select a report to view</p>
        <p className="reports-detail-empty__body mb-0">
          Choose a saved report from the list to see filtered loans and charts.
        </p>
      </div>
    );
  }

  const stats = computeReportStats(filteredLoans);
  const chips = buildReportFilterChips(report.parameters, managers);

  const rows = filteredLoans.map((loan) => {
    const loanIdDisplay = loan.loanId || loan.loanNumber || loan.id || '—';
    const rmLine = (loan.relationshipManager?.name || '').trim();

    return {
      ...loan,
      loanId: () => (
        <Button
          variant="link"
          className="p-0 portfolio-table-loan-id-link text-truncate"
          title={String(loanIdDisplay)}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/loans/${loan.id}`);
          }}
        >
          {loanIdDisplay}
        </Button>
      ),
      watchScore: () => {
        const parts = getWatchScoreTableCellParts(loan.watchScore);
        if (!parts) {
          return (
            <span className={`${getLoansTableWatchScoreClassName(loan.watchScore)} text-nowrap`}>
              —
            </span>
          );
        }
        return (
          <span className={`${getLoansTableWatchScoreClassName(loan.watchScore)} text-nowrap`}>
            <span className="loans-table-watch-score__num">{parts.score}</span>
            <span className="loans-table-watch-score__label">{parts.label}</span>
          </span>
        );
      },
      borrowerName: () => (
        <div className="portfolio-table-borrower-cell portfolio-table-borrower-cell--loans">
          <span className="portfolio-table-borrower-cell__name text-dark">
            {loan.borrowerName || loan.borrower?.name || '—'}
          </span>
          <span className="portfolio-table-borrower-cell__meta">{rmLine || '—'}</span>
        </div>
      ),
      docs: () => <BorrowerDocsCell borrower={loan} />,
      principalAmount: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatLoansTableCurrency(loan.principalAmount)}
        </span>
      ),
      paymentAmount: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatLoansTableCurrency(loan.paymentAmount)}
        </span>
      ),
      nextPaymentDueDate: (
        <span className="d-block text-end">{formatLoansTableDate(loan.nextPaymentDueDate)}</span>
      ),
      liquidity: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatLoansTableCurrency(loan.liquidity)}
        </span>
      ),
      actions: () => (
        <div className="d-flex justify-content-end">
          <Button
            variant="link"
            className="p-0 portfolio-table-view-link"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/loans/${loan.id}`);
            }}
          >
            View
          </Button>
        </div>
      ),
    };
  });

  return (
    <div className="reports-detail-panel">
      <h3 className="reports-detail-panel__title d-flex flex-wrap justify-content-between align-items-baseline gap-8 mb-12">
        <span>{report.reportName}</span>
        <span className="reports-detail-panel__saved">
          Saved
          {' '}
          {formatReportSavedDate(report.createdAt)}
        </span>
      </h3>

      {chips.length ? (
        <div className="reports-detail-panel__chips d-flex flex-wrap gap-8 mb-16">
          {chips.map((chip) => (
            <span key={chip} className="reports-filter-chip">{chip}</span>
          ))}
        </div>
      ) : null}

      <div className="reports-detail-stats d-flex flex-wrap gap-16 gap-md-24 mb-20">
        <div className="reports-detail-stats__item">
          <div className="reports-detail-stats__label">Total principal</div>
          <div className="reports-detail-stats__value">{formatCurrency(stats.totalPrincipal)}</div>
        </div>
        <div className="reports-detail-stats__item">
          <div className="reports-detail-stats__label">Loans</div>
          <div className="reports-detail-stats__value">{stats.loanCount}</div>
        </div>
        <div className="reports-detail-stats__item">
          <div className="reports-detail-stats__label">Avg. WATCH score</div>
          <div className="reports-detail-stats__value">
            {stats.avgWatchScore != null ? stats.avgWatchScore.toFixed(1) : '—'}
          </div>
        </div>
      </div>

      <LoanChart loans={filteredLoans} className="mb-20" />

      <PortfolioTableShell className="loans-list-shell reports-loans-table">
        <SignalTable
          embedded
          syncUrl={false}
          headers={LOANS_TABLE_HEADERS}
          rows={rows}
          totalCount={filteredLoans.length}
          currentPage={1}
          currentPageItemsCount={filteredLoans.length}
          itemsPerPageAmount={filteredLoans.length || 1}
          hasPagination={false}
          paginationTone="light"
          onRowClick={(loan) => navigate(`/loans/${loan.id}`)}
        />
      </PortfolioTableShell>
    </div>
  );
};

export default ReportDetailPanel;