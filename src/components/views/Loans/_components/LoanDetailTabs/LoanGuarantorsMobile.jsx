import { useNavigate } from 'react-router-dom';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { formatCurrency } from '@src/utils/formatCurrency';
import { GuarantorNetWorthWithMemoFlag } from '@src/components/views/GuarantorDetails/_utils/GuarantorNetWorthWithMemoFlag';
import { getLatestGuarantorFinancial } from '@src/components/views/GuarantorDetails/_utils/guarantorFinancialsSource.helpers';
import { $loanDetailGuarantors } from '../../_helpers/loans.consts';

const GuarantorMetric = ({ label, children, emphasis = 'secondary' }) => (
  <div className="borrower-guarantor-field">
    <div className="borrower-guarantor-field__label">{label}</div>
    <div className={`borrower-guarantor-field__value borrower-guarantor-field__value--${emphasis}`}>
      {children}
    </div>
  </div>
);

const formatMoney = (value) => {
  if (value == null || value === '') return '—';
  return formatCurrency(value);
};

const LoanGuarantorsMobile = () => {
  const navigate = useNavigate();
  const guarantors = useFycSignalValue($loanDetailGuarantors) || [];
  const count = guarantors.length;
  const countLabel = count === 1 ? '1 guarantor' : `${count} guarantors`;

  if (count === 0) {
    return (
      <section className="loan-guarantors-mobile d-md-none" aria-label="Guarantors">
        <p className="loan-guarantors-mobile__empty text-muted mb-0">No guarantors on this loan.</p>
      </section>
    );
  }

  return (
    <section className="loan-guarantors-mobile d-md-none" aria-label="Guarantors">
      <ul className="loan-guarantors-mobile__list list-unstyled mb-0">
        {guarantors.map((guarantor) => {
          const financials = getLatestGuarantorFinancial(guarantor.financials);

          return (
            <li key={guarantor.id} className="loan-guarantors-mobile__item">
              <article
                className="loan-guarantors-mobile__card portfolio-surface-card bg-white"
              >
                <button
                  type="button"
                  className="loan-guarantors-mobile__card-btn"
                  onClick={() => guarantor.id && navigate(`/guarantors/${guarantor.id}`)}
                >
                  <header className="loan-guarantors-mobile__identity">
                    <h3 className="loan-guarantors-mobile__name">{guarantor.name || '—'}</h3>
                    {guarantor.email ? (
                      <p className="loan-guarantors-mobile__contact mb-0">{guarantor.email}</p>
                    ) : null}
                    {guarantor.phone ? (
                      <p className="loan-guarantors-mobile__contact mb-0">{guarantor.phone}</p>
                    ) : null}
                  </header>

                  <hr className="loan-guarantors-mobile__divider" aria-hidden />

                  <div className="loan-guarantors-mobile__metrics">
                    <div className="loan-guarantors-mobile__metrics-col">
                      <GuarantorMetric label="Net worth" emphasis="primary">
                        <GuarantorNetWorthWithMemoFlag
                          netWorth={financials?.netWorth}
                          notes={financials?.notes}
                        />
                      </GuarantorMetric>
                      <GuarantorMetric label="Total assets" emphasis="secondary">
                        {formatMoney(financials?.totalAssets)}
                      </GuarantorMetric>
                      <GuarantorMetric label="Liquidity" emphasis="secondary">
                        {formatMoney(financials?.liquidity)}
                      </GuarantorMetric>
                    </div>
                    <div className="loan-guarantors-mobile__metrics-col">
                      <GuarantorMetric label="Annual debt service" emphasis="primary">
                        {formatMoney(financials?.annualDebtService)}
                      </GuarantorMetric>
                      <GuarantorMetric label="Total liabilities" emphasis="secondary">
                        {formatMoney(financials?.totalLiabilities)}
                      </GuarantorMetric>
                    </div>
                  </div>
                </button>
              </article>
            </li>
          );
        })}
      </ul>
      <p className="loan-guarantors-mobile__count mb-0">{countLabel}</p>
    </section>
  );
};

export default LoanGuarantorsMobile;