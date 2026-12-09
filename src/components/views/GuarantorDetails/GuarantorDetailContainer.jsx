import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { Container, Button, Row, Col } from 'react-bootstrap';
import PageHeader from '@src/components/global/PageHeader';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import Loadable from '@src/components/global/Loadable';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faEdit, faTrash } from '@fortawesome/free-solid-svg-icons';
import { calculateAnnualDebtServiceFromLoans } from '@src/utils/currency';
import AddEditGuarantorModal from '@src/components/views/BorrowerDetails/_components/TabContent/BorrowerGuarantorsTab/_components/AddEditGuarantorModal';
import * as guarantorModalEvents from '@src/components/views/BorrowerDetails/_components/TabContent/BorrowerGuarantorsTab/_helpers/guarantorModal.events';
import { formatCurrency } from '@src/utils/formatCurrency';
import { getLatestGuarantorFinancial } from './_utils/guarantorFinancialsSource.helpers';
import { GuarantorNetWorthWithMemoFlag } from './_utils/GuarantorNetWorthWithMemoFlag';
import { computeDebtToIncomeRatio, formatDebtToIncomeDisplay } from './_utils/guarantorDebtToIncome';
import * as resolvers from './_helpers/guarantorDetails.resolvers';
import * as guarantorEvents from './_helpers/guarantorDetails.events';
import GuarantorFinancials from './_components/GuarantorFinancials';
import GuarantorDocuments from './_components/GuarantorDocuments';
import { $guarantorDetailView, $guarantorDetailsData } from './_helpers/guarantorDetails.consts';
import SubmitPFSModal from './_components/SubmitGuarantorFinancialsModal/SubmitGuarantorFinancialsModal';
import GuarantorLoans from './_components/GuarantorLoans';
import DeleteGuarantorConfirmModal from './_components/DeleteGuarantorConfirmModal';

export function GuarantorDetailContainer() {
  const { guarantorId } = useParams();
  const navigate = useNavigate();

  useEffect(() => () => {
    resolvers.resetGuarantorRouteState();
  }, [guarantorId]);

  useEffectAsync(async () => {
    if (guarantorId) {
      await resolvers.fetchGuarantorDetail(guarantorId);
    }
  }, [guarantorId]);

  //
  // Mutations
  //

  //
  //  Render
  //

  if ($guarantorDetailView.value?.isLoading) {
    return (
      <Container fluid className="py-24">
        <PageHeader title="Loading..." />
      </Container>
    );
  }

  if (!$guarantorDetailsData.value?.name && !$guarantorDetailView.value?.isLoading) {
    return (
      <Container fluid className="py-24">
        <Button
          onClick={() => {
            resolvers.resetGuarantorRouteState();
            guarantorEvents.navigateBackOrDefault(navigate);
          }}
          className="btn-sm border-dark text-dark-800 bg-grey-50"
        >
          <FontAwesomeIcon icon={faArrowLeft} className="me-8" />
          Back
        </Button>
        <PageHeader title="Guarantor Not Found" />
      </Container>
    );
  }

  const latestFinancial = getLatestGuarantorFinancial($guarantorDetailsData.value?.financials);

  const annualDebtResolved = latestFinancial?.annualDebtService != null && latestFinancial?.annualDebtService !== ''
    ? Number(latestFinancial.annualDebtService)
    : calculateAnnualDebtServiceFromLoans($guarantorDetailsData.value?.loans || []);
  const annualDebtForDisplay = Number.isFinite(annualDebtResolved) ? annualDebtResolved : null;

  const agiForDti = latestFinancial?.adjustedGrossIncome != null && latestFinancial?.adjustedGrossIncome !== ''
    ? Number(latestFinancial.adjustedGrossIncome)
    : null;
  const agiParsed = Number.isFinite(agiForDti) ? agiForDti : null;
  const debtToIncomeRatio = computeDebtToIncomeRatio(annualDebtForDisplay, agiParsed);

  return (
    <Loadable signal={$guarantorDetailView} template="fullscreen">
      <span className="visually-hidden" aria-hidden="true">
        {$guarantorDetailView.value?.guarantorDeleteModalNonce}
      </span>
      <Container fluid className="portfolio-page portfolio-page--detail px-16 px-md-24 pb-16 pb-md-24">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-8 mb-12 mb-md-16">
          <Button
            type="button"
            onClick={() => {
              resolvers.resetGuarantorRouteState();
              guarantorEvents.navigateBackOrDefault(navigate);
            }}
            className="btn-sm border-dark text-dark-800 bg-grey-50"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="me-8" />
            Back
          </Button>
        </div>
        <PageHeader title={$guarantorDetailsData.value?.name} />

        <Row>
          <Col xs={12} className="mb-12 mb-md-16">
            <DetailSectionCard
              title="Guarantor Details"
              action={(
                <div className="detail-section-card-header__actions">
                  <Button
                    type="button"
                    variant="outline-secondary"
                    className="pw-btn pw-btn--secondary me-4"
                    size="sm"
                    onClick={() => guarantorModalEvents.openEditBorrowerGuarantorModal({
                      id: $guarantorDetailView.value?.guarantorId,
                      borrowerId: $guarantorDetailsData.value?.borrowerId,
                      name: $guarantorDetailsData.value?.name,
                      email: $guarantorDetailsData.value?.email,
                      phone: $guarantorDetailsData.value?.phone,
                      loans: $guarantorDetailsData.value?.loans,
                      borrowerLoans: $guarantorDetailsData.value?.borrowerLoans,
                    })}
                    aria-label={`Edit ${$guarantorDetailsData.value?.name || 'guarantor'}`}
                  >
                    <FontAwesomeIcon icon={faEdit} className="me-8" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline-danger"
                    size="sm"
                    onClick={() => guarantorEvents.openDeleteGuarantorConfirmModal(navigate, {
                      guarantorId: $guarantorDetailView.value?.guarantorId,
                      borrowerId: $guarantorDetailsData.value?.borrowerId,
                      name: $guarantorDetailsData.value?.name,
                    })}
                    aria-label={`Delete ${$guarantorDetailsData.value?.name || 'guarantor'}`}
                  >
                    <FontAwesomeIcon icon={faTrash} className="me-8" />
                    Delete
                  </Button>
                </div>
              )}
            >
              <Row className="g-3">
                <Col xs={12} md={6}>
                  <div className="portfolio-field-label">Net Worth</div>
                  <GuarantorNetWorthWithMemoFlag
                    netWorth={latestFinancial?.netWorth}
                    notes={latestFinancial?.notes}
                  />
                </Col>
                <Col xs={12} md={6}>
                  <div className="portfolio-field-label">Debt to Income</div>
                  <div className="portfolio-field-value">
                    {formatDebtToIncomeDisplay(debtToIncomeRatio)}
                  </div>
                </Col>
              </Row>
              <Row className="g-3 mt-12">
                <Col xs={12} md={6}>
                  <div className="portfolio-field-label">Email</div>
                  <div className="portfolio-field-value">
                    {$guarantorDetailsData.value?.email || 'N/A'}
                  </div>
                </Col>
                <Col xs={12} md={6}>
                  <div className="portfolio-field-label">Phone</div>
                  <div className="portfolio-field-value">
                    {$guarantorDetailsData.value?.phone || 'N/A'}
                  </div>
                </Col>
              </Row>
            </DetailSectionCard>
          </Col>
        </Row>

        <Row>
          <Col xs={12} className="mb-12 mb-md-16">
            <DetailSectionCard title="Latest Financials">
              <Row className="g-3 justify-content-between">
                <Col xs={6} md={3}>
                  <div className="portfolio-field-label">Total Assets</div>
                  <div className="portfolio-field-value">
                    {formatCurrency(latestFinancial?.totalAssets || 'N/A')}
                  </div>
                </Col>
                <Col xs={6} md={3}>
                  <div className="portfolio-field-label">Total Liabilities</div>
                  <div className="portfolio-field-value">
                    {formatCurrency(latestFinancial?.totalLiabilities || 'N/A')}
                  </div>
                </Col>
                <Col xs={6} md={3}>
                  <div className="portfolio-field-label">Liquidity</div>
                  <div className="portfolio-field-value">
                    {formatCurrency(latestFinancial?.liquidity || 'N/A')}
                  </div>
                </Col>
                <Col xs={6} md={3}>
                  <div className="portfolio-field-label">Annual Debt Service</div>
                  <div className="portfolio-field-value">
                    {formatCurrency(annualDebtForDisplay ?? 'N/A')}
                  </div>
                </Col>
              </Row>
            </DetailSectionCard>
          </Col>
        </Row>

        <Row>
          <Col xs={12} md={12}>
            <DetailSectionCard title="Financials">
              <GuarantorFinancials />
            </DetailSectionCard>
            <DetailSectionCard title="Loans" className="mt-md-16">
              <GuarantorLoans />
            </DetailSectionCard>
            <DetailSectionCard title="Documents" className="mb-12 mt-md-16">
              <GuarantorDocuments />
            </DetailSectionCard>
          </Col>
        </Row>
      </Container>
      <SubmitPFSModal />
      <AddEditGuarantorModal />
      <DeleteGuarantorConfirmModal />
    </Loadable>
  );
}

export default GuarantorDetailContainer;
