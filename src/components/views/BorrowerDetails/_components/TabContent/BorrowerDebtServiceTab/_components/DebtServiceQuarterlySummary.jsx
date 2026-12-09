import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import BorrowerTabPanelHeader from '../../../BorrowerTabPanelHeader';
import {
  formatSummaryCurrency,
  formatSummaryDscr,
} from '../_helpers/debtService.helpers';

const summaryStatus = (dscr, covenantDSCR) => {
  if (dscr == null) {
    return <span className="borrower-status-pill borrower-status-pill--muted">No data</span>;
  }
  if (covenantDSCR != null && Number(dscr) < Number(covenantDSCR)) {
    return <span className="borrower-status-pill borrower-status-pill--danger">Below covenant</span>;
  }
  return <span className="borrower-status-pill borrower-status-pill--success">In compliance</span>;
};

const formatPeriodTitle = (section) => {
  if (section.key === 'yearend') return 'Last year-end';
  if (section.key === 'ttm') return 'Last four quarters';
  if (section.key === 'lastQuarter') {
    return section.badge ? `Last quarter (${section.badge})` : 'Last quarter';
  }
  return section.title;
};

const DEBT_SUMMARY_TABLE_COLGROUP = (
  <colgroup>
    <col className="borrower-debt-col borrower-debt-col--period" />
    <col className="borrower-debt-col borrower-debt-col--metric" span={4} />
    <col className="borrower-debt-col borrower-debt-col--status" />
  </colgroup>
);

const SUMMARY_HEADERS = [
  { key: 'period', value: 'Period' },
  { key: 'ebitda', value: 'EBITDA' },
  { key: 'totalDebtService', value: 'Total debt service' },
  { key: 'dscr', value: 'DSCR' },
  { key: 'covenant', value: 'Covenant' },
  { key: 'status', value: 'Status' },
];

const DebtServiceQuarterlySummary = ({ sections }) => {
  const rows = sections.map((section) => {
    const dscrValue = section.dscr;
    const dscrClass = dscrValue != null && section.covenantDSCR != null
      && Number(dscrValue) < Number(section.covenantDSCR)
      ? 'text-danger fw-semibold'
      : '';

    return {
      period: formatPeriodTitle(section),
      ebitda: (
        <span className="portfolio-table-numeric">
          {formatSummaryCurrency(section.ebitda)}
        </span>
      ),
      totalDebtService: (
        <span className="portfolio-table-numeric">
          {formatSummaryCurrency(section.totalDebtService)}
        </span>
      ),
      dscr: (
        <span className={`portfolio-table-numeric ${dscrClass}`.trim()}>
          {formatSummaryDscr(dscrValue)}
        </span>
      ),
      covenant: (
        <span className="portfolio-table-numeric">
          {formatSummaryDscr(section.covenantDSCR)}
        </span>
      ),
      status: (
        <div className="borrower-debt-summary-table__status-cell">
          {summaryStatus(dscrValue, section.covenantDSCR)}
        </div>
      ),
    };
  });

  return (
    <>
      <BorrowerTabPanelHeader title="Debt service summary" />
      <PortfolioTableShell
        flush
        className="borrower-detail-debt-summary-table borrower-debt-table-shell"
      >
        <SignalTable
          embedded
          responsive={false}
          paginationTone="light"
          hasPagination={false}
          colgroup={DEBT_SUMMARY_TABLE_COLGROUP}
          headers={SUMMARY_HEADERS}
          rows={rows}
          rowCursor="default"
        />
      </PortfolioTableShell>
    </>
  );
};

export default DebtServiceQuarterlySummary;