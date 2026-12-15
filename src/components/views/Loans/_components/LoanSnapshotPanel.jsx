import MetricCard from '@src/components/global/MetricCard';
import { $loan, WATCH_SCORE_OPTIONS } from '@src/consts/consts';
import { PortfolioKpiEmptyTrack } from '@src/components/views/Borrowers/_components/PortfolioOverviewCharts/PortfolioKpiVizParts';
import { buildLoanSnapshotModel } from '../_helpers/loanDetail.helpers';
import {
  LoanSnapshotFinancialsViz,
  LoanSnapshotPrincipalViz,
  LoanSnapshotTermViz,
  LoanSnapshotWatchViz,
} from './LoanSnapshotViz';
import LoanSnapshotMobile from './LoanSnapshotMobile';

const LoanSnapshotWatchValue = ({ score, word }) => {
  if (score == null) return '—';
  return (
    <span className="loan-snapshot-watch-value">
      <span className="loan-snapshot-watch-value__num">{score}</span>
      {word ? (
        <span className="loan-snapshot-watch-value__word">{word}</span>
      ) : null}
    </span>
  );
};

const LoanSnapshotPanel = () => {
  const loan = $loan.value?.loan;
  if (!loan) return null;

  const watchScoreOption = WATCH_SCORE_OPTIONS[loan.watchScore] || WATCH_SCORE_OPTIONS.null;
  const model = buildLoanSnapshotModel(loan, watchScoreOption);
  if (!model) return null;

  return (
    <>
    <LoanSnapshotMobile />
    <div className="portfolio-kpi-grid portfolio-kpi-grid--cols-5 loan-snapshot-panel mb-8 d-none d-md-grid">
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Principal balance"
          value={model.principal.headline}
          chart={(
            <LoanSnapshotPrincipalViz
              fillPct={model.principal.paydownFillPct}
              hasOriginal={model.principal.hasOriginal}
            />
          )}
          contextLine={model.principal.meta}
        />
      </div>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="WATCH score"
          value={(
            <LoanSnapshotWatchValue
              score={model.watch.score}
              word={model.watch.word}
            />
          )}
          chart={<LoanSnapshotWatchViz score={model.watch.score} />}
          contextLine={model.watch.meta}
        />
      </div>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Interest rate"
          value={model.interest.headline}
          chart={<PortfolioKpiEmptyTrack />}
          contextLine={model.interest.meta}
        />
      </div>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Maturity"
          valueVariant="date"
          value={model.maturity.headline || '—'}
          chart={(
            <LoanSnapshotTermViz fillPct={model.maturity.termElapsedPct} />
          )}
          contextLine={model.maturity.meta}
        />
      </div>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Next financials due"
          valueVariant="date"
          value={(
            <span className={model.financialsDue.overdue ? 'loan-snapshot-value--danger' : undefined}>
              {model.financialsDue.headline || '—'}
            </span>
          )}
          chart={(
            <LoanSnapshotFinancialsViz overdue={model.financialsDue.overdue} />
          )}
          contextContent={model.financialsDue.overdue ? (
            <span className="loan-snapshot-overdue-pill">Overdue</span>
          ) : (
            '\u00a0'
          )}
        />
      </div>
    </div>
    </>
  );
};

export default LoanSnapshotPanel;