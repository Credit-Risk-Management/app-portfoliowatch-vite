import { Card } from 'react-bootstrap';
import DetailSectionCardHeader from './DetailSectionCardHeader';

const DetailSectionCard = ({
  title,
  action = null,
  className = '',
  contentClassName = '',
  children,
}) => (
  <Card
    className={`detail-section-card portfolio-surface-card bg-white ${className}`.trim()}
  >
    <Card.Body className="detail-section-card__body p-0 text-dark">
      <DetailSectionCardHeader title={title} action={action} />
      <div className={`detail-section-card__content ${contentClassName}`.trim()}>
        {children}
      </div>
    </Card.Body>
  </Card>
);

export default DetailSectionCard;
export { DetailSectionCardHeaderAction } from './DetailSectionCardHeader';