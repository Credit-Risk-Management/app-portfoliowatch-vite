/**
 * Flat bordered surface for list tables (Borrowers, Loans, Managers).
 * Pair with embedded SignalTable and optional tabs/toolbar children.
 */
const PortfolioTableShell = ({ className = '', flush = false, children }) => (
  <div
    className={[
      'portfolio-table-shell portfolio-surface-card bg-white overflow-hidden',
      flush ? 'portfolio-table-shell--flush mb-0' : 'mb-4',
      className,
    ].filter(Boolean).join(' ')}
    style={flush ? undefined : { borderRadius: 12 }}
  >
    {children}
  </div>
);

export default PortfolioTableShell;