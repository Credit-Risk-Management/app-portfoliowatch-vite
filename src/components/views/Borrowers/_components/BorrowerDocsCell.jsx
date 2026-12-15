const BorrowerDocsCell = ({ borrower, labelPrefix = '' }) => {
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
        {labelPrefix}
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
    return (
      <span className="borrower-status-pill borrower-status-pill--warning">
        {labelPrefix}
        TR due
      </span>
    );
  }

  if (quarterlyDue) {
    return (
      <span className="borrower-status-pill borrower-status-pill--warning">
        {labelPrefix}
        QP due
      </span>
    );
  }

  if (impactDue) {
    return (
      <span className="borrower-status-pill borrower-status-pill--warning">
        {labelPrefix}
        IQ due
      </span>
    );
  }

  return (
    <span className="borrower-status-pill borrower-status-pill--danger">
      {labelPrefix}
      {missing}
      {' '}
      overdue
    </span>
  );
};

export default BorrowerDocsCell;