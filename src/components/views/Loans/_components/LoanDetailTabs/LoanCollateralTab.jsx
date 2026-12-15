import { Card, Table } from 'react-bootstrap';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { $loan } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { $loanDetailCollateral } from '../../_helpers/loans.consts';
import { formatLoanCoverageDisplay } from '../../_helpers/loans.helpers';
import { buildLoanCollateralViewModel } from '../../_helpers/loanCollateral.helpers';
import '../LoanDetailOverview.scss';
import LoanCollateralMobile from './LoanCollateralMobile';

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

const CollateralEmptyState = ({ className = '' }) => (
  <DetailSectionCard title="Collateral" className={className}>
    <p className="text-muted mb-0">
      No collateral values submitted yet. Use
      {' '}
      <strong>Update collateral value</strong>
      {' '}
      in the header to add collateral.
    </p>
  </DetailSectionCard>
);

const LoanCollateralTab = () => {
  const loan = $loan.value?.loan;
  const model = buildLoanCollateralViewModel(loan, $loanDetailCollateral.value);

  if (!model.hasData) {
    return (
      <>
        <LoanCollateralMobile />
        <div className="d-none d-md-block">
          <CollateralEmptyState />
        </div>
      </>
    );
  }

  const {
    items,
    asOfLabel,
    totalGrossValue,
    totalLiens,
    totalNetValue,
    principalBalance,
    coverage,
    coverageBelowOne,
  } = model;

  return (
    <>
      <LoanCollateralMobile />

      <div className="loan-collateral-tab d-none d-md-flex">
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
                  {items.map((item) => (
                    <tr key={`${item.description}-${item.value}-${item.previousLiens}`}>
                      <td className="border-0">{item.description}</td>
                      <td className="border-0 text-end">{numericCell(item.value)}</td>
                      <td className="border-0 text-end">{numericCell(item.previousLiens)}</td>
                      <td className="border-0 text-end">{numericCell(item.netValue)}</td>
                    </tr>
                  ))}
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
    </>
  );
};

export default LoanCollateralTab;