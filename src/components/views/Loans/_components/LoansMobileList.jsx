import { useNavigate } from 'react-router-dom';
import {
  formatLoansTableCurrency,
  getWatchScoreTableCellParts,
} from '../_helpers/loans.helpers';
import BorrowerDocsCell from '@src/components/views/Borrowers/_components/BorrowerDocsCell';
import Pagination from '@src/components/global/SignalTable/components/Pagination';
import { $loansFilter, $loansView } from '@src/signals';
import { LOANS_LIST_FILTER_QUERY_KEY, persistLoansFilterQuery } from '@src/utils/tableFilterUrlParams';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import * as loansConsts from '../_helpers/loans.consts';

const toSentenceCaseLabel = (label) => {
  if (!label) return label;
  const lower = String(label).trim().toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

const LoansMobileList = ({ loans, totalCount }) => {
  const navigate = useNavigate();
  const page = $loansFilter.value.page;
  const limit = loansConsts.resolveLoansPageLimit($loansFilter.value.limit);
  const { isTableLoading } = useFycSignalValue($loansView);

  if (isTableLoading && !loans.length) {
    return (
      <div className="loans-mobile-list loans-mobile-list--empty text-muted">
        Loading loans…
      </div>
    );
  }

  if (!loans.length) {
    return (
      <div className="loans-mobile-list loans-mobile-list--empty text-muted">
        No loans match your filters.
      </div>
    );
  }

  return (
    <div className="loans-mobile-list">
      <ul className="loans-mobile-list__cards list-unstyled mb-0">
        {loans.map((loan) => {
          const loanIdDisplay = loan.loanId || loan.loanNumber || loan.id || '—';
          const borrowerName = loan.borrowerName || loan.borrower?.name || '—';
          const scoreValue = loan.watchScore != null ? loan.watchScore : loan.currentWatchScore;
          const watchParts = getWatchScoreTableCellParts(scoreValue);
          const watchLabel = watchParts
            ? toSentenceCaseLabel(watchParts.label.replace(/^·\s*/, ''))
            : null;

          return (
            <li key={loan.id}>
              <button
                type="button"
                className="loans-mobile-card"
                onClick={() => {
                  persistLoansFilterQuery($loansFilter.value);
                  navigate(`/loans/${loan.id}`);
                }}
              >
                <div className="loans-mobile-card__leading">
                  <span className="loans-mobile-card__loan-id">
                    {loanIdDisplay}
                  </span>
                  <span className="loans-mobile-card__borrower">{borrowerName}</span>
                </div>
                <div className="loans-mobile-card__trailing">
                  <span className="loans-mobile-card__amount">
                    {formatLoansTableCurrency(loan.principalAmount)}
                  </span>
                  {watchParts ? (
                    <span className="loans-mobile-card__watch text-nowrap">
                      <span className="loans-mobile-card__watch-score">{watchParts.score}</span>
                      {watchLabel ? (
                        <>
                          {' · '}
                          <span className="loans-mobile-card__watch-label">{watchLabel}</span>
                        </>
                      ) : null}
                    </span>
                  ) : (
                    <span className="loans-mobile-card__watch loans-mobile-card__watch--empty text-muted">—</span>
                  )}
                  <span className="loans-mobile-card__docs">
                    <BorrowerDocsCell borrower={loan} labelPrefix="Docs " />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      <Pagination
        $filter={$loansFilter}
        itemsPerPageAmount={limit}
        totalItemsCount={totalCount}
        currentPageItemsCount={loans.length}
        currentPage={page}
        tone="light"
        paginationLayout="portfolio"
        entityLabel="loans"
        paginationIncludeEntityInRange={false}
        className="loans-mobile-list__footer border-0"
        paginationPageLimitStorageKey="loans-list"
        filterQueryStorageKey={LOANS_LIST_FILTER_QUERY_KEY}
      />
    </div>
  );
};

export default LoansMobileList;