import { Row, Col, Button, Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { $borrower } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { GuarantorNetWorthWithMemoFlag } from '@src/components/views/GuarantorDetails/_utils/GuarantorNetWorthWithMemoFlag';
import { getLatestGuarantorFinancial } from '@src/components/views/GuarantorDetails/_utils/guarantorFinancialsSource.helpers';
import { openDeleteGuarantorConfirmFromBorrowerTab } from '@src/components/views/GuarantorDetails/_helpers/guarantorDetails.events';
import { BorrowerDetailCardHeaderAction } from '../../BorrowerDetailCard/BorrowerDetailCard';
import * as guarantorModalEvents from './_helpers/guarantorModal.events';
import BorrowerGuarantorsMobile from './_components/BorrowerGuarantorsMobile';

const GuarantorField = ({ label, children, emphasis = 'secondary' }) => (
  <div className="borrower-guarantor-field">
    <div className="borrower-guarantor-field__label">{label}</div>
    <div className={`borrower-guarantor-field__value borrower-guarantor-field__value--${emphasis}`}>
      {children}
    </div>
  </div>
);

function formatGuarantorContactLine(guarantor) {
  return [guarantor.email, guarantor.phone].filter(Boolean).join(' · ');
}

const AddGuarantorCard = ({ onClick, subtitle = 'Add guarantor' }) => (
  <Card
    className="borrower-guarantor-card borrower-guarantor-card--add h-100"
    role="button"
    tabIndex={0}
    onClick={onClick}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onClick();
      }
    }}
  >
    <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center py-32">
      <span className="borrower-guarantor-card__add-icon" aria-hidden>
        <FontAwesomeIcon icon={faPlus} />
      </span>
      <span className="borrower-guarantor-card__add-label">{subtitle}</span>
    </Card.Body>
  </Card>
);

export function BorrowerGuarantorsTab() {
  const navigate = useNavigate();
  const borrower = $borrower.value?.borrower;

  const handleViewDetails = (guarantorId) => {
    if (guarantorId) {
      navigate(`/guarantors/${guarantorId}`);
    }
  };

  if ($borrower.value.isLoading) {
    return (
      <div className="borrower-tab-empty text-muted">Loading guarantors…</div>
    );
  }

  const guarantors = borrower?.guarantors || [];
  const isEmpty = guarantors.length === 0;

  if (isEmpty) {
    return (
      <>
        <BorrowerGuarantorsMobile guarantors={[]} borrower={borrower} />
        <Row className="g-3 borrower-guarantors-tab d-none d-md-flex">
          <Col xs={12} md={8} lg={6}>
            <AddGuarantorCard
              onClick={guarantorModalEvents.openAddBorrowerGuarantorModal}
              subtitle="Add a guarantor"
            />
          </Col>
        </Row>
      </>
    );
  }

  return (
    <>
      <BorrowerGuarantorsMobile guarantors={guarantors} borrower={borrower} />
      <Row className="g-3 borrower-guarantors-tab d-none d-md-flex">
      {guarantors.map((guarantor) => {
        const latestFinancial = getLatestGuarantorFinancial(guarantor.financials);

        return (
          <Col key={guarantor.id} xs={12} lg={6}>
            <Card className="borrower-guarantor-card h-100">
              <Card.Body className="borrower-guarantor-card__body">
                <div className="borrower-guarantor-card__header">
                  <div className="borrower-guarantor-card__header-main">
                    <h3 className="borrower-guarantor-card__name">{guarantor.name}</h3>
                    {formatGuarantorContactLine(guarantor) ? (
                      <p className="borrower-guarantor-card__contact">
                        {formatGuarantorContactLine(guarantor)}
                      </p>
                    ) : null}
                  </div>
                  <div className="borrower-guarantor-card__actions">
                    <BorrowerDetailCardHeaderAction
                      className="borrower-guarantor-card__action borrower-guarantor-card__action--edit"
                      onClick={() => guarantorModalEvents.openEditBorrowerGuarantorModal(guarantor)}
                    >
                      Edit
                    </BorrowerDetailCardHeaderAction>
                    <BorrowerDetailCardHeaderAction
                      className="borrower-guarantor-card__action borrower-guarantor-card__action--delete"
                      onClick={() => openDeleteGuarantorConfirmFromBorrowerTab({
                        guarantorId: guarantor.id,
                        borrowerId: borrower.id,
                        name: guarantor.name,
                      })}
                    >
                      Delete
                    </BorrowerDetailCardHeaderAction>
                  </div>
                </div>

                <hr className="borrower-guarantor-card__divider" aria-hidden />

                <div className="borrower-guarantor-card__grid">
                  <GuarantorField label="Net worth" emphasis="primary">
                    <GuarantorNetWorthWithMemoFlag
                      netWorth={latestFinancial?.netWorth}
                      notes={latestFinancial?.notes}
                    />
                  </GuarantorField>
                  <GuarantorField label="Annual debt service" emphasis="primary">
                    {formatCurrency(latestFinancial?.annualDebtService) || '—'}
                  </GuarantorField>
                  <GuarantorField label="Total assets" emphasis="secondary">
                    {formatCurrency(latestFinancial?.totalAssets) || '—'}
                  </GuarantorField>
                  <GuarantorField label="Total liabilities" emphasis="secondary">
                    {formatCurrency(latestFinancial?.totalLiabilities) || '—'}
                  </GuarantorField>
                </div>

                <Button
                  type="button"
                  variant="outline-secondary"
                  className="borrower-guarantor-card__cta pw-btn pw-btn--secondary w-100"
                  onClick={() => handleViewDetails(guarantor.id)}
                >
                  View guarantor details →
                </Button>
              </Card.Body>
            </Card>
          </Col>
        );
      })}
      <Col xs={12} lg={6}>
        <AddGuarantorCard onClick={guarantorModalEvents.openAddBorrowerGuarantorModal} />
      </Col>
    </Row>
    </>
  );
}

export default BorrowerGuarantorsTab;