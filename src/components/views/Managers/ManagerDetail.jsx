import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $managerDetail } from '@src/signals';
import ManagerDetailPageHeader from './_components/ManagerDetailPageHeader';
import ManagerDetailKpiRow from './_components/ManagerDetailKpiRow';
import ManagerDetailKpiMobile from './_components/ManagerDetailKpiMobile';
import ManagerWatchScoreCard from './_components/ManagerWatchScoreCard';
import ManagerDetailsPanel from './_components/ManagerDetailsPanel';
import ManagerBorrowersSection from './_components/ManagerBorrowersSection';
import ManagerRecentLoanActivity from './_components/ManagerRecentLoanActivity';
import EditManagerModal from './_components/EditManagerModal';
import * as events from './_helpers/managerDetail.events';
import * as resolvers from './_helpers/managerDetail.resolvers';
import './ManagerDetail.scss';

const ManagerDetail = () => {
  const { managerId } = useParams();
  const navigate = useNavigate();
  const { manager, metrics, isLoading } = useFycSignalValue($managerDetail);

  useEffectAsync(async () => {
    await resolvers.loadManagerDetailData(managerId);
  }, [managerId]);

  if (isLoading) {
    return (
      <Container fluid className="py-24 text-center">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-3">Loading manager details...</p>
      </Container>
    );
  }

  if (!manager) {
    return (
      <Container fluid className="py-24 text-center">
        <h4 className="text-dark fw-500">Manager Not Found</h4>
        <p className="text-muted">The manager you are looking for does not exist.</p>
        <Button
          type="button"
          variant="outline-secondary"
          className="pw-btn pw-btn--secondary mb-12 mb-md-16"
          onClick={() => navigate('/relationship-managers')}
        >
          <FontAwesomeIcon icon={faArrowLeft} className="me-8" />
          Back to Managers
        </Button>
      </Container>
    );
  }

  return (
    <>
      <Container fluid className="portfolio-page portfolio-page--detail manager-detail-page px-16 px-md-24 pb-16 pb-md-24">
        <ManagerDetailPageHeader
          manager={manager}
          onEditClick={() => events.handleEditClick(manager)}
        />

        <ManagerDetailKpiMobile metrics={metrics} />
        <ManagerDetailKpiRow metrics={metrics} />

        <Row className="manager-detail-grid manager-detail-card-gutter">
          <Col xs={12} lg={6} className="d-flex">
            <ManagerWatchScoreCard />
          </Col>
          <Col xs={12} lg={6} className="d-flex">
            <ManagerDetailsPanel />
          </Col>
          <Col xs={12} lg={6} className="d-flex">
            <ManagerBorrowersSection />
          </Col>
          <Col xs={12} lg={6} className="d-flex">
            <ManagerRecentLoanActivity />
          </Col>
        </Row>
      </Container>

      <EditManagerModal onEditSuccess={events.handleEditSuccess} />
    </>
  );
};

export default ManagerDetail;