import { Breadcrumb, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit } from '@fortawesome/free-solid-svg-icons';
import { formatManagerPositionLabel, getManagerInitials } from '../_helpers/managers.helpers';
import { buildManagerBorrowersUrl } from '../_helpers/managerDetail.events';
import ManagerDetailMobileSubnav from './ManagerDetailMobileSubnav';

const ManagerDetailPageHeader = ({ manager, onEditClick }) => {
  const navigate = useNavigate();

  if (!manager) return null;

  const position = formatManagerPositionLabel(
    manager.positionTitle || manager.position_title,
  );
  const office = manager.officeLocation || manager.office_location;
  const isActive = manager.isActive !== undefined ? manager.isActive : manager.is_active;

  return (
    <div className="manager-detail-header borrower-detail-header mb-16">
      <ManagerDetailMobileSubnav />

      <Breadcrumb className="borrower-detail-breadcrumb mb-12 d-none d-md-flex">
        <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/relationship-managers' }}>
          Managers
        </Breadcrumb.Item>
        <Breadcrumb.Item active>{manager.name}</Breadcrumb.Item>
      </Breadcrumb>

      <div className="manager-detail-header__row d-flex flex-wrap justify-content-between align-items-start gap-16">
        <div className="manager-detail-header__identity d-flex gap-16 min-w-0">
          <span className="manager-detail-avatar" aria-hidden>
            {getManagerInitials(manager.name)}
          </span>
          <div className="min-w-0">
            <h1 className="manager-detail-header__name text-dark mb-8">
              {manager.name}
            </h1>
            <div className="manager-detail-header__meta d-flex flex-wrap align-items-center gap-8">
              <span>
                {[position, office].filter(Boolean).join(' · ')}
              </span>
              <span
                className={`borrower-status-pill ${
                  isActive !== false
                    ? 'borrower-status-pill--success'
                    : 'borrower-status-pill--muted'
                }`}
              >
                {isActive !== false ? 'Active' : 'Inactive'}
              </span>
            </div>
          </div>
        </div>

        <div className="borrower-detail-actions d-none d-md-flex">
          <Button
            type="button"
            variant="light"
            className="pw-btn pw-btn--secondary"
            onClick={onEditClick}
          >
            <FontAwesomeIcon icon={faEdit} className="me-8" />
            Edit manager
          </Button>
          <Button
            type="button"
            variant="primary"
            className="pw-btn pw-btn--primary"
            onClick={() => navigate(buildManagerBorrowersUrl())}
          >
            View borrowers
          </Button>
        </div>
      </div>

      <div className="borrower-detail-actions borrower-detail-actions--split manager-detail-header__mobile-actions d-md-none">
        <Button
          type="button"
          variant="light"
          className="pw-btn pw-btn--secondary"
          onClick={onEditClick}
        >
          Edit manager
        </Button>
        <Button
          type="button"
          variant="primary"
          className="pw-btn pw-btn--primary"
          onClick={() => navigate(buildManagerBorrowersUrl())}
        >
          View borrowers
        </Button>
      </div>
    </div>
  );
};

export default ManagerDetailPageHeader;