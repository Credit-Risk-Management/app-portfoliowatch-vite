import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Button, Breadcrumb } from 'react-bootstrap';

const PageHeader = ({
  title,
  breadcrumbs = [],
  actionButton,
  actionButtonText,
  actionButtonIcon,
  AdditionalComponents = null,
  onActionClick = () => { },
}) => (
  <div className="pb-12">
    {breadcrumbs.length > 0 && (
      <Breadcrumb className="mb-8">
        {breadcrumbs.map((crumb, index) => (
          <Breadcrumb.Item
            key={index}
            href={crumb.href}
            active={index === breadcrumbs.length - 1}
          >
            {crumb.label}
          </Breadcrumb.Item>
        ))}
      </Breadcrumb>
    )}
    <div className="d-flex flex-column flex-md-row justify-content-md-between align-items-start align-items-md-center">
      <h4 className="mb-3 mb-md-0 text-dark">{title}</h4>
      <div className="d-flex align-items-center gap-8">
        {actionButton && (
          <Button
            type="button"
            variant="outline-secondary"
            className="pw-btn pw-btn--secondary"
            onClick={onActionClick}
          >
            {actionButtonIcon && (
              <FontAwesomeIcon icon={actionButtonIcon} className="me-4" />
            )}
            {actionButtonText}
          </Button>
        )}
        {AdditionalComponents && <AdditionalComponents />}
      </div>
    </div>
  </div>
);

export default PageHeader;
