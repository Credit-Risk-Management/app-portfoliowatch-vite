import { useState } from 'react';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import MetricCard from '@src/components/global/MetricCard';
import { formatCompactCurrency } from '@src/utils/formatCompactCurrency';
import { $dashboard, $borrowersFilter } from '@src/signals';
import { loadDashboardData } from '@src/components/views/Dashboard/_helpers/dashboard.resolvers';
import { syncBorrowersListUrl } from '../_helpers/borrowers.events';
import {
  buildMaturityContextLine,
  buildNeedsAttentionBreakdown,
  sumMaturitySchedule,
} from '../_helpers/portfolioOverview.helpers';
import PortfolioMixStackedBar from './PortfolioOverviewCharts/PortfolioMixStackedBar';
import RiskGradeStackedBar from './PortfolioOverviewCharts/RiskGradeStackedBar';
import MaturityBalanceChart from './PortfolioOverviewCharts/MaturityBalanceChart';
import { PortfolioKpiEmptyTrack } from './PortfolioOverviewCharts/PortfolioKpiVizParts';

const NeedsAttentionContext = ({ breakdown }) => {
  if (breakdown.total === 0) {
    return (
      <>
        <div className="metric-card__all-clear">All clear</div>
        <div className="metric-card__context-sub">No overdue docs or past dues</div>
      </>
    );
  }

  return (
    <ul className="metric-card__detail-list mb-0">
      {breakdown.docs > 0 ? (
        <li>
          {breakdown.docs}
          {' '}
          docs overdue
        </li>
      ) : null}
      {breakdown.pastDue > 0 ? (
        <li>
          {breakdown.pastDue}
          {' '}
          past due
        </li>
      ) : null}
      {breakdown.downgraded > 0 ? (
        <li>
          {breakdown.downgraded}
          {' '}
          downgraded this qtr
        </li>
      ) : null}
    </ul>
  );
};

const PortfolioOverview = ({ setSearchParams }) => {
  const [metricsReady, setMetricsReady] = useState(0);

  useEffectAsync(async () => {
    await loadDashboardData();
    setMetricsReady((v) => v + 1);
  }, []);

  const dashboardLoading = $dashboard.value?.isLoading;
  const metrics = $dashboard.value?.metrics || {};
  const chartLoading = Boolean(dashboardLoading);
  const maturitySchedule = metrics.maturityScheduleByMonth ?? [];
  const maturingTotal = sumMaturitySchedule(maturitySchedule);
  const needsAttentionBreakdown = buildNeedsAttentionBreakdown({
    overdueDocsCount: metrics.overdueDocsCount,
    pastDueLoansCount: metrics.pastDueLoansCount,
    downgradedThisQuarterCount: metrics.downgradedThisQuarterCount,
  });
  const needsAttention = needsAttentionBreakdown.total > 0;
  const activeRiskGrade = $borrowersFilter.value?.riskGrade || '';
  const activeMaturityMonth = $borrowersFilter.value?.maturityMonth || '';
  const maturityContextLine = buildMaturityContextLine(maturitySchedule, {
    isLoading: chartLoading,
  });

  const applyPortfolioFilter = (patch) => {
    syncBorrowersListUrl(setSearchParams, {
      ...patch,
      page: 1,
      listSegment: 'all',
    });
  };

  const handleRiskGrade = (grade) => {
    applyPortfolioFilter({
      riskGrade: grade || '',
      maturityMonth: grade ? '' : activeMaturityMonth,
    });
  };

  const handleMaturityMonth = (monthKey) => {
    applyPortfolioFilter({
      maturityMonth: monthKey || '',
      riskGrade: monthKey ? '' : activeRiskGrade,
    });
  };

  const borrowerCount = metrics.totalBorrowers ?? '—';

  return (
    <>
    <div className="borrowers-mobile-stats d-md-none mb-12" data-metrics-rev={metricsReady}>
      <div className="borrowers-mobile-stats__grid">
        <article className="borrowers-mobile-stats__card">
          <span className="borrowers-mobile-stats__label">Portfolio value</span>
          <span className="borrowers-mobile-stats__value">
            {formatCompactCurrency(metrics.portfolioValue)}
          </span>
        </article>
        <article className="borrowers-mobile-stats__card">
          <span className="borrowers-mobile-stats__label">Borrowers</span>
          <span className="borrowers-mobile-stats__value">{borrowerCount}</span>
        </article>
        <article className="borrowers-mobile-stats__card">
          <span className="borrowers-mobile-stats__label">Maturing 12 mo</span>
          <span className="borrowers-mobile-stats__value">
            {formatCompactCurrency(maturingTotal)}
          </span>
        </article>
        <article className="borrowers-mobile-stats__card">
          <span className="borrowers-mobile-stats__label">Needs attention</span>
          <span className="borrowers-mobile-stats__value">{needsAttentionBreakdown.total}</span>
        </article>
      </div>
    </div>
    <div className="d-none d-md-block mb-12">
    <div className="portfolio-kpi-grid" data-metrics-rev={metricsReady}>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Portfolio value"
          value={formatCompactCurrency(metrics.portfolioValue)}
          chart={(
            <PortfolioMixStackedBar
              portfolioMix={metrics.portfolioMix}
              isLoading={chartLoading}
            />
          )}
          tone="light"
        />
      </div>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Risk distribution"
          value={metrics.totalBorrowers ?? '—'}
          chart={(
            <RiskGradeStackedBar
              distribution={metrics.riskGradeDistribution}
              activeGrade={activeRiskGrade}
              onSelectGrade={handleRiskGrade}
              isLoading={chartLoading}
            />
          )}
          tone="light"
        />
      </div>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Maturing next 12 mo"
          value={formatCompactCurrency(maturingTotal)}
          chart={(
            <MaturityBalanceChart
              schedule={maturitySchedule}
              activeMonthKey={activeMaturityMonth}
              onSelectMonth={handleMaturityMonth}
              isLoading={chartLoading}
            />
          )}
          contextLine={maturityContextLine}
          tone="light"
        />
      </div>
      <div className="portfolio-kpi-grid__item">
        <MetricCard
          layout="portfolio"
          title="Needs attention"
          value={needsAttentionBreakdown.total}
          chart={<PortfolioKpiEmptyTrack loading={chartLoading} />}
          contextContent={<NeedsAttentionContext breakdown={needsAttentionBreakdown} />}
          tone="light"
          accent={needsAttention ? 'danger' : 'default'}
        />
      </div>
    </div>
    </div>
    </>
  );
};

export default PortfolioOverview;