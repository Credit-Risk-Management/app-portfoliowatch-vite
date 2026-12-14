import { useMemo } from 'react';
import { Button } from 'react-bootstrap';
import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { $borrower } from '@src/consts/consts';
import { $borrowerFinancials, $borrowerFinancialsView } from '@src/signals';
import { formatCurrency } from '@src/utils/formatCurrency';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $borrowerFinancialsFilter, $borrowerFinancialsTableView } from '@src/components/views/BorrowerDetails/_helpers/borrowerDetail.consts';
import { resolvePortfolioPageSize } from '@src/utils/portfolioTablePagination';
import * as consts from './_helpers/borrowerFinancialsTab.consts';
import * as events from './_helpers/borrowerFinancialsTab.events';
import * as resolvers from './_helpers/borrowerFinancialsTab.resolvers';
import * as impactQuestionnaireModalEvents from '../../ImpactQuestionnaireModal/_helpers/impactQuestionnaireModal.events';
import BorrowerFinancialsLinksDropdown from './_components/BorrowerFinancialsLinksDropdown';
import BorrowerFinancialsMobile from './_components/BorrowerFinancialsMobile';
import {
  BORROWER_FINANCIALS_DISPLAY_HEADERS,
  formatFinancialDate,
  getFinancialDocumentShortLabel,
} from './_helpers/borrowerFinancialsTab.helpers';

export function BorrowerFinancialsTab() {
  const borrowerId = $borrower.value?.borrower?.id;
  const copiedQuarterly = useFycSignalValue(consts.$copiedLink);
  const copiedAnnual = useFycSignalValue(consts.$copiedAnnualLink);
  const copiedImpact = useFycSignalValue(consts.$copiedImpactQuestionnaireLink);

  useEffectAsync(async () => {
    if (!borrowerId) return;
    await resolvers.fetchPermanentUploadLink(borrowerId);
  }, [borrowerId]);

  useEffectAsync(async () => {
    if (!borrowerId) return;
    await resolvers.fetchFinancialHistory();
  }, [
    borrowerId,
    $borrowerFinancialsFilter.value.page,
    $borrowerFinancialsFilter.value.limit,
    $borrowerFinancialsFilter.value.sortKey,
    $borrowerFinancialsFilter.value.sortDirection,
  ]);

  useEffectAsync(async () => {
    if (!borrowerId) return;
    if ($borrowerFinancialsView.value?.refreshTrigger > 0) {
      await resolvers.fetchFinancialHistory();
    }
  }, [$borrowerFinancialsView.value?.refreshTrigger, borrowerId]);

  const financialsList = $borrowerFinancials.value?.list || [];

  const financialsTableRows = useMemo(
    () => financialsList.map((financial) => {
      const dscrVal = financial.debtService != null && financial.debtService !== ''
        ? parseFloat(financial.debtService)
        : null;
      const docLabels = (financial.documents || []).map(
        (doc) => getFinancialDocumentShortLabel(doc.documentType),
      );

      return {
        ...financial,
        asOfDate: (
          <span className="borrower-financials-tab__cell borrower-financials-tab__cell--emphasis">
            {formatFinancialDate(financial.asOfDate)}
          </span>
        ),
        submittedAt: formatFinancialDate(financial.submittedAt),
        docTypes: docLabels.length ? (
          <div className="borrower-financials-tab__documents">
            {docLabels.map((label) => (
              <div key={`${financial.id}-${label}`} className="borrower-financials-tab__document-line">
                {label}
              </div>
            ))}
          </div>
        ) : '—',
        accountabilityScore: (
          <span className="portfolio-table-numeric borrower-financials-tab__cell borrower-financials-tab__cell--emphasis d-block text-end">
            {financial.accountabilityScore ?? '—'}
          </span>
        ),
        grossRevenue: (
          <span className="portfolio-table-numeric borrower-financials-tab__cell borrower-financials-tab__cell--emphasis d-block text-end">
            {formatCurrency(financial.grossRevenue) || '—'}
          </span>
        ),
        netIncome: (
          <span className="portfolio-table-numeric borrower-financials-tab__cell borrower-financials-tab__cell--emphasis d-block text-end">
            {formatCurrency(financial.netIncome) || '—'}
          </span>
        ),
        ebitda: (
          <span className="portfolio-table-numeric borrower-financials-tab__cell borrower-financials-tab__cell--emphasis d-block text-end">
            {formatCurrency(financial.ebitda) || '—'}
          </span>
        ),
        debtService: (
          <span className={`portfolio-table-numeric borrower-financials-tab__cell borrower-financials-tab__cell--emphasis d-block text-end${
            dscrVal != null && dscrVal < 1.25 ? ' text-danger' : ''
          }`}
          >
            {dscrVal != null ? dscrVal.toFixed(2) : '—'}
          </span>
        ),
      };
    }),
    [financialsList],
  );

  const isLoading = $borrowerFinancials.value?.isLoading && !financialsList.length;
  const financialsTotal = $borrowerFinancials.value?.totalCount ?? financialsList.length;
  const financialsPageLimit = resolvePortfolioPageSize($borrowerFinancialsFilter.value.limit);

  const linksDropdownProps = {
    borrowerId,
    copiedQuarterly,
    copiedAnnual,
    copiedImpact,
    onCopyQuarterly: () => events.handleCopyQuarterlyUploadLink(borrowerId),
    onCopyAnnual: () => events.handleCopyAnnualUploadLink(borrowerId),
    onCopyImpact: () => events.handleCreateImpactQuestionnairePublicLink(borrowerId),
  };

  return (
    <>
      <BorrowerFinancialsMobile
        financials={financialsList}
        totalCount={financialsTotal}
        isLoading={isLoading}
        {...linksDropdownProps}
      />

      <section className="borrower-detail-tab-card borrower-detail-tab-card--flush-table borrower-financials-tab d-none d-md-block">
        <div className="borrower-financials-tab__toolbar">
          <div className="borrower-financials-tab__toolbar-start">
            <Button
              type="button"
              variant="primary"
              className="pw-btn pw-btn--primary me-8"
              size="sm"
              onClick={() => events.openSubmitFinancials(borrowerId)}
            >
              Submit financials
            </Button>
            <BorrowerFinancialsLinksDropdown {...linksDropdownProps} />
          </div>
          <Button
            variant="link"
            className="borrower-financials-tab__enter-in-app p-0"
            size="sm"
            onClick={() => impactQuestionnaireModalEvents.openImpactQuestionnaire()}
          >
            Enter in app
          </Button>
        </div>

        {isLoading && (
          <div className="borrower-tab-empty text-muted">Loading financial history…</div>
        )}
        {!isLoading && financialsTableRows.length === 0 && (
          <div className="borrower-tab-empty text-muted">
            No financial history records found. Submit financials to start tracking history.
          </div>
        )}
        {!isLoading && financialsTableRows.length > 0 && (
          <PortfolioTableShell
            flush
            className="loans-list-shell borrower-detail-financials-table"
          >
            <SignalTable
              embedded
              paginationTone="light"
              paginationLayout="portfolio"
              paginationEntityLabel="financials"
              paginationPageLimitStorageKey="borrower-financials"
              $filter={$borrowerFinancialsFilter}
              $view={$borrowerFinancialsTableView}
              headers={BORROWER_FINANCIALS_DISPLAY_HEADERS}
              rows={financialsTableRows}
              totalCount={financialsTotal}
              currentPage={$borrowerFinancialsFilter.value.page}
              currentPageItemsCount={financialsTableRows.length}
              itemsPerPageAmount={financialsPageLimit}
              syncUrl={false}
              onRowClick={(financial) => events.onFinancialRowClick(borrowerId, financial)}
            />
          </PortfolioTableShell>
        )}
      </section>
    </>
  );
}

export default BorrowerFinancialsTab;