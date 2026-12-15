import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSave, faCalculator, faPlus } from '@fortawesome/free-solid-svg-icons';
import { $loansView } from '@src/signals';
import { handleSaveToReports, handleComputeWatchScores } from '../_helpers/loans.events';

const LoansMobilePageHeader = () => (
  <header className="loans-mobile-header d-md-none">
    <div className="loans-mobile-header__top">
      <h4 className="loans-mobile-header__title text-dark mb-0">Loans</h4>
      <Button
        type="button"
        variant="primary"
        className="pw-btn pw-btn--primary loans-mobile-header__add"
        onClick={() => $loansView.update({ showAddModal: true })}
      >
        <FontAwesomeIcon icon={faPlus} className="loans-mobile-header__add-icon" />
        Add loan
      </Button>
    </div>
    <div className="loans-mobile-header__secondary">
      <Button
        type="button"
        variant="outline-secondary"
        className="pw-btn pw-btn--secondary loans-mobile-header__secondary-btn"
        onClick={handleSaveToReports}
      >
        <FontAwesomeIcon icon={faSave} className="loans-mobile-header__secondary-icon" />
        Save to Reports
      </Button>
      <Button
        type="button"
        variant="outline-secondary"
        className="pw-btn pw-btn--secondary loans-mobile-header__secondary-btn"
        onClick={handleComputeWatchScores}
      >
        <FontAwesomeIcon icon={faCalculator} className="loans-mobile-header__secondary-icon" />
        Compute scores
      </Button>
    </div>
  </header>
);

export default LoansMobilePageHeader;