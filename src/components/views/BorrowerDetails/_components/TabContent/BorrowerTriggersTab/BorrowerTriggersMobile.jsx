import { Alert } from 'react-bootstrap';

const TriggerChangePill = ({ change }) => {
  if (change == null) return <span className="text-muted">—</span>;
  const tone = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
  const arrow = change > 0 ? '↑' : change < 0 ? '↓' : '';
  return (
    <span className={`borrower-trigger-change borrower-trigger-change--${tone}`}>
      {arrow}
      {' '}
      {Math.abs(change).toFixed(1)}
      %
    </span>
  );
};

const BorrowerTriggersMobile = ({
  metrics,
  periodMismatch,
  mismatchMessage,
}) => (
  <section className="borrower-triggers-mobile d-md-none" aria-label="Trigger analysis">
    <div className="borrower-triggers-mobile__card">
      <header className="borrower-triggers-mobile__header">
        <h2 className="borrower-triggers-mobile__title">Trigger analysis</h2>
        <p className="borrower-triggers-mobile__subtitle mb-0">Change from previous period</p>
      </header>

      {periodMismatch && mismatchMessage ? (
        <Alert variant="warning" className="borrower-triggers-mobile__alert mb-0">
          {mismatchMessage}
        </Alert>
      ) : null}

      <ul className="borrower-triggers-mobile__list list-unstyled mb-0">
        {metrics.map((row) => (
          <li key={row.metric} className="borrower-triggers-mobile__item">
            <div className="borrower-triggers-mobile__row">
              <div className="borrower-triggers-mobile__main">
                <div className="borrower-triggers-mobile__metric">{row.metric}</div>
                <div className="borrower-triggers-mobile__values">
                  <span className="borrower-triggers-mobile__previous">{row.previousText}</span>
                  <span className="borrower-triggers-mobile__arrow" aria-hidden>→</span>
                  <span className="borrower-triggers-mobile__current">{row.currentText}</span>
                </div>
              </div>
              <div className="borrower-triggers-mobile__change">
                <TriggerChangePill change={row.change} />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export default BorrowerTriggersMobile;