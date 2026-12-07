import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { $borrower } from '@src/consts/consts';
import { Button } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Loadable from '@src/components/global/Loadable';
import {
  formatDate,
  formatAddress,
  formatPhoneNumber,
  formatEmail,
  hasImpactQuestionnaireWorkforceData,
  formatImpactQuestionnaireEmployees,
  formatImpactQuestionnaireFte,
  formatImpactQuestionnaireWagePerHour,
} from '../../../_helpers/borrowerDetail.helpers';

const DetailField = ({ label, value, first = false }) => (
  <>
    <div className={`text-muted small ${first ? 'mt-8' : 'mt-16'} mb-4`}>{label}</div>
    <div className="text-dark fw-medium">{value}</div>
  </>
);

export function BorrowerDetailsTab() {
  const navigate = useNavigate();
  const borrower = $borrower.value?.borrower;
  if ($borrower.value?.isLoading) {
    return (
      <Loadable signal={$borrower.value?.isLoading} template="component">
        <div className="text-muted small mt-8">Loading…</div>
      </Loadable>
    );
  }
  return (
    <DetailSectionCard title="Borrower Details">
      <div>
        <DetailField label="Borrower type" value={borrower?.borrowerType || 'N/A'} first />
        <DetailField label="Primary contact" value={borrower?.primaryContact || 'N/A'} />
        <DetailField label="Email" value={formatEmail(borrower?.email)} />
        <DetailField label="Phone" value={formatPhoneNumber(borrower?.phoneNumber || '')} />
        <DetailField label="Address" value={formatAddress(borrower || {})} />

        {borrower?.taxId && <DetailField label="Tax ID" value={borrower.taxId} />}
        {borrower?.creditScore && <DetailField label="Credit score" value={borrower.creditScore} />}
        {borrower?.dateOfBirth && (
          <DetailField label="Date of birth" value={formatDate(borrower.dateOfBirth)} />
        )}
        {borrower?.businessStartDate && (
          <DetailField label="Business start date" value={formatDate(borrower.businessStartDate)} />
        )}

        {hasImpactQuestionnaireWorkforceData(borrower) && (
        <>
          <hr className="my-16 border-light-subtle" />
          <div className="text-dark fw-semibold mb-12">Impact questionnaire (workforce)</div>
          <DetailField
            label="Current number of employees"
            value={formatImpactQuestionnaireEmployees(borrower.currentEmployees)}
            first
          />
          <DetailField
            label="Average monthly FTE"
            value={formatImpactQuestionnaireFte(borrower.averageMonthlyFte)}
          />
          <DetailField
            label="Average employee wage – per hour"
            value={formatImpactQuestionnaireWagePerHour(borrower.averageEmployeeWage)}
          />
        </>
        )}

        {borrower?.relationshipManager && (
        <>
          <hr className="my-16 border-light-subtle" />
          <div className="text-dark fw-semibold mb-12">Relationship manager</div>
          <div className="text-muted small mt-8 mb-4">Name</div>
          <div className="text-dark fw-medium">
            <Button
              variant="link"
              className="p-0 text-primary fw-medium text-start text-decoration-none"
              onClick={() => navigate(`/relationship-managers/${borrower.relationshipManager.id}`)}
            >
              {borrower.relationshipManager.name}
              <FontAwesomeIcon icon={faArrowRight} className="ms-4" size="xs" />
            </Button>
          </div>
          {borrower.relationshipManager.email && (
            <DetailField label="Email" value={borrower.relationshipManager.email} />
          )}
          {borrower.relationshipManager.phone && (
            <DetailField label="Phone" value={borrower.relationshipManager.phone} />
          )}
          {borrower.relationshipManager.officeLocation && (
            <DetailField label="Office" value={borrower.relationshipManager.officeLocation} />
          )}
        </>
        )}
      </div>
    </DetailSectionCard>
  );
}

export default BorrowerDetailsTab;