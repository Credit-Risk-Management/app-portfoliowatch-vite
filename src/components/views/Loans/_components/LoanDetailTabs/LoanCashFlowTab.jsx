import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { $loan } from '@src/consts/consts';
import {
  resolveLoanDetailBusinessEbitda,
} from '@src/components/views/BorrowerDetails/_components/TabContent/BorrowerDebtServiceTab/_helpers/debtService.helpers';
import { formatCurrency } from '@src/utils/formatCurrency';
import {
  computeLoanGlobalCashFlowAnalysis,
  formatLoanDscrDisplay,
  getGlobalDscrContextLine,
} from '../../_helpers/loans.helpers';
import {
  $loanDetailGuarantors,
  $loanDetailLatestDebtSchedule,
} from '../../_helpers/loans.consts';
import '../LoanDetailOverview.scss';

const CashFlowMetricCell = ({ label, children, context = null }) => (
  <div className="loan-global-cashflow-metrics__cell">
    <div className="loan-global-cashflow-metrics__label">{label}</div>
    <div className="loan-global-cashflow-metrics__value">{children}</div>
    {context ? (
      <div
        className={[
          'loan-global-cashflow-metrics__context',
          context.tone === 'danger'
            ? 'loan-global-cashflow-metrics__context--danger'
            : '',
        ].filter(Boolean).join(' ')}
      >
        {context.text}
      </div>
    ) : null}
  </div>
);

const LoanCashFlowTab = () => {
  const loan = $loan.value?.loan;
  const borrowerFinancials = loan?.borrower?.financials ?? [];
  const businessEbitda = resolveLoanDetailBusinessEbitda(loan?.ebitda, borrowerFinancials);
  const metrics = computeLoanGlobalCashFlowAnalysis({
    borrowerEbitda: businessEbitda,
    latestDebtScheduleRow: $loanDetailLatestDebtSchedule.value,
    loanGuarantors: $loanDetailGuarantors.value,
  });
  const globalDscr = metrics.globalDebtServiceCoverageRatio;
  const dscrContext = getGlobalDscrContextLine(globalDscr, loan?.debtServiceCovenant);

  return (
    <DetailSectionCard
      title="Global cash flow analysis"
      className="loan-global-cashflow-card"
      contentClassName="p-0"
    >
      <div className="loan-global-cashflow-metrics">
        <CashFlowMetricCell label="Business EBITDA">
          {formatCurrency(metrics.businessEbitda)}
        </CashFlowMetricCell>
        <CashFlowMetricCell label="Business debt service">
          {formatCurrency(metrics.businessDebtServiceAnnual)}
        </CashFlowMetricCell>
        <CashFlowMetricCell label="Global DSCR" context={dscrContext}>
          {formatLoanDscrDisplay(globalDscr)}
        </CashFlowMetricCell>
        <CashFlowMetricCell label="Personal AGI">
          {formatCurrency(metrics.personalAgi)}
        </CashFlowMetricCell>
        <CashFlowMetricCell label="Personal debt service">
          {formatCurrency(metrics.personalDebtServiceAnnual)}
        </CashFlowMetricCell>
        <CashFlowMetricCell label="Excess cash flow">
          {formatCurrency(metrics.excessCashFlow)}
        </CashFlowMetricCell>
      </div>
    </DetailSectionCard>
  );
};

export default LoanCashFlowTab;