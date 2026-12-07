import { formatCurrency } from '@src/utils/formatCurrency';

const WATCH_PRINCIPAL_BUCKETS = [
  { key: 'low', label: 'Low', scores: [1, 2], barClass: 'reports-watch-chart__bar--low' },
  { key: 'typical', label: 'Typical', scores: [3], barClass: 'reports-watch-chart__bar--typical' },
  { key: 'watch', label: 'Watch (4–5)', scores: [4, 5], barClass: 'reports-watch-chart__bar--watch' },
];

const principalForLoan = (loan) => Number(loan.principalAmount) || 0;

const LoanChart = ({ loans = [], className = '' }) => {
  const list = Array.isArray(loans) ? loans : [];
  const bucketTotals = WATCH_PRINCIPAL_BUCKETS.map((bucket) => {
    const principal = list
      .filter((loan) => bucket.scores.includes(Number(loan.watchScore ?? loan.currentWatchScore)))
      .reduce((sum, loan) => sum + principalForLoan(loan), 0);
    return { ...bucket, principal };
  });

  const maxPrincipal = Math.max(...bucketTotals.map((b) => b.principal), 1);

  return (
    <div className={`reports-watch-chart ${className}`.trim()}>
      <div className="reports-watch-chart__title mb-12">Principal by WATCH score</div>
      <div className="reports-watch-chart__rows">
        {bucketTotals.map((bucket) => {
          const widthPct = maxPrincipal > 0 ? (bucket.principal / maxPrincipal) * 100 : 0;
          return (
            <div key={bucket.key} className="reports-watch-chart__row">
              <div className="reports-watch-chart__label text-nowrap">{bucket.label}</div>
              <div className="reports-watch-chart__track">
                <div
                  className={`reports-watch-chart__bar ${bucket.barClass}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
              <div className="reports-watch-chart__amount portfolio-table-numeric text-nowrap">
                {formatCurrency(bucket.principal)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default LoanChart;