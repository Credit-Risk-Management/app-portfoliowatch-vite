import { Breadcrumb, Button } from 'react-bootstrap';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faFileAlt, faLandmark, faUser } from '@fortawesome/free-solid-svg-icons';
import { $loan } from '@src/consts/consts';
import {
  $loanDetailFinancials,
  $loanDetailCollateral,
} from '../_helpers/loans.consts';
import { buildLoanMetaLine } from '../_helpers/loanDetail.helpers';
import { handleOpenModal as handleOpenCreditMemoModal } from './addCreditMemoModal.handlers';
import { $loanCollateralView } from './submitCollateralModal.signals';
import LoanDetailMobileSubnav from './LoanDetailMobileSubnav';
import { resolveLoanDetailNavContext } from '../_helpers/loanDetailNav.helpers';
import { navigateToBorrowerDetail } from '@src/components/views/BorrowerDetails/_helpers/borrowerDetailNav.helpers';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { resetLoanRouteState } from '../_helpers/loans.resolvers';

const formatLoanCrumbLabel = (loan, loanId) => {
  if (loan) {
    return loan.loanNumber || loan.loanId || loan.id || 'Loan';
  }
  if (loanId) return 'Loan';
  return 'Loan';
};

const LoanDetailPageHeader = ({ loanId }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loan, isLoading } = useFycSignalValue($loan);

  const navContext = resolveLoanDetailNavContext(location.state);
  const managerForBorrowerLink = navContext.variant === 'manager' && navContext.managerId
    ? { id: navContext.managerId, name: navContext.managerName }
    : undefined;

  const loanCrumbLabel = formatLoanCrumbLabel(loan, loanId);

  const handleBack = (event, href) => {
    event?.preventDefault();
    resetLoanRouteState();
    navigate(href, { replace: true });
  };

  const hasCreditMemoValues = loan && (
    loan.debtService != null
    || loan.currentRatio != null
    || loan.liquidity != null
    || loan.liquidityRatio != null
  );
  const hasDocuments = $loanDetailFinancials.value && $loanDetailFinancials.value.length > 0;
  const creditMemoLabel = (hasCreditMemoValues || hasDocuments)
    ? 'Update credit memo'
    : 'Add credit memo';

  const openCollateralModal = () => {
    if (!loan) return;
    const hasExistingCollateral = $loanDetailCollateral.value && $loanDetailCollateral.value.length > 0;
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

  const collateralLabel = $loanDetailCollateral.value?.length > 0
    ? 'Update collateral value'
    : 'Submit collateral value';

  return (
    <div className="borrower-detail-header loan-detail-header mb-12">
      <LoanDetailMobileSubnav
        navContext={navContext}
        managerForBorrowerLink={managerForBorrowerLink}
      />

      <Breadcrumb className="borrower-detail-breadcrumb mb-8 d-none d-md-flex">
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
            <Breadcrumb.Item active>{loanCrumbLabel}</Breadcrumb.Item>
          </>
        ) : (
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
            <Breadcrumb.Item active>{loanCrumbLabel}</Breadcrumb.Item>
          </>
        )}
      </Breadcrumb>

      {loan ? (
        <>
          <div className="borrower-detail-header__row d-flex flex-wrap justify-content-between align-items-center gap-12">
            <div className="borrower-detail-header__title min-w-0">
              <h1 className="borrower-detail-header__name text-dark">{loan.borrowerName}</h1>
              <p className="borrower-detail-header__meta mb-0">{buildLoanMetaLine(loan)}</p>
            </div>
            <div className="borrower-detail-actions d-none d-md-flex">
              {loan.borrower?.id ? (
                <Button
                  type="button"
                  variant="light"
                  className="pw-btn pw-btn--secondary"
                  onClick={() => navigateToBorrowerDetail(navigate, loan.borrower.id, {
                    manager: managerForBorrowerLink,
                    loan,
                  })}
                >
                  <FontAwesomeIcon icon={faUser} className="me-8" />
                  View borrower
                </Button>
              ) : null}
              <Button
                type="button"
                variant="light"
                className="pw-btn pw-btn--secondary"
                onClick={openCollateralModal}
              >
                <FontAwesomeIcon icon={faLandmark} className="me-8" />
                {collateralLabel}
              </Button>
              <Button
                type="button"
                variant="primary"
                className="pw-btn pw-btn--primary"
                onClick={handleOpenCreditMemoModal}
              >
                <FontAwesomeIcon icon={faFileAlt} className="me-8" />
                {creditMemoLabel}
              </Button>
            </div>
          </div>

          <div className="loan-detail-header__mobile-primary d-md-none">
            <Button
              type="button"
              variant="primary"
              className="pw-btn pw-btn--primary w-100"
              onClick={handleOpenCreditMemoModal}
            >
              {creditMemoLabel}
            </Button>
          </div>
        </>
      ) : isLoading ? (
        <p className="text-muted mb-0 d-none d-md-block">Loading loan…</p>
      ) : null}
    </div>
  );
};

export default LoanDetailPageHeader;