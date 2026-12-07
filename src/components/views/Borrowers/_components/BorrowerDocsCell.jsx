import { Badge } from 'react-bootstrap';

const BorrowerDocsCell = ({ borrower }) => {
  const flags = [
    borrower?.quarterlyPackageComplete,
    borrower?.impactQuestionnaireComplete,
    borrower?.taxReturn2025Complete,
  ];
  const complete = flags.filter(Boolean).length;
  const total = flags.length;

  if (complete === total) {
    return <Badge bg="light" text="dark" className="fw-normal">{complete}/{total}</Badge>;
  }

  const missing = total - complete;
  const urgentTax = borrower?.taxReturn2025Complete === false;

  if (urgentTax) {
    return <Badge bg="warning" className="fw-normal text-dark">TR due</Badge>;
  }

  return (
    <Badge bg="danger" className="fw-normal">
      {missing}
      {' '}
      overdue
    </Badge>
  );
};

export default BorrowerDocsCell;