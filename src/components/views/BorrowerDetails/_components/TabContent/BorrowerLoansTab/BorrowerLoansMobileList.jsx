import { Link, useNavigate } from 'react-router-dom';
import { formatCurrency } from '@src/utils/formatCurrency';
import { formatDate } from '@src/utils/formatDate';
import {
  getWatchScoreTableCellParts,
  getLoansTableWatchScoreClassName,
} from '@src/components/views/Loans/_helpers/loans.helpers';
import { formatLoanHeadingDisplay } from '../../../_helpers/borrowerDetail.helpers';
import { getCovenantBreachLabels } from './_helpers/loanCard.helpers';

const toSentenceCaseLabel = (label) => {
  if (!label) return label;
  const lower = String(label).trim().toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const BorrowerLoansMobileList = ({ loans, borrowerId, totalPrincipal, breakdowns }) => {
  const navigate = useNavigate();

  return (
    <section className="borrower-loans-mobile d-md-none" aria-label="Loans">
      <div className="borrower-loans-mobile__card">
        <header className="borrower-loans-mobile__header">
          <h3 className="borrower-loans-mobile__title">Loans</h3>
          <p className="borrower-loans-mobile__total mb-0">
            Total
            {' '}
            <strong>{formatCurrency(totalPrincipal)}</strong>
          </p>
        </header>

        <ul className="borrower-loans-mobile__list list-unstyled mb-0">
          {loans.map((loan) => {
            const breakdown = breakdowns?.[loan.id] || null;
            const loanIdentifier = loan?.loanId || loan?.loanNumber || loan?.id || '—';
            const productLabel = formatLoanHeadingDisplay(loan?.loanType) || 'Loan';
            const covenantBreachLabels = getCovenantBreachLabels(breakdown);
            const hasCovenantIssue = covenantBreachLabels.length > 0;
            const scoreNumber = loan?.currentWatchScore != null
              ? Math.round(Number(loan.currentWatchScore))
              : null;
            const watchParts = getWatchScoreTableCellParts(scoreNumber);
            const watchLabel = watchParts
              ? toSentenceCaseLabel(watchParts.label.replace(/^·\s*/, ''))
              : null;
            const payment = loan?.paymentAmount != null ? formatCurrency(loan.paymentAmount) : null;
            const dueDate = loan?.nextPaymentDueDate ? formatDate(loan.nextPaymentDueDate) : null;
            const paymentMeta = [payment ? `${payment} / mo` : null, dueDate ? `due ${dueDate}` : null]
              .filter(Boolean)
              .join(' · ');

            return (
              <li key={loan.id} className="borrower-loans-mobile__item">
                <button
                  type="button"
                  className="borrower-loans-mobile__loan"
                  onClick={() => navigate(
                    `/loans/${loan.id}`,
                    borrowerId ? { state: { fromBorrower: borrowerId } } : {},
                  )}
                >
                  <div className="borrower-loans-mobile__loan-row borrower-loans-mobile__loan-row--primary">
                    <div className="borrower-loans-mobile__loan-id-wrap">
                      <Link
                        to={`/loans/${loan.id}`}
                        state={borrowerId ? { fromBorrower: borrowerId } : undefined}
                        className="borrower-loans-mobile__loan-id portfolio-table-loan-id-link"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {loanIdentifier}
                      </Link>
                      <div className="borrower-loans-mobile__loan-type">{productLabel}</div>
                    </div>
                    <span className="borrower-loans-mobile__loan-balance">
                      {formatCurrency(loan?.principalAmount) || '—'}
                    </span>
                  </div>

                  {paymentMeta ? (
                    <p className="borrower-loans-mobile__loan-meta mb-0">{paymentMeta}</p>
                  ) : null}

                  <div className="borrower-loans-mobile__loan-row borrower-loans-mobile__loan-row--footer">
                    {hasCovenantIssue ? (
                      <span className="borrower-status-pill borrower-status-pill--danger">
                        Covenant issue
                      </span>
                    ) : (
                      <span aria-hidden />
                    )}
                    {watchParts ? (
                      <span
                        className={`${getLoansTableWatchScoreClassName(scoreNumber)} borrower-loans-mobile__watch text-nowrap`}
                      >
                        <span className="loans-table-watch-score__num">{watchParts.score}</span>
                        {watchLabel ? (
                          <>
                            {' '}
                            <span className="loans-table-watch-score__label">
                              ·
                              {' '}
                              {watchLabel}
                            </span>
                          </>
                        ) : null}
                      </span>
                    ) : (
                      <span className="borrower-loans-mobile__watch text-muted">—</span>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default BorrowerLoansMobileList;