import { Breadcrumb, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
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

const LoanDetailPageHeader = () => {
  const navigate = useNavigate();
  const loan = $loan.value?.loan;
  if (!loan) return null;

  const loansListHref = (() => {
    const storedFilter = window.localStorage.getItem('filterQueryString');
    const qs = storedFilter?.replace(/^\?/, '').trim();
    return qs ? `/loans?${qs}` : '/loans';
  })();

  const loanDisplayId = loan.loanNumber || loan.loanId || loan.id;

  const hasCreditMemoValues = (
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
    <div className="borrower-detail-header mb-12">
      <Breadcrumb className="borrower-detail-breadcrumb mb-8">
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: loansListHref }}>
          Loans
        </Breadcrumb.Item>
        <Breadcrumb.Item active>{loanDisplayId}</Breadcrumb.Item>
      </Breadcrumb>

      <div className="borrower-detail-header__row d-flex flex-wrap justify-content-between align-items-center gap-12">
        <div className="borrower-detail-header__title min-w-0">
          <h1 className="borrower-detail-header__name text-dark">{loan.borrowerName}</h1>
          <p className="borrower-detail-header__meta mb-0">{buildLoanMetaLine(loan)}</p>
        </div>
        <div className="borrower-detail-actions">
          {loan.borrower?.id ? (
            <Button
              type="button"
              variant="light"
              className="pw-btn pw-btn--secondary"
              onClick={() => navigate(`/borrowers/${loan.borrower.id}`)}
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
    </div>
  );
};

export default LoanDetailPageHeader;