import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

const PortfolioSlideOver = ({
  show,
  onHide,
  title,
  subtitle = null,
  children,
  footer = null,
  width = 520,
  panelClassName = '',
}) => {
  useEffect(() => {
    if (!show) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onHide();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = overflow;
    };
  }, [show, onHide]);

  if (!show) return null;

  return createPortal(
    <div className="portfolio-slide-over">
      <button
        type="button"
        className="portfolio-slide-over__backdrop"
        aria-label="Close panel"
        onClick={onHide}
      />
      <div
        className={`portfolio-slide-over__panel ${panelClassName}`.trim()}
        style={{ width }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="portfolio-slide-over-title"
      >
        <header className="portfolio-slide-over__header">
          <div className="portfolio-slide-over__header-text">
            <h2 id="portfolio-slide-over-title" className="portfolio-slide-over__title">
              {title}
            </h2>
            {subtitle ? (
              <p className="portfolio-slide-over__subtitle mb-0">{subtitle}</p>
            ) : null}
          </div>
          <Button
            type="button"
            variant="link"
            className="portfolio-slide-over__close p-0 border-0 shadow-none"
            onClick={onHide}
            aria-label="Close"
          >
            <FontAwesomeIcon icon={faXmark} />
          </Button>
        </header>

        <div className="portfolio-slide-over__body">
          {children}
        </div>

        {footer ? (
          <footer className="portfolio-slide-over__footer">
            {footer}
          </footer>
        ) : null}
      </div>
    </div>,
    document.body,
  );
};

export default PortfolioSlideOver;