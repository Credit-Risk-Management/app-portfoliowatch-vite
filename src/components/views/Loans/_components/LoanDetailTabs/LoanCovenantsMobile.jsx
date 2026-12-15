import { $loan } from '@src/consts/consts';
import { COVENANT_YEAREND_PATH_FOOTNOTE } from '@src/components/views/BorrowerDetails/_components/TabContent/BorrowerDebtServiceTab/_helpers/debtService.helpers';
import {
  buildLoanCovenantMetricRows,
  formatCovenantMobileStatusLabel,
  mobileCovenantStatusPillClass,
} from '../../_helpers/loanCovenants.helpers';

/** Mobile comp shows these three; desktop table includes liquidity ratio. */
const MOBILE_COVENANT_KEYS = new Set(['dscr', 'currentRatio', 'liquidity']);

const LoanCovenantsMobile = () => {
  const loan = $loan.value?.loan;
  const { hasFourQuarterEbitdaChain, covenantDebtServiceActual, rows } = buildLoanCovenantMetricRows(loan);
  const mobileRows = rows.filter((row) => MOBILE_COVENANT_KEYS.has(row.key));

  const notice = !hasFourQuarterEbitdaChain ? (
    covenantDebtServiceActual == null
      ? 'No stored DSCR on the last yearend financial; add annual filing or complete four consecutive quarters.'
      : COVENANT_YEAREND_PATH_FOOTNOTE
  ) : null;

  return (
    <section className="loan-covenants-mobile d-md-none" aria-label="Covenants">
      <article className="loan-covenants-mobile__card portfolio-surface-card bg-white">
        <header className="loan-covenants-mobile__header">
          <h2 className="loan-covenants-mobile__title">Covenants</h2>
        </header>
        {notice ? (
          <p className="loan-covenants-mobile__notice mb-0">{notice}</p>
        ) : null}
        <ul className="loan-covenants-mobile__list list-unstyled mb-0">
          {mobileRows.map((row) => {
            const statusLabel = formatCovenantMobileStatusLabel(row.status, row.requiredDisplay);
            const pillClass = mobileCovenantStatusPillClass(row.status, row.requiredDisplay);

            return (
              <li key={row.key} className="loan-covenants-mobile__item">
                <div className="loan-covenants-mobile__row">
                  <div className="loan-covenants-mobile__main">
                    <div className="loan-covenants-mobile__name">{row.name}</div>
                    <div className="loan-covenants-mobile__required">
                      Required
                      {' '}
                      {row.requiredDisplay}
                    </div>
                  </div>
                  <div className="loan-covenants-mobile__trailing">
                    <span className="loan-covenants-mobile__actual">{row.actualDisplay}</span>
                    <span className={pillClass}>{statusLabel}</span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </article>
    </section>
  );
};

export default LoanCovenantsMobile;