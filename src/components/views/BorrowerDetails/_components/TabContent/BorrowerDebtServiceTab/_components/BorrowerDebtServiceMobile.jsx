import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { formatCurrency } from '@src/utils/formatCurrency';
import {
  formatSummaryDscr,
  formatSummaryCurrency,
} from '../_helpers/debtService.helpers';
import { handleAddNew, handleViewDetails } from '../_helpers/debtService.events';

const formatPeriodTitle = (section) => {
  if (section.key === 'yearend') return 'Last year-end';
  if (section.key === 'ttm') return 'Last four quarters';
  if (section.key === 'lastQuarter') {
    return section.badge ? `Last quarter (${section.badge})` : 'Last quarter';
  }
  return section.title;
};

const formatInlineCurrency = (value) => {
  if (value == null) return '—';
  return formatSummaryCurrency(value) === '$N/A' ? '—' : formatSummaryCurrency(value);
};

const summaryStatusPill = (dscr, covenantDSCR) => {
  if (dscr == null) {
    return (
      <span className="borrower-status-pill borrower-status-pill--muted borrower-debt-service-mobile__status-pill">
        No data
      </span>
    );
  }
  if (covenantDSCR != null && Number(dscr) < Number(covenantDSCR)) {
    return (
      <span className="borrower-status-pill borrower-status-pill--danger borrower-debt-service-mobile__status-pill">
        Below
        {' '}
        {Number(covenantDSCR).toFixed(2)}
        x
      </span>
    );
  }
  return null;
};

const formatHistoryDate = (asOfDate) => new Date(asOfDate).toLocaleDateString('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
});

const BorrowerDebtServiceMobile = ({
  sections,
  historyRecords,
  isLoading,
}) => {
  if (isLoading) {
    return (
      <p className="borrower-tab-empty text-muted mb-0 d-md-none">Loading debt service history…</p>
    );
  }

  return (
    <div className="borrower-debt-service-mobile d-md-none">
      <section className="borrower-debt-service-mobile__card" aria-label="Debt service summary">
        <header className="borrower-debt-service-mobile__header">
          <h2 className="borrower-debt-service-mobile__title">Debt service summary</h2>
        </header>
        <ul className="borrower-debt-service-mobile__summary-list list-unstyled mb-0">
          {sections.map((section) => {
            const dscrValue = section.dscr;
            const belowCovenant = dscrValue != null && section.covenantDSCR != null
              && Number(dscrValue) < Number(section.covenantDSCR);
            const metricsLine = `EBITDA ${formatInlineCurrency(section.ebitda)} · Debt svc. ${formatInlineCurrency(section.totalDebtService)}`;

            return (
              <li key={section.key} className="borrower-debt-service-mobile__summary-item">
                <div className="borrower-debt-service-mobile__summary-row">
                  <div className="borrower-debt-service-mobile__summary-main">
                    <div className="borrower-debt-service-mobile__summary-period">
                      {formatPeriodTitle(section)}
                    </div>
                    <p className="borrower-debt-service-mobile__summary-metrics mb-0">{metricsLine}</p>
                  </div>
                  <div className="borrower-debt-service-mobile__summary-side">
                    <span
                      className={`borrower-debt-service-mobile__dscr${
                        belowCovenant ? ' borrower-debt-service-mobile__dscr--low' : ''
                      }`}
                    >
                      {dscrValue != null ? `${formatSummaryDscr(dscrValue)}x` : '—'}
                    </span>
                    {summaryStatusPill(dscrValue, section.covenantDSCR) ?? null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="borrower-debt-service-mobile__card borrower-debt-service-mobile__card--history" aria-label="History">
        <header className="borrower-debt-service-mobile__header borrower-debt-service-mobile__header--history">
          <h2 className="borrower-debt-service-mobile__title">History</h2>
          <Button
            type="button"
            variant="primary"
            className="pw-btn pw-btn--primary borrower-debt-service-mobile__add"
            onClick={handleAddNew}
          >
            <FontAwesomeIcon icon={faPlus} className="borrower-debt-service-mobile__add-icon" />
            Add
          </Button>
        </header>

        {historyRecords.length === 0 ? (
          <p className="borrower-debt-service-mobile__empty text-muted mb-0">
            No debt service records. Add a debt service record to track borrower obligations.
          </p>
        ) : (
          <ul className="borrower-debt-service-mobile__history-list list-unstyled mb-0">
            {historyRecords.map((record) => {
              const monthlyPayment = record.totalMonthlyPayment != null
                ? Number(record.totalMonthlyPayment)
                : null;
              const annualPayment = monthlyPayment != null ? Math.floor(monthlyPayment) * 12 : null;
              const debtCount = record.debtLineItems?.length || 0;
              const meta = [
                `${debtCount} debt${debtCount === 1 ? '' : 's'}`,
                record.submittedBy || '—',
              ].join(' · ');

              return (
                <li key={record.id} className="borrower-debt-service-mobile__history-item">
                  <button
                    type="button"
                    className="borrower-debt-service-mobile__history-row"
                    onClick={() => handleViewDetails(record)}
                  >
                    <div className="borrower-debt-service-mobile__history-main">
                      <div className="borrower-debt-service-mobile__history-date">
                        {formatHistoryDate(record.asOfDate)}
                      </div>
                      <p className="borrower-debt-service-mobile__history-meta mb-0">{meta}</p>
                    </div>
                    <div className="borrower-debt-service-mobile__history-amount">
                      {annualPayment != null ? (
                        <>
                          <span className="borrower-debt-service-mobile__history-amount-value">
                            {formatCurrency(annualPayment)}
                          </span>
                          <span className="borrower-debt-service-mobile__history-amount-suffix">
                            per year
                          </span>
                        </>
                      ) : (
                        <span className="borrower-debt-service-mobile__history-amount-value">—</span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};

export default BorrowerDebtServiceMobile;