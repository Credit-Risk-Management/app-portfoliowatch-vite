import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import { Dropdown } from 'react-bootstrap';
import { $borrower } from '@src/consts/consts';
import { $borrowerDetailView } from '../_helpers/borrowerDetail.consts';
import { handleGenerateAnnualReview } from '../_helpers/borrowerDetail.events';

const BorrowerDetailMobileSubnav = ({ borrowerId, navContext, onNavigateBack }) => {
  const borrower = $borrower.value?.borrower;

  const {
    backHref,
    mobileBackLabel,
    borrowersListHref,
    variant,
    managerHref,
    managerName,
    loanBackState,
  } = navContext;

  const backState = variant === 'managerLoan' ? loanBackState : undefined;

  return (
    <header className="borrower-detail-mobile-subnav d-md-none" aria-label="Borrower detail">
      <Link
        to={backHref}
        state={backState}
        className="borrower-detail-mobile-subnav__back"
        onClick={(event) => onNavigateBack(event, backHref, backState)}
      >
        <FontAwesomeIcon icon={faChevronLeft} className="borrower-detail-mobile-subnav__back-icon" />
        <span className="borrower-detail-mobile-subnav__back-label text-truncate">
          {mobileBackLabel}
        </span>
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
          {variant === 'manager' && managerHref ? (
            <Dropdown.Item
              as={Link}
              to={managerHref}
              onClick={(event) => onNavigateBack(event, managerHref)}
            >
              Back to
              {' '}
              {managerName}
            </Dropdown.Item>
          ) : null}
          {variant === 'managerLoan' && managerHref ? (
            <Dropdown.Item
              as={Link}
              to={managerHref}
              onClick={(event) => onNavigateBack(event, managerHref)}
            >
              Back to
              {' '}
              {managerName}
            </Dropdown.Item>
          ) : null}
          <Dropdown.Item
            as={Link}
            to={borrowersListHref}
            onClick={(event) => onNavigateBack(event, borrowersListHref)}
          >
            All borrowers
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </header>
  );
};

export default BorrowerDetailMobileSubnav;