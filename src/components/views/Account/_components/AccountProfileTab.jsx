import { useEffect } from 'react';
import { Row, Col, Form, Button, Spinner } from 'react-bootstrap';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { $user, $organization, $profileView, $profileForm } from '@src/signals';
import * as profileEvents from '@src/components/views/Profile/_helpers/profile.events';

const AccountProfileTab = () => {
  const user = $user.value;
  const organization = $organization.value;
  const { isSaving } = $profileView.value;
  const profileForm = $profileForm.value;

  useEffect(() => {
    if (user.name) {
      $profileForm.update({ name: user.name });
    }
  }, [user.name]);

  return (
    <DetailSectionCard title="Your profile">
      <Form>
        <Form.Group className="mb-16">
          <Form.Label className="portfolio-field-label">Full name</Form.Label>
          <Form.Control
            type="text"
            placeholder="Enter your full name"
            value={profileForm.name}
            onChange={(e) => $profileForm.update({ name: e.target.value })}
            disabled={isSaving}
          />
        </Form.Group>
        <Row className="g-3 mb-20">
          <Col md={4}>
            <div className="portfolio-field-label">Email</div>
            <div className="portfolio-field-value">{user.email || '—'}</div>
          </Col>
          <Col md={4}>
            <div className="portfolio-field-label">Role</div>
            <div className="portfolio-field-value">
              {user.role === 'ADMIN' ? 'Administrator' : 'User'}
            </div>
          </Col>
          <Col md={4}>
            <div className="portfolio-field-label">Organization</div>
            <div className="portfolio-field-value">{organization.name || '—'}</div>
          </Col>
        </Row>
        <Button
          type="button"
          className="pw-btn pw-btn--primary"
          onClick={profileEvents.saveProfile}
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

export default AccountProfileTab;