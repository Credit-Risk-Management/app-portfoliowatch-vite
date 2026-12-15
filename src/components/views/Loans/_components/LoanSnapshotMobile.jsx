import { $loan, WATCH_SCORE_OPTIONS } from '@src/consts/consts';
import { buildLoanSnapshotModel } from '../_helpers/loanDetail.helpers';

const LoanSnapshotMobile = () => {
  const loan = $loan.value?.loan;
  if (!loan) return null;

  const watchScoreOption = WATCH_SCORE_OPTIONS[loan.watchScore] || WATCH_SCORE_OPTIONS.null;
  const model = buildLoanSnapshotModel(loan, watchScoreOption);
  if (!model) return null;

  const { principal, watch, interest, maturity, financialsDue } = model;

  return (
    <div className="loan-snapshot-mobile d-md-none mb-8">
      <div className="loan-snapshot-mobile__grid">
        <article className="loan-snapshot-mobile__card">
          <span className="loan-snapshot-mobile__label">Principal balance</span>
          <span className="loan-snapshot-mobile__value">{principal.headline}</span>
        </article>

        <article className="loan-snapshot-mobile__card">
          <span className="loan-snapshot-mobile__label">WATCH score</span>
          <div className="loan-snapshot-mobile__value-row">
            <span className="loan-snapshot-mobile__value">
              {watch.score ?? '—'}
            </span>
            {watch.word ? (
              <span className="loan-snapshot-mobile__value-suffix">
                (
                {watch.word}
                )
              </span>
            ) : null}
          </div>
        </article>

        <article className="loan-snapshot-mobile__card">
          <span className="loan-snapshot-mobile__label">Interest rate</span>
          <span className="loan-snapshot-mobile__value">{interest.headline}</span>
        </article>

        <article className="loan-snapshot-mobile__card">
          <span className="loan-snapshot-mobile__label">Maturity</span>
          <span className="loan-snapshot-mobile__value loan-snapshot-mobile__value--date">
            {maturity.headline || '—'}
          </span>
        </article>
      </div>

      <article className="loan-snapshot-mobile__card loan-snapshot-mobile__card--wide">
        <span className="loan-snapshot-mobile__label">Next financials due</span>
        <div className="loan-snapshot-mobile__wide-trailing">
          <span
            className={[
              'loan-snapshot-mobile__value',
              'loan-snapshot-mobile__value--date',
              financialsDue.overdue ? 'loan-snapshot-mobile__value--danger' : '',
            ].filter(Boolean).join(' ')}
          >
            {financialsDue.headline || '—'}
          </span>
          {financialsDue.overdue ? (
            <span className="loan-snapshot-overdue-pill">Overdue</span>
          ) : null}
        </div>
      </article>
    </div>
  );
};

export default LoanSnapshotMobile;