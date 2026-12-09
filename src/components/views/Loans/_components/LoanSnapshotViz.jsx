import { PortfolioKpiEmptyTrack } from '@src/components/views/Borrowers/_components/PortfolioOverviewCharts/PortfolioKpiVizParts';
import { getWatchScoreColor } from '@src/components/views/Dashboard/_helpers/dashboard.consts';

export const LoanSnapshotPrincipalViz = ({ fillPct, hasOriginal }) => {
  if (!hasOriginal || fillPct == null) {
    return <PortfolioKpiEmptyTrack />;
  }
  return (
    <div className="loan-snapshot-track loan-snapshot-track--fill" aria-hidden>
      <div
        className="loan-snapshot-track__fill loan-snapshot-track__fill--primary"
        style={{ width: `${fillPct}%` }}
      />
    </div>
  );
};

export const LoanSnapshotWatchViz = ({ score }) => {
  if (score == null) {
    return <PortfolioKpiEmptyTrack />;
  }
  const active = Math.round(Number(score));
  return (
    <div className="loan-snapshot-watch-scale" aria-hidden>
      {[1, 2, 3, 4, 5].map((rating) => (
        <span
          key={rating}
          className={`loan-snapshot-watch-scale__seg${
            rating === active ? ' loan-snapshot-watch-scale__seg--active' : ''
          }`}
          style={{ backgroundColor: getWatchScoreColor(rating) }}
        />
      ))}
    </div>
  );
};

export const LoanSnapshotTermViz = ({ fillPct }) => {
  if (fillPct == null) {
    return <PortfolioKpiEmptyTrack />;
  }
  return (
    <div className="loan-snapshot-track loan-snapshot-track--fill" aria-hidden>
      <div
        className="loan-snapshot-track__fill loan-snapshot-track__fill--neutral"
        style={{ width: `${fillPct}%` }}
      />
    </div>
  );
};

export const LoanSnapshotFinancialsViz = ({ overdue }) => (
  <div
    className={`loan-snapshot-track loan-snapshot-track--single${
      overdue ? ' loan-snapshot-track--danger' : ''
    }`}
    aria-hidden
  />
);