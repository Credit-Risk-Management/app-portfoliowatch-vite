import { Card } from 'react-bootstrap';

const MetricCard = ({
  title,
  value,
  subtitle,
  subtitleContent = null,
  contextLine = null,
  contextContent = null,
  subtitleClassName = '',
  chart = null,
  SubComponent = () => null,
  onClick,
  variant = 'primary',
  tone = 'light',
  accent = 'default',
  layout = 'default',
  valueVariant = 'default',
}) => {
  const isPortfolioLayout = layout === 'portfolio';

  const cardClassName = tone === 'light'
    ? `metric-card portfolio-surface-card${isPortfolioLayout ? ' metric-card--stretch h-100' : ''}${accent === 'danger' ? ' metric-card--danger' : ' metric-card--default'}`
    : `border border-${variant}-300 bg-${variant}-500`;

  const titleClassName = tone === 'light'
    ? `metric-card__title${accent === 'danger' ? ' metric-card__title--danger' : ''}`
    : 'mb-8 lead';
  const valueClassName = tone === 'light'
    ? `metric-card__value mb-0${valueVariant === 'date' ? ' metric-card__value--date' : ''}${accent === 'danger' ? ' metric-card__value--danger' : ''}`
    : 'mb-0';

  const portfolioContext = contextContent ?? contextLine;
  const legacyContext = subtitleContent ?? subtitle;

  const contextClassName = tone === 'light'
    ? [
      isPortfolioLayout ? 'metric-card__context' : 'metric-card__subtitle',
      'mb-0',
      accent === 'danger' && isPortfolioLayout ? 'metric-card__context--danger' : '',
      accent === 'danger' && !isPortfolioLayout ? 'metric-card__subtitle--danger' : '',
      isPortfolioLayout && !portfolioContext ? 'metric-card__context--placeholder' : '',
      subtitleClassName,
    ].filter(Boolean).join(' ')
    : subtitleClassName;

  const bodyClassName = tone === 'light'
    ? `metric-card__body${isPortfolioLayout ? ' metric-card__body--portfolio' : ''}`
    : 'pt-24 pb-24 px-24 px-md-32';

  return (
    <Card onClick={onClick} className={cardClassName} style={onClick ? { cursor: 'pointer' } : undefined}>
      <Card.Body className={bodyClassName}>
        <div className={titleClassName}>{title}</div>
        <div className={valueClassName}>{value}</div>
        {isPortfolioLayout ? (
          <div className="metric-card__chart">{chart}</div>
        ) : (
          chart ? <div className="metric-card__chart">{chart}</div> : null
        )}
        {isPortfolioLayout ? (
          <div className={contextClassName}>
            {portfolioContext ?? '\u00a0'}
          </div>
        ) : null}
        {!isPortfolioLayout && legacyContext ? (
          <div className={contextClassName}>{legacyContext}</div>
        ) : null}
        <SubComponent />
      </Card.Body>
    </Card>
  );
};

export default MetricCard;