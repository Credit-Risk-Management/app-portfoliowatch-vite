import { Button, Card, Dropdown } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEllipsis, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '@src/utils/formatCurrency';
import { GuarantorNetWorthWithMemoFlag } from '@src/components/views/GuarantorDetails/_utils/GuarantorNetWorthWithMemoFlag';
import { getLatestGuarantorFinancial } from '@src/components/views/GuarantorDetails/_utils/guarantorFinancialsSource.helpers';
import { openDeleteGuarantorConfirmFromBorrowerTab } from '@src/components/views/GuarantorDetails/_helpers/guarantorDetails.events';
import * as guarantorModalEvents from '../_helpers/guarantorModal.events';

const GuarantorField = ({ label, children, emphasis = 'secondary' }) => (
  <div className="borrower-guarantor-field">
    <div className="borrower-guarantor-field__label">{label}</div>
    <div className={`borrower-guarantor-field__value borrower-guarantor-field__value--${emphasis}`}>
      {children}
    </div>
  </div>
);

const MobileAddGuarantorCard = ({ onClick }) => (
  <Card
    className="borrower-guarantor-card borrower-guarantor-card--add borrower-guarantors-mobile__add"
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
    <Card.Body className="d-flex flex-column align-items-center justify-content-center text-center">
      <span className="borrower-guarantor-card__add-icon" aria-hidden>
        <FontAwesomeIcon icon={faPlus} />
      </span>
      <span className="borrower-guarantor-card__add-label">Add guarantor</span>
    </Card.Body>
  </Card>
);

const BorrowerGuarantorsMobile = ({ guarantors, borrower }) => {
  const navigate = useNavigate();

  const handleViewDetails = (guarantorId) => {
    if (guarantorId) {
      navigate(`/guarantors/${guarantorId}`);
    }
  };

  if (!borrower) return null;

  const isEmpty = guarantors.length === 0;

  return (
    <section className="borrower-guarantors-mobile d-md-none" aria-label="Guarantors">
      {isEmpty ? (
        <MobileAddGuarantorCard onClick={guarantorModalEvents.openAddBorrowerGuarantorModal} />
      ) : (
        <ul className="borrower-guarantors-mobile__list list-unstyled mb-0">
          {guarantors.map((guarantor) => {
            const latestFinancial = getLatestGuarantorFinancial(guarantor.financials);

            return (
              <li key={guarantor.id} className="borrower-guarantors-mobile__item">
                <Card className="borrower-guarantor-card borrower-guarantors-mobile__card">
                  <Card.Body className="borrower-guarantor-card__body">
                    <div className="borrower-guarantor-card__header">
                      <div className="borrower-guarantor-card__header-main">
                        <h3 className="borrower-guarantor-card__name">{guarantor.name}</h3>
                        {guarantor.email ? (
                          <p className="borrower-guarantors-mobile__contact-line mb-0">{guarantor.email}</p>
                        ) : null}
                        {guarantor.phone ? (
                          <p className="borrower-guarantors-mobile__contact-line mb-0">{guarantor.phone}</p>
                        ) : null}
                      </div>
                      <Dropdown align="end" className="borrower-guarantors-mobile__menu">
                        <Dropdown.Toggle
                          variant="link"
                          className="borrower-guarantors-mobile__menu-toggle"
                          aria-label={`Actions for ${guarantor.name}`}
                        >
                          <FontAwesomeIcon icon={faEllipsis} />
                        </Dropdown.Toggle>
                        <Dropdown.Menu className="borrower-guarantors-mobile__menu-panel shadow-sm">
                          <Dropdown.Item
                            onClick={() => guarantorModalEvents.openEditBorrowerGuarantorModal(guarantor)}
                          >
                            Edit guarantor
                          </Dropdown.Item>
                          <Dropdown.Item
                            className="text-danger"
                            onClick={() => openDeleteGuarantorConfirmFromBorrowerTab({
                              guarantorId: guarantor.id,
                              borrowerId: borrower.id,
                              name: guarantor.name,
                            })}
                          >
                            Delete guarantor
                          </Dropdown.Item>
                        </Dropdown.Menu>
                      </Dropdown>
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
                      View guarantor details
                    </Button>
                  </Card.Body>
                </Card>
              </li>
            );
          })}
          <li className="borrower-guarantors-mobile__item">
            <MobileAddGuarantorCard onClick={guarantorModalEvents.openAddBorrowerGuarantorModal} />
          </li>
        </ul>
      )}
    </section>
  );
};

export default BorrowerGuarantorsMobile;