const BorrowerTabPanelHeader = ({
  title,
  count = null,
  meta = null,
  action = null,
  className = '',
}) => (
  <div className={`borrower-tab-panel-header ${className}`.trim()}>
    <div className="borrower-tab-panel-header__row">
      <div className="borrower-tab-panel-header__title-wrap">
        <h2 className="borrower-tab-panel-header__title">{title}</h2>
        {count != null ? (
          <span className="borrower-tab-panel-header__count">{count}</span>
        ) : null}
      </div>
      {meta ? <div className="borrower-tab-panel-header__meta">{meta}</div> : null}
      {action ? <div className="borrower-tab-panel-header__action">{action}</div> : null}
    </div>
    <hr className="borrower-tab-panel-header__divider" aria-hidden />
  </div>
);

export default BorrowerTabPanelHeader;