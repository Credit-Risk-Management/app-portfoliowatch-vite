import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { $relationshipManagersView } from '@src/signals';

const ManagersMobilePageHeader = () => (
  <header className="managers-mobile-header d-md-none">
    <h4 className="managers-mobile-header__title text-dark mb-0">Relationship managers</h4>
    <Button
      type="button"
      variant="primary"
      className="pw-btn pw-btn--primary managers-mobile-header__add"
      onClick={() => $relationshipManagersView.update({ showAddModal: true })}
    >
      <FontAwesomeIcon icon={faPlus} className="managers-mobile-header__add-icon" />
      Add
    </Button>
  </header>
);

export default ManagersMobilePageHeader;