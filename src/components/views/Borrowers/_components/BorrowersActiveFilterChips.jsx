import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { $borrowersFilter } from '@src/signals';
import { buildBorrowerFilterChips } from '../_helpers/borrowersFilterUi.helpers';
import { syncBorrowersListUrl } from '../_helpers/borrowers.events';

const BorrowersActiveFilterChips = ({ setSearchParams, relationshipManagersList }) => {
  const chips = buildBorrowerFilterChips($borrowersFilter.value, relationshipManagersList);

  if (!chips.length) {
    return null;
  }

  return (
    <div className="borrower-filter-chips d-flex flex-wrap align-items-center gap-8 pb-10">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          className="borrower-filter-chip"
          onClick={() => syncBorrowersListUrl(setSearchParams, { ...chip.patch, page: 1 })}
        >
          <span>{chip.label}</span>
          <FontAwesomeIcon icon={faXmark} className="borrower-filter-chip__icon" aria-hidden />
        </button>
      ))}
    </div>
  );
};

export default BorrowersActiveFilterChips;