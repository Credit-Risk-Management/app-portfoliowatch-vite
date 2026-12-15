import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import { $loansFilter } from '@src/signals';
import LoansFilterPopover from './LoansFilterPopover';

const LoansMobileSearchRow = () => (
  <div className="loans-mobile-search-row" id="loans-mobile-search">
    <div className="loans-mobile-search-row__field pw-field-shell pw-field-shell--search">
      <UniversalInput
        name="searchTerm"
        signal={$loansFilter}
        type="text"
        placeholder="Search loans..."
        controlClassName="bg-transparent border-0 text-dark shadow-none"
        onChange={() => $loansFilter.update({ page: 1 })}
      />
    </div>
    <LoansFilterPopover />
  </div>
);

export default LoansMobileSearchRow;