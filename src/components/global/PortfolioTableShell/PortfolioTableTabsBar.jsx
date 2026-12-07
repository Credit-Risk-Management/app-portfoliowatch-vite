/**
 * Top row inside a portfolio table card: segment tabs (left) and search/filter (right).
 */
const PortfolioTableTabsBar = ({ leading, trailing, className = '' }) => (
  <div
    className={`borrower-list-tabs-bar d-flex align-items-stretch justify-content-between gap-8 ${className}`.trim()}
  >
    <div className="flex-grow-1 min-w-0">{leading}</div>
    {trailing ? (
      <div className="borrower-list-tabs-bar__actions">{trailing}</div>
    ) : null}
  </div>
);

export default PortfolioTableTabsBar;