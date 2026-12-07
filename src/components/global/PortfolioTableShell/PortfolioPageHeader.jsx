/**
 * List page title row (Borrowers, Loans, Managers).
 */
const PortfolioPageHeader = ({ title, children }) => (
  <div className="d-flex flex-wrap justify-content-between align-items-center gap-8 mb-12">
    <h4 className="text-dark mb-0">{title}</h4>
    {children ? (
      <div className="d-flex flex-wrap align-items-center gap-8">{children}</div>
    ) : null}
  </div>
);

export default PortfolioPageHeader;