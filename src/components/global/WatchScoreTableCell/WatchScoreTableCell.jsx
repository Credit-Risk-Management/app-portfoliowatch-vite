import {
  getLoansTableWatchScoreClassName,
  getWatchScoreTableCellParts,
} from '@src/components/views/Loans/_helpers/loans.helpers';

/**
 * Standard WATCH score cell for any SignalTable (loans, guarantors, reports, …).
 */
const WatchScoreTableCell = ({ watchScore }) => {
  const parts = getWatchScoreTableCellParts(watchScore);
  const className = `${getLoansTableWatchScoreClassName(watchScore)} text-nowrap`;

  if (!parts) {
    return <span className={className}>—</span>;
  }

  return (
    <span className={className}>
      <span className="loans-table-watch-score__num">{parts.score}</span>
      <span className="loans-table-watch-score__label">{parts.label}</span>
    </span>
  );
};

export default WatchScoreTableCell;