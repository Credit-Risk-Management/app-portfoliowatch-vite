import { Modal, Button, Container } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faXmark } from '@fortawesome/free-solid-svg-icons';

const UniversalModal = ({
  show,
  onHide,
  headerText,
  closeButton,
  leftBtnClass = 'pw-btn pw-btn--secondary',
  leftBtnText = 'Close',
  leftBtnOnClick = onHide,
  leftButtonDisabled = false,
  rightBtnClass = 'pw-btn pw-btn--primary',
  rightBtnText = 'Save',
  rightButtonDisabled = false,
  rightBtnOnClick,
  footerClass = '',
  size = 'lg',
  children = null,
  backdrop = true,
  keyboard = true,
  hideFooter = false,
}) => {
  const isFullscreen = size === 'fullscreen';

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered={!isFullscreen}
      size={isFullscreen ? undefined : size}
      dialogClassName={isFullscreen ? 'modal-fullscreen-custom' : ''}
      className={`portfolio-universal-modal${isFullscreen ? ' portfolio-universal-modal--fullscreen' : ''}`}
      backdrop={backdrop}
      keyboard={keyboard}
    >
      <Modal.Header
        className={`portfolio-universal-modal__header${isFullscreen ? ' modal-fullscreen-header portfolio-universal-modal__header--fullscreen' : ''}`}
      >
        <Modal.Title as="div" className="portfolio-universal-modal__title">
          {headerText}
        </Modal.Title>
        {closeButton && (
          <Button
            type="button"
            variant="link"
            className="portfolio-universal-modal__close"
            onClick={onHide}
            aria-label="Close"
          >
            <FontAwesomeIcon icon={faXmark} />
          </Button>
        )}
      </Modal.Header>
      <Modal.Body
        className={`portfolio-universal-modal__body${isFullscreen ? ' modal-fullscreen-body portfolio-universal-modal__body--fullscreen bg-app-canvas' : ''}`}
      >
        {size === 'fullscreen' ? (
          <Container fluid>
            {children}
          </Container>
        ) : (
          children
        )}
      </Modal.Body>
      {!hideFooter && (
        <Modal.Footer
          className={`portfolio-universal-modal__footer${isFullscreen ? ' modal-fullscreen-footer portfolio-universal-modal__footer--fullscreen' : ''} ${footerClass}`.trim()}
        >
          <Button
            type="button"
            variant="outline-secondary"
            className={leftBtnClass}
            onClick={leftBtnOnClick}
            disabled={leftButtonDisabled}
          >
            {leftBtnText}
          </Button>
          {rightBtnText !== null && (
            <Button
              type="button"
              variant="primary"
              className={rightBtnClass}
              onClick={rightBtnOnClick}
              disabled={rightButtonDisabled}
            >
              {rightBtnText}
            </Button>
          )}
        </Modal.Footer>
      )}
    </Modal>
  );
};

export default UniversalModal;