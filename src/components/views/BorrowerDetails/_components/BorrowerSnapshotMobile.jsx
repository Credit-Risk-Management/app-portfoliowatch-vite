import { $borrower } from '@src/consts/consts';
import { buildBorrowerSnapshotModel } from '../_helpers/borrowerSnapshot.helpers';

const riskPillClass = (numeric) => {
  if (numeric == null) return 'borrower-status-pill--muted';
  if (numeric >= 5) return 'borrower-status-pill--danger';
  if (numeric >= 4) return 'borrower-status-pill--warning';
  return 'borrower-status-pill--success';
};

const BorrowerSnapshotMobile = () => {
  const borrower = $borrower.value?.borrower;
  const model = buildBorrowerSnapshotModel(borrower);
  if (!borrower || !model) return null;

  const complianceWarn = model.compliance.meta.toLowerCase().includes('due');
  const riskLabel = model.risk.word || (model.risk.numeric != null ? String(model.risk.numeric) : null);
  const activeLoanCount = borrower?.loans?.length ?? 0;

  return (
    <div className="borrower-snapshot-mobile d-md-none mb-12">
      <div className="borrower-snapshot-mobile__grid">
        <article className="borrower-snapshot-mobile__card">
          <span className="borrower-snapshot-mobile__label">Outstanding</span>
          <span className="borrower-snapshot-mobile__value">{model.outstanding}</span>
        </article>

        <article className="borrower-snapshot-mobile__card">
          <span className="borrower-snapshot-mobile__label">Risk rating</span>
          <div className="borrower-snapshot-mobile__value-row">
            {riskLabel ? (
              <span className={`borrower-status-pill ${riskPillClass(model.risk.numeric)}`}>
                {riskLabel}
              </span>
            ) : (
              <span className="borrower-snapshot-mobile__value">—</span>
            )}
          </div>
        </article>

        <article className="borrower-snapshot-mobile__card">
          <span className="borrower-snapshot-mobile__label">Next maturity</span>
          <span className="borrower-snapshot-mobile__value borrower-snapshot-mobile__value--date">
            {model.maturity.headline || '—'}
          </span>
        </article>

        <article className="borrower-snapshot-mobile__card">
          <span className="borrower-snapshot-mobile__label">Compliance</span>
          <div className="borrower-snapshot-mobile__value-row">
            {complianceWarn ? (
              <span className="borrower-status-pill borrower-status-pill--warning">
                {model.compliance.meta}
              </span>
            ) : (
              <span className="borrower-status-pill borrower-status-pill--success">All current</span>
            )}
          </div>
        </article>
      </div>

      <article className="borrower-snapshot-mobile__card borrower-snapshot-mobile__card--wide">
        <span className="borrower-snapshot-mobile__label">Active loans</span>
        <span className="borrower-snapshot-mobile__value borrower-snapshot-mobile__value--trailing">
          {activeLoanCount}
        </span>
      </article>
    </div>
  );
};

export default BorrowerSnapshotMobile;