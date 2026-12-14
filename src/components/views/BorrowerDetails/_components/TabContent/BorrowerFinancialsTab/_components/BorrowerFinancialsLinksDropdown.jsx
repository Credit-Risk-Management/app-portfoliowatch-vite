import { useCallback, useState } from 'react';
import { Button, Dropdown } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faLink } from '@fortawesome/free-solid-svg-icons';

function BorrowerFinancialsLinksMenuItem({
  label,
  copied,
  disabled,
  onSelect,
}) {
  return (
    <Dropdown.Item
      disabled={disabled}
      className="borrower-financials-tab__links-item"
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (disabled || copied) return;
        await onSelect();
      }}
    >
      {copied ? (
        <span className="borrower-financials-tab__links-item-copied">✓ Copied</span>
      ) : (
        <>
          <span className="borrower-financials-tab__links-item-label">{label}</span>
          <span className="borrower-financials-tab__links-item-copy">Copy</span>
        </>
      )}
    </Dropdown.Item>
  );
}

export function BorrowerFinancialsLinksDropdown({
  borrowerId,
  copiedQuarterly = false,
  copiedAnnual = false,
  copiedImpact = false,
  onCopyQuarterly,
  onCopyAnnual,
  onCopyImpact,
  isCopying = false,
  className = '',
}) {
  const [show, setShow] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);

  const runCopy = useCallback(async (copyFn) => {
    setHoldOpen(true);
    setShow(true);
    await copyFn();
    window.setTimeout(() => {
      setHoldOpen(false);
      setShow(false);
    }, 2000);
  }, []);

  return (
    <Dropdown
      show={show}
      onToggle={(next) => {
        if (!next && holdOpen) return;
        setShow(next);
      }}
      align="start"
      autoClose={holdOpen ? false : 'outside'}
      className={className || undefined}
    >
      <Dropdown.Toggle
        as={Button}
        type="button"
        className={`pw-btn pw-btn--secondary borrower-financials-tab__links-toggle${
          show ? ' borrower-financials-tab__links-toggle--open' : ''
        }${className ? ` ${className}__toggle` : ''}`}
        size="sm"
        disabled={!borrowerId || isCopying}
        id="borrower-financials-links-dropdown"
      >
        <FontAwesomeIcon icon={faLink} className="me-8" />
        Borrower links
      </Dropdown.Toggle>
      <Dropdown.Menu className="borrower-financials-tab__links-menu shadow-sm">
        <Dropdown.Header className="borrower-financials-tab__links-menu-header">
          Copy a link to send the borrower
        </Dropdown.Header>
        <BorrowerFinancialsLinksMenuItem
          label="Quarterly upload link"
          copied={copiedQuarterly}
          disabled={!borrowerId || isCopying}
          onSelect={() => runCopy(onCopyQuarterly)}
        />
        <BorrowerFinancialsLinksMenuItem
          label="Annual upload link"
          copied={copiedAnnual}
          disabled={!borrowerId || isCopying}
          onSelect={() => runCopy(onCopyAnnual)}
        />
        <BorrowerFinancialsLinksMenuItem
          label="Impact questionnaire link"
          copied={copiedImpact}
          disabled={!borrowerId || isCopying}
          onSelect={() => runCopy(onCopyImpact)}
        />
      </Dropdown.Menu>
    </Dropdown>
  );
}

export default BorrowerFinancialsLinksDropdown;