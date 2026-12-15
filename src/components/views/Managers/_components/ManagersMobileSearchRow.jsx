import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import { $relationshipManagersFilter } from '@src/signals';
import { applyManagersListView } from '../_helpers/managers.events';

const ManagersMobileSearchRow = () => (
  <div className="managers-mobile-search-row" id="managers-mobile-search">
    <div className="managers-mobile-search-row__field pw-field-shell pw-field-shell--search">
      <UniversalInput
        name="searchTerm"
        signal={$relationshipManagersFilter}
        type="text"
        placeholder="Search managers..."
        controlClassName="bg-transparent border-0 text-dark shadow-none"
        onChange={() => {
          $relationshipManagersFilter.update({ page: 1 });
          applyManagersListView();
        }}
      />
    </div>
  </div>
);

export default ManagersMobileSearchRow;