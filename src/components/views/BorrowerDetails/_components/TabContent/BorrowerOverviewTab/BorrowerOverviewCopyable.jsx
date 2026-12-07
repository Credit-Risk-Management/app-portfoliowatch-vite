import { useState, useCallback } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCopy, faCheck } from '@fortawesome/free-solid-svg-icons';
import { successAlert, dangerAlert } from '@src/components/global/Alert/_helpers/alert.events';

const BorrowerOverviewCopyable = ({
  copyValue,
  children,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!copyValue) return;
    try {
      await navigator.clipboard.writeText(String(copyValue));
      successAlert('Copied to clipboard');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      dangerAlert('Could not copy');
    }
  }, [copyValue]);

  if (!copyValue) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span className={`borrower-overview-copyable ${className}`.trim()}>
      {children}
      <button
        type="button"
        className="borrower-overview-copyable__btn"
        onClick={handleCopy}
        aria-label="Copy to clipboard"
      >
        <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
      </button>
    </span>
  );
};

export default BorrowerOverviewCopyable;