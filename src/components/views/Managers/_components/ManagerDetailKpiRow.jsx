import { Col, Row } from 'react-bootstrap';
import { formatManagersTableCurrency } from '../_helpers/managers.helpers';

const ManagerDetailKpi = ({ label, value }) => (
  <div className="manager-detail-kpi portfolio-surface-card bg-white h-100">
    <div className="manager-detail-kpi__label">{label}</div>
    <div className="manager-detail-kpi__value">{value}</div>
  </div>
);

const ManagerDetailKpiRow = ({ metrics }) => (
  <Row className="manager-detail-kpi-row manager-detail-card-gutter d-none d-md-flex">
    <Col xs={12} md={4}>
      <ManagerDetailKpi
        label="Portfolio value"
        value={formatManagersTableCurrency(metrics?.portfolioValue)}
      />
    </Col>
    <Col xs={12} md={4}>
      <ManagerDetailKpi
        label="Borrowers"
        value={metrics?.totalBorrowers ?? '—'}
      />
    </Col>
    <Col xs={12} md={4}>
      <ManagerDetailKpi
        label="Active loans"
        value={metrics?.activeLoans ?? '—'}
      />
    </Col>
  </Row>
);

export default ManagerDetailKpiRow;