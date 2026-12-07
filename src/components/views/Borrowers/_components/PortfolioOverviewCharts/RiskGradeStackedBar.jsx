import { PortfolioKpiEmptyTrack, PortfolioKpiLegendRow } from './PortfolioKpiVizParts';

const SEGMENTS = [
  { key: 'pass', label: 'Pass', className: 'portfolio-risk-bar__seg--pass' },
  { key: 'watch', label: 'Watch', className: 'portfolio-risk-bar__seg--watch' },
  { key: 'substandard', label: 'Sub.', className: 'portfolio-risk-bar__seg--substandard' },
];

const legendItemsEmpty = () => SEGMENTS.map(({ key, label, className }) => ({
  key,
  label,
  swatchClass: className,
  value: null,
}));

const RiskGradeStackedBar = ({
  distribution,
  activeGrade = '',
  onSelectGrade,
  isLoading = false,
}) => {
  const total = SEGMENTS.reduce(
    (sum, { key }) => sum + (distribution?.[key]?.count ?? 0),
    0,
  ) + (distribution?.unknown?.count ?? 0);

  if (!distribution || total <= 0) {
    return (
      <div className="portfolio-kpi-viz">
        <PortfolioKpiEmptyTrack loading={isLoading} />
        <PortfolioKpiLegendRow items={legendItemsEmpty()} />
      </div>
    );
  }

  const widthFor = (key) => {
    const count = (distribution[key]?.count ?? 0)
      + (key === 'pass' ? (distribution.unknown?.count ?? 0) : 0);
    return (count / total) * 100;
  };

  const toggleGrade = (grade) => {
    if (!onSelectGrade) return;
    onSelectGrade(activeGrade === grade ? '' : grade);
  };

  const legendItems = SEGMENTS.map(({ key, label, className }) => ({
    key,
    label,
    swatchClass: className,
    value: distribution[key]?.count ?? 0,
  }));

  return (
    <div className="portfolio-kpi-viz">
      <div className="portfolio-risk-bar" role="group" aria-label="Borrowers by risk grade">
        {SEGMENTS.map(({ key, className }) => {
          const width = widthFor(key);
          if (width <= 0) return null;
          const isActive = activeGrade === key;
          return (
            <button
              key={key}
              type="button"
              className={`portfolio-risk-bar__seg ${className}${isActive ? ' is-active' : ''}`}
              style={{ width: `${width}%` }}
              aria-pressed={isActive}
              onClick={() => toggleGrade(key)}
            >
              <span className="visually-hidden">{key}</span>
            </button>
          );
        })}
      </div>
      <PortfolioKpiLegendRow
        items={legendItems}
        interactive
        activeKey={activeGrade}
        onSelect={toggleGrade}
      />
    </div>
  );
};

export default RiskGradeStackedBar;