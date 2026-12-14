import UniversalModal from '@src/components/global/UniversalModal';
import { Table } from 'react-bootstrap';
import MetricCard from '@src/components/global/MetricCard/MetricCard';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { formatCurrency } from '@src/utils/formatCurrency';
import { formatDate } from '@src/utils/formatDate';

const formatLoanStatusPill = (status) => {
  const normalized = (status || 'current').toLowerCase();
  const isCurrent = normalized === 'current';
  return (
    <span
      className={`borrower-status-pill ${
        isCurrent ? 'borrower-status-pill--success' : 'borrower-status-pill--danger'
      }`}
    >
      {isCurrent ? 'Current' : status || 'Delinquent'}
    </span>
  );
};

export default function DebtServiceModalView({ show, onHide, record }) {
  if (!record) return null;

  const debtLineItems = record.debtLineItems || [];
  const annualPayment = record.totalMonthlyPayment != null
    ? Math.floor(Number(record.totalMonthlyPayment)) * 12
    : null;

  return (
    <UniversalModal
      show={show}
      onHide={onHide}
      headerText={`Debt obligations — ${formatDate(record.asOfDate)}`}
      leftBtnText="Close"
      rightBtnText={null}
      footerClass="justify-content-start"
      size="xl"
      closeButton
    >
      <div className="debt-obligations-modal">
        <div className="portfolio-kpi-grid debt-obligations-modal__summary mb-16">
          <div className="portfolio-kpi-grid__item">
            <MetricCard
              layout="portfolio"
              title="Total obligations"
              value={debtLineItems.length}
            />
          </div>
          <div className="portfolio-kpi-grid__item">
            <MetricCard
              layout="portfolio"
              title="Total balance"
              value={formatCurrency(record.totalCurrentBalance)}
            />
          </div>
          <div className="portfolio-kpi-grid__item">
            <MetricCard
              layout="portfolio"
              title="Total annual payment"
              value={formatCurrency(annualPayment)}
              accent={annualPayment != null ? 'default' : 'default'}
            />
          </div>
        </div>

        {debtLineItems.length === 0 ? (
          <p className="text-muted mb-0">No debt obligations found for this record.</p>
        ) : (
          <PortfolioTableShell className="debt-obligations-modal__table-shell">
            <div className="table-responsive">
              <Table className="primary-table signal-table align-middle mb-0">
                <thead>
                  <tr>
                    <th>Creditor name</th>
                    <th>Loan status</th>
                    <th>Current balance</th>
                    <th>Monthly payment</th>
                    <th>Interest rate</th>
                    <th>Original amount</th>
                    <th>LOC limit</th>
                    <th>Maturity date</th>
                    <th>Collateral</th>
                  </tr>
                </thead>
                <tbody>
                  {debtLineItems.map((item, index) => (
                    <tr key={index}>
                      <td className="fw-medium">{item.creditorName || '—'}</td>
                      <td>{formatLoanStatusPill(item.loanStatus)}</td>
                      <td>
                        <span className="portfolio-table-numeric">
                          {item.currentBalance ? formatCurrency(item.currentBalance) : '—'}
                        </span>
                      </td>
                      <td>
                        <span className="portfolio-table-numeric">
                          {item.monthlyPayment ? formatCurrency(item.monthlyPayment) : '—'}
                        </span>
                      </td>
                      <td>
                        {item.interestRate ? `${parseFloat(item.interestRate).toFixed(3)}%` : '—'}
                      </td>
                      <td>
                        <span className="portfolio-table-numeric">
                          {item.originalAmountFinanced ? formatCurrency(item.originalAmountFinanced) : '—'}
                        </span>
                      </td>
                      <td>
                        <span className="portfolio-table-numeric">
                          {item.lineOfCreditLimit ? formatCurrency(item.lineOfCreditLimit) : '—'}
                        </span>
                      </td>
                      <td>{item.maturityDate ? formatDate(item.maturityDate) : '—'}</td>
                      <td>{item.collateralDescription || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          </PortfolioTableShell>
        )}
      </div>
    </UniversalModal>
  );
}