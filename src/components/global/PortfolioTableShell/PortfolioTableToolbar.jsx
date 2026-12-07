/**
 * Search + filter row for loans-style table cards (below page title, inside shell).
 */
const PortfolioTableToolbar = ({ children, className = '' }) => (
  <div className={`portfolio-table-toolbar d-flex align-items-center gap-12 ${className}`.trim()}>
    {children}
  </div>
);

export default PortfolioTableToolbar;