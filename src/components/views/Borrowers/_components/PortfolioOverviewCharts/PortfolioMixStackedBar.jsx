import { formatCompactCurrency } from '@src/utils/formatCompactCurrency';
import { PortfolioKpiEmptyTrack, PortfolioKpiLegendRow } from './PortfolioKpiVizParts';

const SEGMENTS = [
  { key: 'ci', label: 'C&I', className: 'portfolio-mix-bar__seg--ci', amountKey: 'ciAmount' },
  { key: 'cre', label: 'CRE', className: 'portfolio-mix-bar__seg--cre', amountKey: 'creAmount' },
  { key: 'other', label: 'Other', className: 'portfolio-mix-bar__seg--other', amountKey: 'otherAmount' },
];

const legendItemsEmpty = () => [
  { key: 'ci', label: 'C&I', swatchClass: 'portfolio-mix-bar__seg--ci', value: null },
  { key: 'cre', label: 'CRE', swatchClass: 'portfolio-mix-bar__seg--cre', value: null },
];

const PortfolioMixStackedBar = ({ portfolioMix, isLoading = false }) => {
  const total = (portfolioMix?.ciAmount ?? 0)
    + (portfolioMix?.creAmount ?? 0)
    + (portfolioMix?.otherAmount ?? 0);

  if (!portfolioMix || total <= 0) {
    return (
      <div className="portfolio-kpi-viz">
        <PortfolioKpiEmptyTrack loading={isLoading} />
        <PortfolioKpiLegendRow items={legendItemsEmpty()} />
      </div>
    );
  }

  const widths = {
    ci: ((portfolioMix.ciAmount ?? 0) / total) * 100,
    cre: ((portfolioMix.creAmount ?? 0) / total) * 100,
    other: ((portfolioMix.otherAmount ?? 0) / total) * 100,
  };

  const legendItems = SEGMENTS
    .filter(({ key }) => widths[key] > 0)
    .map(({ key, label, amountKey, className }) => ({
      key,
      label,
      swatchClass: className,
      value: formatCompactCurrency(portfolioMix[amountKey]),
    }));

  return (
    <div className="portfolio-kpi-viz">
      <div className="portfolio-mix-bar" role="img" aria-label="C&I and CRE portfolio mix">
        {SEGMENTS.map(({ key, className }) => (
          widths[key] > 0 ? (
            <span
              key={key}
              className={`portfolio-mix-bar__seg ${className}`}
              style={{ width: `${widths[key]}%` }}
            />
          ) : null
        ))}
      </div>
      <PortfolioKpiLegendRow items={legendItems} />
    </div>
  );
};

export default PortfolioMixStackedBar;