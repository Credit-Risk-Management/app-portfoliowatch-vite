/** Shared label/value row for loan detail loan + borrower blocks */
const LoanDetailField = ({ label, children, className = '' }) => (
  <div className={`loan-detail-field ${className}`.trim()}>
    <div className="portfolio-field-label">{label}</div>
    <div className="portfolio-field-value">{children}</div>
  </div>
);

export default LoanDetailField;