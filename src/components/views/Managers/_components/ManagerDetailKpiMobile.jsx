import { formatManagersTableCurrency } from '../_helpers/managers.helpers';

const ManagerDetailKpiMobile = ({ metrics }) => (
  <div className="manager-detail-kpi-mobile d-md-none">
    <article className="manager-detail-kpi-mobile__card manager-detail-kpi-mobile__card--wide portfolio-surface-card bg-white">
      <div className="manager-detail-kpi-mobile__label">Portfolio value</div>
      <div className="manager-detail-kpi-mobile__value">
        {formatManagersTableCurrency(metrics?.portfolioValue)}
      </div>
    </article>
    <div className="manager-detail-kpi-mobile__pair">
      <article className="manager-detail-kpi-mobile__card portfolio-surface-card bg-white">
        <div className="manager-detail-kpi-mobile__label">Borrowers</div>
        <div className="manager-detail-kpi-mobile__value">
          {metrics?.totalBorrowers ?? '—'}
        </div>
      </article>
      <article className="manager-detail-kpi-mobile__card portfolio-surface-card bg-white">
        <div className="manager-detail-kpi-mobile__label">Active loans</div>
        <div className="manager-detail-kpi-mobile__value">
          {metrics?.activeLoans ?? '—'}
        </div>
      </article>
    </div>
  </div>
);

export default ManagerDetailKpiMobile;