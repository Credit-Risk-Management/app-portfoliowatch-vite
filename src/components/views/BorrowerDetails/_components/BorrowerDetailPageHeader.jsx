import { Breadcrumb, Button } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faFileAlt } from '@fortawesome/free-solid-svg-icons';
import { $borrower } from '@src/consts/consts';
import { $borrowerDetailView } from '../_helpers/borrowerDetail.consts';
import { buildBorrowerMetaLine } from '../_helpers/borrowerDetail.helpers';
import { resetBorrowerRouteState } from '../_helpers/borrowerDetail.resolvers';
import { handleGenerateAnnualReview } from '../_helpers/borrowerDetail.events';
import { resolveBorrowerDetailNavContext } from '../_helpers/borrowerDetailNav.helpers';
import BorrowerDetailMobileSubnav from './BorrowerDetailMobileSubnav';
import BorrowerDetailMobileBreadcrumb from './BorrowerDetailMobileBreadcrumb';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';

const BorrowerDetailPageHeader = ({ borrowerId }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { borrower, isLoading } = useFycSignalValue($borrower);

  const navContext = resolveBorrowerDetailNavContext(location.state);
  const activeCrumbLabel = borrower?.name || 'Borrower';

  const handleBack = (event, href, state) => {
    event?.preventDefault();
    resetBorrowerRouteState();
    navigate(href, { replace: true, ...(state ? { state } : {}) });
  };

  return (
    <div className="borrower-detail-header mb-12">
      <BorrowerDetailMobileSubnav
        borrowerId={borrowerId}
        navContext={navContext}
        onNavigateBack={handleBack}
      />

      <BorrowerDetailMobileBreadcrumb
        navContext={navContext}
        activeLabel={activeCrumbLabel}
        onNavigate={handleBack}
      />

      <Breadcrumb className="borrower-detail-breadcrumb mb-8 d-none d-md-flex">
        {navContext.variant === 'managerLoan' ? (
          <>
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/relationship-managers' }}>
              Managers
            </Breadcrumb.Item>
            <Breadcrumb.Item
              linkAs={Link}
              linkProps={{
                to: navContext.managerHref,
                onClick: (event) => handleBack(event, navContext.managerHref),
              }}
            >
              {navContext.managerName}
            </Breadcrumb.Item>
            <Breadcrumb.Item
              linkAs={Link}
              linkProps={{
                to: navContext.loanHref,
                onClick: (event) => handleBack(event, navContext.loanHref, navContext.loanBackState),
              }}
            >
              {navContext.loanLabel}
            </Breadcrumb.Item>
            <Breadcrumb.Item active>{activeCrumbLabel}</Breadcrumb.Item>
          </>
        ) : null}
        {navContext.variant === 'manager' ? (
          <>
            <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/relationship-managers' }}>
              Managers
            </Breadcrumb.Item>
            <Breadcrumb.Item
              linkAs={Link}
              linkProps={{
                to: navContext.managerHref,
                onClick: (event) => handleBack(event, navContext.managerHref),
              }}
            >
              {navContext.managerName}
            </Breadcrumb.Item>
            <Breadcrumb.Item active>{activeCrumbLabel}</Breadcrumb.Item>
          </>
        ) : null}
        {navContext.variant === 'loan' ? (
          <>
            <Breadcrumb.Item
              linkAs={Link}
              linkProps={{
                to: navContext.loansListHref,
                onClick: (event) => handleBack(event, navContext.loansListHref),
              }}
            >
              Loans
            </Breadcrumb.Item>
            <Breadcrumb.Item
              linkAs={Link}
              linkProps={{
                to: navContext.loanHref,
                onClick: (event) => handleBack(event, navContext.loanHref),
              }}
            >
              {navContext.loanLabel}
            </Breadcrumb.Item>
            <Breadcrumb.Item active>{activeCrumbLabel}</Breadcrumb.Item>
          </>
        ) : null}
        {navContext.variant === 'borrowers' ? (
          <>
            <Breadcrumb.Item
              linkAs={Link}
              linkProps={{
                to: navContext.borrowersListHref,
                onClick: (event) => handleBack(event, navContext.borrowersListHref),
              }}
            >
              Borrowers
            </Breadcrumb.Item>
            <Breadcrumb.Item active>{activeCrumbLabel}</Breadcrumb.Item>
          </>
        ) : null}
      </Breadcrumb>

      {borrower ? (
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
      ) : isLoading ? (
        <p className="text-muted mb-0">Loading borrower…</p>
      ) : null}
    </div>
  );
};

export default BorrowerDetailPageHeader;