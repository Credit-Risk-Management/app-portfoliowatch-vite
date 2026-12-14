import { Breadcrumb, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faFileAlt } from '@fortawesome/free-solid-svg-icons';
import { $borrower } from '@src/consts/consts';
import { $borrowerDetailView } from '../_helpers/borrowerDetail.consts';
import { buildBorrowerMetaLine } from '../_helpers/borrowerDetail.helpers';
import { resetBorrowerRouteState } from '../_helpers/borrowerDetail.resolvers';
import { handleGenerateAnnualReview } from '../_helpers/borrowerDetail.events';
import BorrowerDetailMobileSubnav from './BorrowerDetailMobileSubnav';

const BorrowerDetailPageHeader = ({ borrowerId }) => {
  const navigate = useNavigate();
  const borrower = $borrower.value?.borrower;
  if (!borrower) return null;

  const borrowersListHref = (() => {
    const storedFilter = window.localStorage.getItem('filterQueryString');
    const qs = storedFilter?.replace(/^\?/, '').trim();
    return qs ? `/borrowers?${qs}` : '/borrowers';
  })();

  const handleBackToList = (event) => {
    event?.preventDefault();
    resetBorrowerRouteState();
    navigate(borrowersListHref, { replace: true });
  };

  return (
    <div className="borrower-detail-header mb-12">
      <BorrowerDetailMobileSubnav borrowersListHref={borrowersListHref} borrowerId={borrowerId} />

      <Breadcrumb className="borrower-detail-breadcrumb mb-8 d-none d-md-flex">
        <Breadcrumb.Item
          linkAs={Link}
          linkProps={{ to: borrowersListHref, onClick: handleBackToList }}
        >
          Borrowers
        </Breadcrumb.Item>
        <Breadcrumb.Item active>{borrower.name}</Breadcrumb.Item>
      </Breadcrumb>

      <div className="borrower-detail-header__row d-flex flex-wrap justify-content-between align-items-center gap-12">
        <div className="borrower-detail-header__title min-w-0">
          <h1 className="borrower-detail-header__name text-dark">{borrower.name}</h1>
          <p className="borrower-detail-header__meta mb-0">{buildBorrowerMetaLine(borrower)}</p>
        </div>
        <div className="borrower-detail-actions borrower-detail-actions--split d-none d-md-flex">
          <Button
            type="button"
            variant="light"
            className="pw-btn pw-btn--secondary btn-borrower-edit"
            onClick={() => $borrowerDetailView.update({ showEditBorrowerModal: true })}
          >
            <FontAwesomeIcon icon={faEdit} className="me-md-8" />
            <span>Edit</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            className="pw-btn pw-btn--primary btn-borrower-annual-review"
            onClick={() => handleGenerateAnnualReview(borrowerId)}
            disabled={borrower?.loans?.length === 0}
          >
            <FontAwesomeIcon icon={faFileAlt} className="me-md-8" />
            <span>Annual review</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BorrowerDetailPageHeader;