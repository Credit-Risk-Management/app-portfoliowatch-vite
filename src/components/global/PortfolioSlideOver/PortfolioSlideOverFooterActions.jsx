import { Button } from 'react-bootstrap';

const PortfolioSlideOverFooterActions = ({
  onCancel,
  onSubmit,
  submitLabel,
  submitType = 'button',
}) => (
  <div className="portfolio-slide-over__footer-actions">
    <Button
      type="button"
      variant="outline-secondary"
      className="pw-btn pw-btn--secondary"
      onClick={onCancel}
    >
      Cancel
    </Button>
    <Button
      type={submitType}
      variant="primary"
      className="pw-btn pw-btn--primary"
      onClick={onSubmit}
    >
      {submitLabel}
    </Button>
  </div>
);

export default PortfolioSlideOverFooterActions;