import UniversalModal from '@src/components/global/UniversalModal';
import { Badge, Table } from 'react-bootstrap';
import { formatCurrency } from '@src/utils/formatCurrency';
import { formatDate } from '@src/utils/formatDate';

export default function DebtServiceModalView({ show, onHide, record }) {
  if (!record) return null;

  const debtLineItems = record.debtLineItems || [];

  return (
    <UniversalModal
      show={show}
      onHide={onHide}
      headerText={`Debt Obligations - ${formatDate(record.asOfDate)}`}
      leftBtnText="Close"
      rightBtnText={null}
      footerClass="justify-content-start"
      size="xl"
      closeButton
    >
      <div>
        <div className="mb-16">
          <Badge bg="secondary-100" className="me-8 text-secondary-900">
            Total Obligations: {debtLineItems.length}
          </Badge>
          <Badge bg="secondary-100" className="me-8 text-dark">
            Total Balance: {formatCurrency(record.totalCurrentBalance)}
          </Badge>
          <Badge bg="warning-500" className="text-warning-900">
            Total Annual Payment: {formatCurrency(record.totalMonthlyPayment != null ? Math.floor(Number(record.totalMonthlyPayment)) * 12 : null)}
          </Badge>
        </div>

        {debtLineItems.length === 0 ? (
          <div className="text-center py-32">
            <p className="text-muted mb-0">No debt obligations found for this record.</p>
          </div>
        ) : (
          <Table responsive hover className="primary-table signal-table align-middle mb-0">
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
                  <td className="fw-medium">{item.creditorName || '-'}</td>
                  <td>
                    <Badge bg={item.loanStatus === 'current' ? 'success-500' : 'danger-500'} className="text-dark">
                      {item.loanStatus || 'current'}
                    </Badge>
                  </td>
                  <td className="text-warning-500 fw-500">
                    {item.currentBalance ? formatCurrency(item.currentBalance) : '-'}
                  </td>
                  <td className="text-warning-500 fw-500">
                    {item.monthlyPayment ? formatCurrency(item.monthlyPayment) : '-'}
                  </td>
                  <td>{item.interestRate ? `${parseFloat(item.interestRate).toFixed(3)}%` : '-'}</td>
                  <td>{item.originalAmountFinanced ? formatCurrency(item.originalAmountFinanced) : '-'}</td>
                  <td>{item.lineOfCreditLimit ? formatCurrency(item.lineOfCreditLimit) : '-'}</td>
                  <td>{formatDate(item.maturityDate)}</td>
                  <td>{item.collateralDescription || '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </div>
    </UniversalModal>
  );
}
