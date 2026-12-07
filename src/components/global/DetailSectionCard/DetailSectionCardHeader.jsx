import { Button } from 'react-bootstrap';

export const DetailSectionCardHeaderAction = ({
  children,
  onClick,
  className = '',
  ...rest
}) => (
  <Button
    variant="link"
    type="button"
    className={`detail-section-card-header__action p-0 ${className}`.trim()}
    onClick={onClick}
    {...rest}
  >
    {children}
  </Button>
);

const DetailSectionCardHeader = ({ title, action = null }) => (
  <div className="detail-section-card-header">
    <div className="detail-section-card-header__row">
      <h2 className="detail-section-card-header__title">{title}</h2>
      {action}
    </div>
    <hr className="detail-section-card-header__divider" aria-hidden />
  </div>
);

export default DetailSectionCardHeader;