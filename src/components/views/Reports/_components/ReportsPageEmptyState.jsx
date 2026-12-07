import { useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChartColumn } from '@fortawesome/free-solid-svg-icons';

const ReportsPageEmptyState = () => {
  const navigate = useNavigate();

  return (
    <div className="reports-page-empty portfolio-surface-card bg-white">
      <div className="reports-page-empty__inner text-center">
        <FontAwesomeIcon
          icon={faChartColumn}
          className="reports-page-empty__icon"
          aria-hidden
        />
        <p className="reports-page-empty__title mb-8">No saved reports yet</p>
        <p className="reports-page-empty__body mb-20">
          Filter loans on the Loans page, then choose Save to Reports.
        </p>
        <Button
          type="button"
          variant="primary"
          className="pw-btn pw-btn--primary"
          onClick={() => navigate('/loans')}
        >
          Go to Loans
        </Button>
      </div>
    </div>
  );
};

export default ReportsPageEmptyState;