import { Button } from 'react-bootstrap';
import {
  formatFinancialDate,
  getFinancialDocumentShortLabel,
} from '../_helpers/borrowerFinancialsTab.helpers';
import * as events from '../_helpers/borrowerFinancialsTab.events';
import BorrowerFinancialsLinksDropdown from './BorrowerFinancialsLinksDropdown';

const mobileDocumentLabel = (documentType) => {
  if (documentType === 'incomeStatementQuarterly') return 'Income statement (Q)';
  return getFinancialDocumentShortLabel(documentType);
};

const formatDocumentsLine = (documents) => {
  const labels = (documents || []).map((doc) => mobileDocumentLabel(doc.documentType));
  return labels.length ? labels.join(', ') : null;
};

const BorrowerFinancialsMobile = ({
  borrowerId,
  financials,
  totalCount,
  isLoading,
  copiedQuarterly,
  copiedAnnual,
  copiedImpact,
}) => (
  <div className="borrower-financials-mobile d-md-none">
    <div className="borrower-financials-mobile__actions">
      <Button
        type="button"
        variant="primary"
        className="pw-btn pw-btn--primary borrower-financials-mobile__submit"
        onClick={() => events.openSubmitFinancials(borrowerId)}
      >
        Submit financials
      </Button>
      <BorrowerFinancialsLinksDropdown
        borrowerId={borrowerId}
        copiedQuarterly={copiedQuarterly}
        copiedAnnual={copiedAnnual}
        copiedImpact={copiedImpact}
        onCopyQuarterly={() => events.handleCopyQuarterlyUploadLink(borrowerId)}
        onCopyAnnual={() => events.handleCopyAnnualUploadLink(borrowerId)}
        onCopyImpact={() => events.handleCreateImpactQuestionnairePublicLink(borrowerId)}
        className="borrower-financials-mobile__links"
      />
    </div>

    {isLoading ? (
      <p className="borrower-tab-empty text-muted mb-0">Loading financial history…</p>
    ) : null}

    {!isLoading && financials.length === 0 ? (
      <p className="borrower-tab-empty text-muted mb-0">
        No financial history records found. Submit financials to start tracking history.
      </p>
    ) : null}

    {!isLoading && financials.length > 0 ? (
      <section className="borrower-financials-mobile__card" aria-label="Financial submissions">
        <header className="borrower-financials-mobile__header">
          <h2 className="borrower-financials-mobile__title">Financial submissions</h2>
          <span className="borrower-financials-mobile__count">{totalCount}</span>
        </header>

        <ul className="borrower-financials-mobile__list list-unstyled mb-0">
          {financials.map((financial) => {
            const dscrVal = financial.debtService != null && financial.debtService !== ''
              ? parseFloat(financial.debtService)
              : null;
            const dscrLow = dscrVal != null && dscrVal < 1.25;
            const documentsLine = formatDocumentsLine(financial.documents);
            const submittedLine = [
              financial.submittedAt ? `Submitted ${formatFinancialDate(financial.submittedAt)}` : null,
              financial.accountabilityScore != null && financial.accountabilityScore !== ''
                ? `Score ${financial.accountabilityScore}`
                : null,
            ].filter(Boolean).join(' · ');

            return (
              <li key={financial.id} className="borrower-financials-mobile__item">
                <button
                  type="button"
                  className="borrower-financials-mobile__row"
                  onClick={() => events.onFinancialRowClick(borrowerId, financial)}
                >
                  <div className="borrower-financials-mobile__main">
                    <div className="borrower-financials-mobile__period">
                      {formatFinancialDate(financial.asOfDate)}
                    </div>
                    {submittedLine ? (
                      <p className="borrower-financials-mobile__meta mb-0">{submittedLine}</p>
                    ) : null}
                    {documentsLine ? (
                      <p className="borrower-financials-mobile__documents mb-0">{documentsLine}</p>
                    ) : null}
                  </div>
                  <div className="borrower-financials-mobile__dscr">
                    <span className="borrower-financials-mobile__dscr-label">DSCR</span>
                    <span
                      className={`borrower-financials-mobile__dscr-value${
                        dscrLow ? ' borrower-financials-mobile__dscr-value--low' : ''
                      }`}
                    >
                      {dscrVal != null ? dscrVal.toFixed(2) : '—'}
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    ) : null}
  </div>
);

export default BorrowerFinancialsMobile;