import { $loan } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { $loanDetailCollateral } from '../../_helpers/loans.consts';
import {
  buildLoanCollateralViewModel,
  formatLoanCoverageRatioPlain,
} from '../../_helpers/loanCollateral.helpers';

const formatLiensSubtitle = (value, liens) => (
  <>
    Value
    {' '}
    {formatCurrency(value)}
    {' '}
    · Liens
    {' '}
    {formatCurrency(liens)}
  </>
);

const LoanCollateralMobile = () => {
  const loan = $loan.value?.loan;
  const model = buildLoanCollateralViewModel(loan, $loanDetailCollateral.value);

  if (!model.hasData) {
    return (
      <section className="loan-collateral-mobile d-md-none" aria-label="Collateral">
        <p className="loan-collateral-mobile__empty text-muted mb-0">
          No collateral values submitted yet. Use
          {' '}
          <strong>Update collateral value</strong>
          {' '}
          in the header to add collateral.
        </p>
      </section>
    );
  }

  const { items, asOfLabel, totalNetValue, coverage, coverageBelowOne } = model;

  return (
    <section className="loan-collateral-mobile d-md-none" aria-label="Collateral">
      <div className="loan-collateral-mobile__kpis">
        <article className="loan-collateral-mobile__kpi-card">
          <span className="loan-collateral-mobile__kpi-label">Total net value</span>
          <span className="loan-collateral-mobile__kpi-value">{formatCurrency(totalNetValue)}</span>
          {asOfLabel ? (
            <span className="loan-collateral-mobile__kpi-context">
              As of
              {' '}
              {asOfLabel}
            </span>
          ) : null}
        </article>
        <article className="loan-collateral-mobile__kpi-card">
          <span className="loan-collateral-mobile__kpi-label">Coverage ratio</span>
          <span
            className={[
              'loan-collateral-mobile__kpi-value',
              coverageBelowOne ? 'loan-collateral-mobile__kpi-value--warning' : '',
            ].filter(Boolean).join(' ')}
          >
            {formatLoanCoverageRatioPlain(coverage)}
          </span>
        </article>
      </div>

      <article className="loan-collateral-mobile__list-card portfolio-surface-card bg-white">
        <header className="loan-collateral-mobile__list-header">
          <span className="loan-collateral-mobile__list-title">
            Valuation
            {asOfLabel ? ` · ${asOfLabel}` : ''}
          </span>
          <span className="loan-collateral-mobile__list-total">{formatCurrency(totalNetValue)}</span>
        </header>

        <ul className="loan-collateral-mobile__items list-unstyled mb-0">
          {items.map((item) => (
            <li key={`${item.description}-${item.value}-${item.previousLiens}`} className="loan-collateral-mobile__item">
              <div className="loan-collateral-mobile__item-row">
                <div className="loan-collateral-mobile__item-main">
                  <div className="loan-collateral-mobile__item-name">{item.description}</div>
                  <div className="loan-collateral-mobile__item-meta">
                    {formatLiensSubtitle(item.value, item.previousLiens)}
                  </div>
                </div>
                <span className="loan-collateral-mobile__item-amount">
                  {formatCurrency(item.netValue)}
                </span>
              </div>
            </li>
          ))}
        </ul>

        <footer className="loan-collateral-mobile__list-footer">
          <span className="loan-collateral-mobile__footer-label">Total net value</span>
          <span className="loan-collateral-mobile__footer-value">{formatCurrency(totalNetValue)}</span>
        </footer>
      </article>
    </section>
  );
};

export default LoanCollateralMobile;