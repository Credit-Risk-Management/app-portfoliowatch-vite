import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faEllipsisVertical } from '@fortawesome/free-solid-svg-icons';
import { Dropdown } from 'react-bootstrap';
import { $loan } from '@src/consts/consts';
import {
  $loanDetailCollateral,
  $loanDetailFinancials,
} from '../_helpers/loans.consts';
import { resetLoanRouteState } from '../_helpers/loans.resolvers';
import { openEditLoanFromDetail } from '../_helpers/loans.events';
import { handleOpenModal as handleOpenCreditMemoModal } from './addCreditMemoModal.handlers';
import { $loanCollateralView } from './submitCollateralModal.signals';
import { navigateToBorrowerDetail } from '@src/components/views/BorrowerDetails/_helpers/borrowerDetailNav.helpers';

const LoanDetailMobileSubnav = ({ navContext, managerForBorrowerLink }) => {
  const navigate = useNavigate();
  const loan = $loan.value?.loan;

  const {
    backHref,
    mobileBackLabel,
    loansListHref,
    variant,
    managerHref,
    managerName,
  } = navContext;

  const handleBack = (event, href = backHref) => {
    event.preventDefault();
    resetLoanRouteState();
    navigate(href, { replace: true });
  };

  const openCollateralModal = () => {
    if (!loan) return;
    const hasExistingCollateral = $loanDetailCollateral.value?.length > 0;
    const latestCollateralId = hasExistingCollateral && $loanDetailCollateral.value[0]?.id
      ? $loanDetailCollateral.value[0].id
      : null;
    $loanCollateralView.update({
      showSubmitModal: true,
      currentLoanId: loan.id,
      isEditMode: hasExistingCollateral,
      editingCollateralId: latestCollateralId,
    });
  };

  const hasCreditMemoValues = (
    loan?.debtService != null
    || loan?.currentRatio != null
    || loan?.liquidity != null
    || loan?.liquidityRatio != null
  );
  const hasDocuments = $loanDetailFinancials.value && $loanDetailFinancials.value.length > 0;
  const creditMemoLabel = (hasCreditMemoValues || hasDocuments)
    ? 'Update credit memo'
    : 'Add credit memo';

  const collateralLabel = $loanDetailCollateral.value?.length > 0
    ? 'Update collateral value'
    : 'Submit collateral value';

  return (
    <header className="borrower-detail-mobile-subnav d-md-none" aria-label="Loan detail">
      <Link
        to={backHref}
        className="borrower-detail-mobile-subnav__back"
        onClick={(event) => handleBack(event)}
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
          <Dropdown.Item onClick={handleOpenCreditMemoModal} disabled={!loan}>
            {creditMemoLabel}
          </Dropdown.Item>
          <Dropdown.Item onClick={openCollateralModal} disabled={!loan}>
            {collateralLabel}
          </Dropdown.Item>
          {loan?.borrower?.id ? (
            <Dropdown.Item
              onClick={() => navigateToBorrowerDetail(navigate, loan.borrower.id, {
                manager: managerForBorrowerLink,
                loan,
              })}
            >
              View borrower
            </Dropdown.Item>
          ) : null}
          <Dropdown.Item onClick={openEditLoanFromDetail} disabled={!loan}>
            Edit loan
          </Dropdown.Item>
          <Dropdown.Divider />
          {variant === 'manager' && managerHref ? (
            <Dropdown.Item as={Link} to={managerHref} onClick={(event) => handleBack(event, managerHref)}>
              Back to
              {' '}
              {managerName}
            </Dropdown.Item>
          ) : null}
          <Dropdown.Item as={Link} to={loansListHref} onClick={(event) => handleBack(event, loansListHref)}>
            All loans
          </Dropdown.Item>
        </Dropdown.Menu>
      </Dropdown>
    </header>
  );
};

export default LoanDetailMobileSubnav;