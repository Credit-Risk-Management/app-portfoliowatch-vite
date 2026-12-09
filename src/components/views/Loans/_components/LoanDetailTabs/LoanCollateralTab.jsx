import { Card, Table } from 'react-bootstrap';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { $loan } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { $loanDetailCollateral } from '../../_helpers/loans.consts';
import { formatDate, formatLoanCoverageDisplay } from '../../_helpers/loans.helpers';
import '../LoanDetailOverview.scss';

const CollateralSummaryMetric = ({ label, children, context = null }) => (
  <div className="loan-collateral-summary-metrics__cell">
    <div className="loan-collateral-summary-metrics__label">{label}</div>
    <div className="loan-collateral-summary-metrics__value">{children}</div>
    {context ? (
      <div className="loan-collateral-summary-metrics__context">{context}</div>
    ) : null}
  </div>
);

const numericCell = (amount, { emphasis = false } = {}) => (
  <span
    className={[
      'portfolio-table-numeric',
      emphasis ? 'loan-collateral-valuation-tfoot__net-value' : '',
    ].filter(Boolean).join(' ')}
  >
    {formatCurrency(amount)}
  </span>
);

const LoanCollateralTab = () => {
  const loan = $loan.value?.loan;
  const entries = ($loanDetailCollateral.value || [])
    .sort((a, b) => new Date(b.asOfDate || 0) - new Date(a.asOfDate || 0));
  const latest = entries[0];
  const items = latest && Array.isArray(latest.collateralItems) ? latest.collateralItems : [];
  const asOfLabel = latest?.asOfDate ? formatDate(latest.asOfDate) : null;

  const totalGrossValue = items.reduce((sum, item) => sum + (item.value || 0), 0);
  const totalLiens = items.reduce((sum, item) => sum + (item.previousLiens || 0), 0);
  const totalNetValue = items.reduce(
    (sum, item) => sum + ((item.value || 0) - (item.previousLiens || 0)),
    0,
  );
  const principalBalance = loan?.principalAmount || 0;
  const coverage = principalBalance > 0 ? totalNetValue / principalBalance : null;
  const coverageBelowOne = coverage != null && coverage < 1;

  if (!entries.length) {
    return (
      <DetailSectionCard title="Collateral">
        <p className="text-muted mb-0">
          No collateral values submitted yet. Use
          {' '}
          <strong>Update collateral value</strong>
          {' '}
          in the header to add collateral.
        </p>
      </DetailSectionCard>
    );
  }

  return (
    <div className="loan-collateral-tab">
      <Card className="detail-section-card portfolio-surface-card bg-white loan-collateral-summary-card">
        <Card.Body className="p-0">
          <div className="loan-collateral-summary-metrics">
            <CollateralSummaryMetric
              label="Total net value"
              context={asOfLabel ? `As of ${asOfLabel}` : null}
            >
              {formatCurrency(totalNetValue)}
            </CollateralSummaryMetric>
            <CollateralSummaryMetric label="Principal balance">
              {formatCurrency(principalBalance)}
            </CollateralSummaryMetric>
            <CollateralSummaryMetric
              label="Coverage ratio"
              context={coverageBelowOne ? (
                <span className="borrower-status-pill borrower-status-pill--warning">
                  Below 1.0×
                </span>
              ) : null}
            >
              <span
                className={
                  coverageBelowOne
                    ? 'loan-collateral-summary-metrics__value--warning'
                    : undefined
                }
              >
                {formatLoanCoverageDisplay(coverage)}
              </span>
            </CollateralSummaryMetric>
          </div>
        </Card.Body>
      </Card>

      <DetailSectionCard
        title={asOfLabel ? `Valuation · ${asOfLabel}` : 'Valuation'}
        className="loan-collateral-valuation-card"
        contentClassName="p-0"
        action={(
          <span className="loan-collateral-valuation-card__total">
            {formatCurrency(totalNetValue)}
          </span>
        )}
      >
        <PortfolioTableShell flush className="loans-list-shell loan-collateral-valuation-table-shell">
          <div className="signal-table-surface loan-collateral-valuation-table p-0 bg-white border-0 shadow-none">
            <Table className="primary-table signal-table align-middle mb-0">
              <thead>
                <tr>
                  <td className="border-0">Item</td>
                  <td className="border-0 text-end">
                    <b className="signal-table__header-label signal-table__header-label--end">
                      <span>Value</span>
                    </b>
                  </td>
                  <td className="border-0 text-end">
                    <b className="signal-table__header-label signal-table__header-label--end">
                      <span>Previous liens</span>
                    </b>
                  </td>
                  <td className="border-0 text-end">
                    <b className="signal-table__header-label signal-table__header-label--end">
                      <span>Net value</span>
                    </b>
                  </td>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const previousLiens = item.previousLiens || 0;
                  const netValue = (item.value || 0) - previousLiens;
                  const key = `${item.description || 'item'}-${item.value}-${previousLiens}`;
                  return (
                    <tr key={key}>
                      <td className="border-0">{item.description || '—'}</td>
                      <td className="border-0 text-end">{numericCell(item.value || 0)}</td>
                      <td className="border-0 text-end">{numericCell(previousLiens)}</td>
                      <td className="border-0 text-end">{numericCell(netValue)}</td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="loan-collateral-valuation-tfoot">
                <tr>
                  <td className="border-0 loan-collateral-valuation-tfoot__label">Total</td>
                  <td className="border-0 text-end">{numericCell(totalGrossValue)}</td>
                  <td className="border-0 text-end">{numericCell(totalLiens)}</td>
                  <td className="border-0 text-end">
                    {numericCell(totalNetValue, { emphasis: true })}
                  </td>
                </tr>
              </tfoot>
            </Table>
          </div>
        </PortfolioTableShell>
      </DetailSectionCard>
    </div>
  );
};

export default LoanCollateralTab;