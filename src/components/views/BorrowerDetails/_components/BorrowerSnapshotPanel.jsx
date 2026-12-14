import MetricCard from '@src/components/global/MetricCard';
import { $borrower } from '@src/consts/consts';
import { PortfolioKpiEmptyTrack } from '@src/components/views/Borrowers/_components/PortfolioOverviewCharts/PortfolioKpiVizParts';
import {
  buildBorrowerSnapshotModel,
  getRiskSegmentTone,
} from '../_helpers/borrowerSnapshot.helpers';
import BorrowerSnapshotMobile from './BorrowerSnapshotMobile';

const RISK_RATING_SEGMENTS = 5;

const RiskSegments = ({ activeRating }) => {
  if (activeRating == null) return null;
  return (
    <div className="borrower-snapshot-viz borrower-snapshot-viz--risk" aria-hidden>
      {Array.from({ length: RISK_RATING_SEGMENTS }, (_, i) => {
        const index = i + 1;
        const isActive = index === activeRating;
        const tone = getRiskSegmentTone(index);
        return (
          <span
            key={index}
            className={`borrower-snapshot-viz__risk-seg borrower-snapshot-viz__risk-seg--${tone}${
              isActive ? ' borrower-snapshot-viz__risk-seg--active' : ''
            }`}
          />
        );
      })}
    </div>
  );
};

const ComplianceSegments = ({ states = [] }) => (
  <div className="borrower-snapshot-viz borrower-snapshot-viz--compliance" aria-hidden>
    {states.map((state, i) => (
      <span
        key={`compliance-seg-${i}`}
        className={`borrower-snapshot-viz__compliance-seg borrower-snapshot-viz__compliance-seg--${state}`}
      />
    ))}
  </div>
);

const RiskRatingValue = ({ risk }) => {
  if (risk.numeric != null) {
    return (
      <span className="borrower-snapshot-metric__value--risk d-inline-flex align-items-baseline flex-wrap">
        <span className="borrower-snapshot-metric__value-num">{risk.numeric}</span>
        {risk.word ? (
          <span
            className={`borrower-snapshot-metric__value-tag borrower-snapshot-metric__value-tag--${
              risk.numeric >= 5 ? 'high' : risk.numeric >= 4 ? 'medium' : 'low'
            }`}
          >
            {risk.word}
          </span>
        ) : null}
      </span>
    );
  }
  return risk.raw || '—';
};

const ComplianceValue = ({ compliance }) => (
  <span className="borrower-snapshot-metric__value--compliance d-inline-flex align-items-baseline">
    <span className="borrower-snapshot-metric__value-num">{compliance.completeCount}</span>
    <span className="borrower-snapshot-metric__value-suffix">
      of
      {' '}
      {compliance.totalCount}
    </span>
  </span>
);

const BorrowerSnapshotPanel = () => {
  const borrower = $borrower.value?.borrower;
  const model = buildBorrowerSnapshotModel(borrower);
  if (!borrower || !model) return null;

  const complianceWarn = model.compliance.meta.toLowerCase().includes('due');

  return (
    <>
    <BorrowerSnapshotMobile />
    <div className="d-none d-md-block mb-8">
    <div className="portfolio-kpi-grid portfolio-kpi-grid--cols-5">
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Outstanding"
          value={model.outstanding}
          chart={model.paydown ? (
            <div className="borrower-snapshot-viz borrower-snapshot-viz--progress">
              <div
                className="borrower-snapshot-viz__fill borrower-snapshot-viz__fill--primary"
                style={{ width: `${model.paydown.paidPct}%` }}
              />
            </div>
          ) : (
            <PortfolioKpiEmptyTrack />
          )}
          contextLine={model.paydown?.meta ?? '\u00a0'}
        />
      </div>

      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Risk rating"
          value={<RiskRatingValue risk={model.risk} />}
          chart={model.risk.numeric != null ? (
            <RiskSegments activeRating={model.risk.numeric} />
          ) : (
            <PortfolioKpiEmptyTrack />
          )}
        />
      </div>

      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="DSCR"
          value={model.dscr?.value ?? '—'}
          chart={model.dscr ? (
            <div className="borrower-snapshot-viz borrower-snapshot-viz--dscr">
              <div
                className="borrower-snapshot-viz__fill borrower-snapshot-viz__fill--success"
                style={{ width: `${model.dscr.fillPct}%` }}
              />
              {model.dscr.markerPct != null ? (
                <span
                  className="borrower-snapshot-viz__marker"
                  style={{ left: `${model.dscr.markerPct}%` }}
                />
              ) : null}
            </div>
          ) : (
            <PortfolioKpiEmptyTrack />
          )}
          contextLine={model.dscr?.meta ?? '\u00a0'}
        />
      </div>

      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Next maturity"
          valueVariant="date"
          value={model.maturity.headline || '—'}
          chart={model.maturity.date ? (
            <div className="borrower-snapshot-viz borrower-snapshot-viz--timeline">
              <div
                className="borrower-snapshot-viz__fill borrower-snapshot-viz__fill--neutral"
                style={{ width: `${model.maturity.timelinePct}%` }}
              />
            </div>
          ) : (
            <PortfolioKpiEmptyTrack />
          )}
          contextLine={model.maturity.meta || '\u00a0'}
        />
      </div>

      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Compliance"
          value={<ComplianceValue compliance={model.compliance} />}
          chart={<ComplianceSegments states={model.compliance.segmentStates} />}
          contextContent={(
            <span className={complianceWarn ? 'metric-card__context--warn' : undefined}>
              {model.compliance.meta}
            </span>
          )}
        />
      </div>
    </div>
    </div>
    </>
  );
};

export default BorrowerSnapshotPanel;