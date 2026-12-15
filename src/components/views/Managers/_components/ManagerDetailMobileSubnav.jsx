import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft } from '@fortawesome/free-solid-svg-icons';

const ManagerDetailMobileSubnav = () => {
  const navigate = useNavigate();
  const managersListHref = '/relationship-managers';

  const handleBack = (event) => {
    event.preventDefault();
    navigate(managersListHref, { replace: true });
  };

  return (
    <header className="borrower-detail-mobile-subnav d-md-none" aria-label="Manager detail">
      <Link
        to={managersListHref}
        className="borrower-detail-mobile-subnav__back"
        onClick={handleBack}
      >
        <FontAwesomeIcon icon={faChevronLeft} className="borrower-detail-mobile-subnav__back-icon" />
        <span>Managers</span>
      </Link>
    </header>
  );
};

export default ManagerDetailMobileSubnav;