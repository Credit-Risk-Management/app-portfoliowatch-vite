import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@src/utils/formatCurrency';
import { borrowersFilterToUrlParams } from '@src/utils/tableFilterUrlParams';
import { $borrowersFilter } from '@src/signals';
import BorrowerDocsCell from './BorrowerDocsCell';
import Pagination from '@src/components/global/SignalTable/components/Pagination';
import { syncBorrowersListUrl } from '../_helpers/borrowers.events';
import { resolveBorrowersPageLimit } from '../_helpers/borrowers.consts';

const buildBorrowerSubline = (borrower) => {
  const manager = borrower.relationshipManager?.name;
  return [
    borrower.borrowerType,
    manager,
    borrower.loanCount ? `${borrower.loanCount} loan${borrower.loanCount === 1 ? '' : 's'}` : null,
  ].filter(Boolean).join(' · ');
};

const BorrowersMobileList = ({
  borrowers,
  totalCount,
  setSearchParams,
  showAllMode,
}) => {
  const navigate = useNavigate();
  const page = $borrowersFilter.value.page;
  const limit = resolveBorrowersPageLimit($borrowersFilter.value.limit);

  const openBorrower = (borrower) => {
    const params = borrowersFilterToUrlParams($borrowersFilter.value);
    window.localStorage.setItem('filterQueryString', params.toString());
    navigate(`/borrowers/${borrower.id}`);
  };

  if (!borrowers.length) {
    return (
      <div className="borrowers-mobile-list borrowers-mobile-list--empty text-muted">
        No borrowers match your filters.
      </div>
    );
  }

  return (
    <div className="borrowers-mobile-list">
      <ul className="borrowers-mobile-list__cards list-unstyled mb-0">
        {borrowers.map((borrower) => {
          const subline = buildBorrowerSubline(borrower);
          return (
            <li key={borrower.id}>
              <button
                type="button"
                className="borrowers-mobile-card"
                onClick={() => openBorrower(borrower)}
              >
                <div className="borrowers-mobile-card__row borrowers-mobile-card__row--primary">
                  <span className="borrowers-mobile-card__name">{borrower.name}</span>
                  <span className="borrowers-mobile-card__balance">
                    {formatCurrency(borrower.totalBalance)}
                  </span>
                </div>
                <div className="borrowers-mobile-card__row borrowers-mobile-card__row--secondary">
                  {subline ? (
                    <span className="borrowers-mobile-card__meta">{subline}</span>
                  ) : (
                    <span className="borrowers-mobile-card__meta" aria-hidden />
                  )}
                  <span className="borrowers-mobile-card__status">
                    <BorrowerDocsCell borrower={borrower} />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
      {!showAllMode ? (
        <Pagination
          $filter={$borrowersFilter}
          itemsPerPageAmount={limit}
          totalItemsCount={totalCount}
          currentPageItemsCount={borrowers.length}
          currentPage={page}
          tone="light"
          paginationLayout="portfolio"
          entityLabel="borrowers"
          paginationIncludeEntityInRange={false}
          className="borrowers-mobile-list__footer border-0"
          filterToUrlParams={borrowersFilterToUrlParams}
          onPageLimitChange={(nextLimit) => {
            syncBorrowersListUrl(setSearchParams, { limit: nextLimit, page: 1 });
          }}
        />
      ) : null}
    </div>
  );
};

export default BorrowersMobileList;