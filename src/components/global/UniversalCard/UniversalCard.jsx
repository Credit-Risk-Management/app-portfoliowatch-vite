import { Card } from 'react-bootstrap';

const UniversalCard = ({
  headerColor = 'dark',
  headerText = '',
  headerRight = null,
  headerDivider = false,
  bodyBgColor = 'white',
  children = null,
  borderColor = 'light',
  className = '',
  textColor = 'dark',
}) => (
  <Card className={`portfolio-surface-card bg-${bodyBgColor} border-0 ${className}`}>
    <Card.Body className={`p-24 text-${textColor}`}>
      {headerText ? (
        <>
          <div
            className={`d-flex align-items-center justify-content-between gap-8 flex-wrap${
              headerDivider ? '' : ' mb-12'
            }`}
          >
            <div className={`lead text-${headerColor} mb-0`}>{headerText}</div>
            {headerRight}
          </div>
          {headerDivider ? <hr className="universal-card__header-divider" /> : null}
        </>
      ) : null}
      {children}
    </Card.Body>
  </Card>
);

export default UniversalCard;