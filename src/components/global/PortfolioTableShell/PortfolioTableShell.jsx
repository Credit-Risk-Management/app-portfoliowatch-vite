/**
 * Flat bordered surface for list tables (Borrowers, Loans, Managers).
 * Pair with embedded SignalTable and optional tabs/toolbar children.
 */
const PortfolioTableShell = ({ className = '', children }) => (
  <div
    className={`portfolio-table-shell portfolio-surface-card bg-white overflow-hidden mb-4 ${className}`.trim()}
    style={{ borderRadius: 12 }}
  >
    {children}
  </div>
);

export default PortfolioTableShell;