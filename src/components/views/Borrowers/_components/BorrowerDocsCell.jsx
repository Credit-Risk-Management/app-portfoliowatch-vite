const BorrowerDocsCell = ({ borrower }) => {
  const flags = [
    borrower?.quarterlyPackageComplete,
    borrower?.impactQuestionnaireComplete,
    borrower?.taxReturn2025Complete,
  ];
  const complete = flags.filter(Boolean).length;
  const total = flags.length;

  if (complete === total) {
    return (
      <span className="borrower-status-pill borrower-status-pill--muted">
        {complete}
        /
        {total}
      </span>
    );
  }

  const missing = total - complete;
  const taxDue = borrower?.taxReturn2025Complete === false;
  const quarterlyDue = borrower?.quarterlyPackageComplete === false;
  const impactDue = borrower?.impactQuestionnaireComplete === false;

  if (taxDue) {
    return <span className="borrower-status-pill borrower-status-pill--warning">TR due</span>;
  }

  if (quarterlyDue) {
    return <span className="borrower-status-pill borrower-status-pill--warning">QP due</span>;
  }

  if (impactDue) {
    return <span className="borrower-status-pill borrower-status-pill--warning">IQ due</span>;
  }

  return (
    <span className="borrower-status-pill borrower-status-pill--danger">
      {missing}
      {' '}
      overdue
    </span>
  );
};

export default BorrowerDocsCell;