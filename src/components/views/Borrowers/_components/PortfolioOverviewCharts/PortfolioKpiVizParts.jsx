export const PortfolioKpiEmptyTrack = ({ loading = false }) => (
  <div
    className={`portfolio-kpi-track portfolio-kpi-track--empty${loading ? ' portfolio-kpi-track--loading' : ''}`}
    role="presentation"
  />
);

export const PortfolioKpiLegendRow = ({
  items = [],
  interactive = false,
  activeKey = '',
  onSelect,
}) => (
  <div className={`portfolio-kpi-viz__legend portfolio-kpi-viz__legend--single-line${interactive ? ' portfolio-kpi-viz__legend--interactive' : ''}`}>
    {items.map(({
      key, label, swatchClass, value,
    }) => {
      const content = (
        <>
          <span className={`portfolio-kpi-viz__swatch ${swatchClass}`} aria-hidden />
          {label}
          {' '}
          <span className={value == null ? 'text-muted' : 'fw-semibold text-dark'}>
            {value == null ? '—' : value}
          </span>
        </>
      );

      if (!interactive || !onSelect) {
        return (
          <span key={key} className="portfolio-kpi-viz__legend-item">
            {content}
          </span>
        );
      }

      return (
        <button
          key={key}
          type="button"
          className={`portfolio-kpi-viz__legend-btn${activeKey === key ? ' is-active' : ''}`}
          onClick={() => onSelect(activeKey === key ? '' : key)}
        >
          {content}
        </button>
      );
    })}
  </div>
);