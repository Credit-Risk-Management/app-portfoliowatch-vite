import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import { $borrowersFilter } from '@src/signals';
import { syncBorrowersListUrl } from '../_helpers/borrowers.events';
import BorrowersFilterPopover from './BorrowersFilterPopover';

const BorrowersMobileSearchRow = ({ setSearchParams, relationshipManagerOptions }) => (
  <div className="borrowers-mobile-search-row" id="borrowers-mobile-search">
    <div className="borrowers-mobile-search-row__field pw-field-shell pw-field-shell--search">
      <UniversalInput
        name="searchTerm"
        signal={$borrowersFilter}
        type="text"
        placeholder="Search borrowers..."
        controlClassName="bg-transparent border-0 text-dark shadow-none"
        onChange={() => syncBorrowersListUrl(setSearchParams, { page: 1 })}
      />
    </div>
    <BorrowersFilterPopover
      setSearchParams={setSearchParams}
      relationshipManagerOptions={relationshipManagerOptions}
    />
  </div>
);

export default BorrowersMobileSearchRow;