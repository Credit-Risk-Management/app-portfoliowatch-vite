import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import { hasMaturityBalances } from '../../_helpers/portfolioOverview.helpers';
import { PortfolioKpiEmptyTrack } from './PortfolioKpiVizParts';

const tooltipFormatter = (value) => [
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value),
  'Maturing',
];

const MaturityBalanceChart = ({
  schedule = [],
  activeMonthKey = '',
  onSelectMonth,
  isLoading = false,
}) => {
  const hasData = schedule.length > 0 && hasMaturityBalances(schedule);

  if (!hasData) {
    return (
      <div className="portfolio-kpi-viz portfolio-maturity-chart portfolio-maturity-chart--empty">
        <PortfolioKpiEmptyTrack loading={isLoading} />
      </div>
    );
  }

  return (
    <div className="portfolio-kpi-viz portfolio-maturity-chart">
      <div className="portfolio-maturity-chart__plot">
        <ResponsiveContainer width="100%" height={48}>
          <BarChart data={schedule} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
            <XAxis dataKey="label" hide />
            <Tooltip
              formatter={tooltipFormatter}
              labelFormatter={(label) => label}
              cursor={{ fill: 'rgba(160, 124, 240, 0.12)' }}
            />
            <Bar
              dataKey="balance"
              radius={[3, 3, 0, 0]}
              maxBarSize={14}
              onClick={(entry) => {
                const monthKey = entry?.payload?.monthKey ?? entry?.monthKey;
                if (!onSelectMonth || !monthKey) return;
                onSelectMonth(activeMonthKey === monthKey ? '' : monthKey);
              }}
            >
              {schedule.map((entry) => {
                const isActive = activeMonthKey === entry.monthKey;
                return (
                  <Cell
                    key={entry.monthKey}
                    className="portfolio-maturity-chart__bar"
                    fill="rgba(160, 124, 240, 0.55)"
                    stroke={isActive ? '#6d54a3' : 'transparent'}
                    strokeWidth={isActive ? 2 : 0}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="portfolio-maturity-chart__axis" aria-hidden>
        <span>{schedule[0]?.label}</span>
        <span>{schedule[schedule.length - 1]?.label}</span>
      </div>
    </div>
  );
};

export default MaturityBalanceChart;