import { useEffect } from 'react';
import { Form, Button, Spinner, Alert } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { $organization, $settingsView, $settingsForm, $user } from '@src/signals';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import * as settingsEvents from '../_helpers/settings.events';

const OrganizationInfoTab = () => {
  const organization = $organization.value;
  const settingsView = $settingsView.value;
  const user = $user.value;

  const { isSaving } = settingsView;
  const isAdmin = user.role === 'ADMIN';

  useEffect(() => {
    settingsEvents.loadOrganizationData();
  }, []);

  if (!isAdmin) {
    return (
      <DetailSectionCard title="Organization information">
        <Alert variant="light" className="border mb-16">
          <strong>View only:</strong> Only administrators can edit organization settings.
        </Alert>
        <div>
          <div className="portfolio-field-label">Organization name</div>
          <div className="portfolio-field-value mb-16">{organization.name}</div>
          {organization.industry && (
            <>
              <div className="portfolio-field-label">Industry</div>
              <div className="portfolio-field-value">{organization.industry}</div>
            </>
          )}
        </div>
      </DetailSectionCard>
    );
  }

  return (
    <DetailSectionCard title="Organization information">
      <Form>
        <div className="mb-20">
          <UniversalInput
            label="Organization name"
            type="text"
            name="organizationName"
            signal={$settingsForm}
            placeholder="Enter organization name"
            disabled={isSaving}
            controlClassName="pw-field-control"
          />
        </div>
        <Button
          type="button"
          variant="primary"
          className="pw-btn pw-btn--primary"
          onClick={settingsEvents.saveOrganization}
          disabled={isSaving}
        >
          {isSaving ? (
            <>
              <Spinner animation="border" size="sm" className="me-8" />
              Saving…
            </>
          ) : (
            'Save changes'
          )}
        </Button>
      </Form>
    </DetailSectionCard>
  );
};

export default OrganizationInfoTab;
