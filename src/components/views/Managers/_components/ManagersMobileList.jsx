import { useNavigate } from 'react-router-dom';
import Pagination from '@src/components/global/SignalTable/components/Pagination';
import { $relationshipManagersFilter } from '@src/signals';
import {
  formatManagersTableCurrency,
  formatManagersTableText,
  getManagerInitials,
} from '../_helpers/managers.helpers';
import { resolveManagersPageLimit } from '../_helpers/managers.consts';
import { applyManagersListView } from '../_helpers/managers.events';

const formatLoansCountLabel = (count) => {
  const n = Number(count);
  if (Number.isNaN(n)) return '—';
  return `${n} loan${n === 1 ? '' : 's'}`;
};

const ManagersMobileList = ({ managers, totalCount }) => {
  const navigate = useNavigate();
  const page = $relationshipManagersFilter.value.page;
  const limit = resolveManagersPageLimit($relationshipManagersFilter.value.limit);

  if (!managers.length) {
    return (
      <div className="managers-mobile-list managers-mobile-list--empty text-muted">
        No managers match your filters.
      </div>
    );
  }

  return (
    <div className="managers-mobile-list">
      <ul className="managers-mobile-list__rows list-unstyled mb-0">
        {managers.map((manager) => {
          const loansCount = manager.loansCount ?? manager.loans_count;
          return (
            <li key={manager.id}>
              <button
                type="button"
                className="managers-mobile-row"
                onClick={() => navigate(`/relationship-managers/${manager.id}`)}
              >
                <span className="managers-mobile-row__avatar" aria-hidden>
                  {getManagerInitials(manager.name)}
                </span>
                <span className="managers-mobile-row__main min-w-0">
                  <span className="managers-mobile-row__name">{manager.name || '—'}</span>
                  <span className="managers-mobile-row__email">
                    {formatManagersTableText(manager.email)}
                  </span>
                </span>
                <span className="managers-mobile-row__trailing">
                  <span className="managers-mobile-row__portfolio">
                    {formatManagersTableCurrency(manager.portfolioValue)}
                  </span>
                  <span className="managers-mobile-row__loans">
                    {formatLoansCountLabel(loansCount)}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <Pagination
        $filter={$relationshipManagersFilter}
        itemsPerPageAmount={limit}
        totalItemsCount={totalCount}
        currentPageItemsCount={managers.length}
        currentPage={page}
        tone="light"
        paginationLayout="portfolio"
        entityLabel="managers"
        paginationIncludeEntityInRange={false}
        className="managers-mobile-list__footer border-0"
        paginationPageLimitStorageKey="managers-list"
        onPageLimitChange={() => applyManagersListView()}
      />
    </div>
  );
};

export default ManagersMobileList;