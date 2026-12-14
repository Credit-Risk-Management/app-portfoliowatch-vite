import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import { Dropdown } from 'react-bootstrap';
import { $borrower } from '@src/consts/consts';
import { $borrowerDetailView } from '../_helpers/borrowerDetail.consts';
import { resetBorrowerRouteState } from '../_helpers/borrowerDetail.resolvers';
import { handleGenerateAnnualReview } from '../_helpers/borrowerDetail.events';

const BorrowerDetailMobileSubnav = ({ borrowersListHref, borrowerId }) => {
  const navigate = useNavigate();
  const borrower = $borrower.value?.borrower;

  const handleBack = (event) => {
    event.preventDefault();
    resetBorrowerRouteState();
    navigate(borrowersListHref, { replace: true });
  };

  return (
    <header className="borrower-detail-mobile-subnav d-md-none" aria-label="Borrower detail">
      <Link
        to={borrowersListHref}
        className="borrower-detail-mobile-subnav__back"
        onClick={handleBack}
      >
        <FontAwesomeIcon icon={faChevronLeft} className="borrower-detail-mobile-subnav__back-icon" />
        <span>Borrowers</span>
      </Link>
      <Dropdown align="end" className="borrower-detail-mobile-subnav__menu">
        <Dropdown.Toggle
          variant="link"
          className="borrower-detail-mobile-subnav__menu-toggle"
          aria-label="More actions"
        >
          <FontAwesomeIcon icon={faEllipsisVertical} />
        </Dropdown.Toggle>
        <Dropdown.Menu className="borrower-detail-mobile-subnav__menu-panel shadow-sm">
          <Dropdown.Item
            onClick={() => $borrowerDetailView.update({ showEditBorrowerModal: true })}
          >
            Edit borrower
          </Dropdown.Item>
          <Dropdown.Item
            disabled={!borrower?.loans?.length}
            onClick={() => handleGenerateAnnualReview(borrowerId)}
          >
            Annual review
          </Dropdown.Item>
          <Dropdown.Divider />
          <Dropdown.Item as={Link} to={borrowersListHref} onClick={handleBack}>
            All borrowers
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </header>
  );
};

export default BorrowerDetailMobileSubnav;