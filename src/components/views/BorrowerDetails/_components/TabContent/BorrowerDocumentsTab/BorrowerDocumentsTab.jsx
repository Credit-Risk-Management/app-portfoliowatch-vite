/* eslint-disable react-hooks/exhaustive-deps */
import { useMemo } from 'react';
import { Button } from 'react-bootstrap';
import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { $borrower } from '@src/consts/consts';
import { resolvePortfolioPageSize } from '@src/utils/portfolioTablePagination';
import { $documents, $documentsView } from '@src/signals';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import {
  formatUploadDate,
  getLoanNumber,
  handleDownloadDocument,
} from '@src/utils/documents.utils';
import { $borrowerDocumentsFilter, $borrowerDocumentsView } from '@src/components/views/BorrowerDetails/_helpers/borrowerDetail.consts';
import { fetchBorrowerDocuments } from '@src/components/views/BorrowerDetails/_helpers/borrowerDetail.resolvers';
import BorrowerTabPanelHeader from '../../BorrowerTabPanelHeader';
import * as financialEvents from '../BorrowerFinancialsTab/_helpers/borrowerFinancialsTab.events';
import { BorrowerDetailCardHeaderAction } from '../../BorrowerDetailCard/BorrowerDetailCard';
import {
  formatDocumentFileSizeDisplay,
  getBorrowerDocumentDisplay,
  openBorrowerDocumentView,
} from './_helpers/borrowerDocumentsTab.helpers';

const DOCUMENTS_DISPLAY_HEADERS = [
  { key: 'documentName', value: 'Document' },
  { key: 'loanNumber', value: 'Loan' },
  { key: 'uploadedAt', value: 'Uploaded' },
  { key: 'fileSize', value: 'Size' },
  { key: 'actions', value: '' },
];

export function BorrowerDocumentsTab() {
  const borrowerId = $borrower.value?.borrower?.id;

  useEffectAsync(async () => {
    if (borrowerId) {
      await fetchBorrowerDocuments(borrowerId);
    }
  }, [borrowerId]);

  useEffectAsync(async () => {
    const documentsList = $documents.value?.list || [];
    if (!documentsList.length) return;

    const page = $borrowerDocumentsFilter.value.page || 1;
    const pageLimit = resolvePortfolioPageSize($borrowerDocumentsFilter.value.limit);
    const pagesCount = Math.max(1, Math.ceil(documentsList.length / pageLimit));

    if (page > pagesCount) {
      $borrowerDocumentsFilter.update({ page: pagesCount });
    }
  }, [
    borrowerId,
    $documents.value?.list?.length,
    $borrowerDocumentsFilter.value.page,
    $borrowerDocumentsFilter.value.limit,
  ]);

  const loans = $borrower.value?.borrower?.loans || [];
  const documentsList = $documents.value?.list || [];
  const pageLimit = resolvePortfolioPageSize($borrowerDocumentsFilter.value.limit);
  const filterPage = $borrowerDocumentsFilter.value.page || 1;
  const pagesCount = Math.max(1, Math.ceil(documentsList.length / pageLimit));
  const currentPage = Math.min(filterPage, pagesCount);
  const paginatedDocuments = documentsList.slice(
    (currentPage - 1) * pageLimit,
    currentPage * pageLimit,
  );

  const downloadDocument = (doc) => {
    if (doc.source === 'borrowerFinancial' || doc.storageUrl) {
      const link = document.createElement('a');
      link.href = doc.storageUrl;
      link.download = doc.fileName || doc.documentName || 'document';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      handleDownloadDocument(doc.id, doc.fileName || doc.documentName);
    }
  };

  const documentsTableRows = useMemo(
    () => paginatedDocuments.map((doc) => {
      const { title, filename } = getBorrowerDocumentDisplay(doc);
      const loanLabel = getLoanNumber(doc.loanId, loans);
      const loanDisplay = loanLabel === '-' ? '—' : loanLabel;

      return {
        ...doc,
        documentName: (
          <div className="borrower-documents-table__cell">
            <span className="borrower-documents-table__pdf-badge" aria-hidden>
              PDF
            </span>
            <div className="borrower-documents-table__text">
              <div className="borrower-documents-table__title">{title}</div>
              <div className="borrower-documents-table__filename">{filename}</div>
            </div>
          </div>
        ),
        loanNumber: loanDisplay,
        uploadedAt: formatUploadDate(doc.uploadedAt),
        fileSize: formatDocumentFileSizeDisplay(doc.fileSize),
        actions: (
          <div className="d-flex align-items-center justify-content-end gap-3 flex-wrap">
            <BorrowerDetailCardHeaderAction
              onClick={(e) => {
                e.stopPropagation();
                openBorrowerDocumentView(doc, downloadDocument);
              }}
            >
              View
            </BorrowerDetailCardHeaderAction>
            <BorrowerDetailCardHeaderAction
              onClick={(e) => {
                e.stopPropagation();
                downloadDocument(doc);
              }}
            >
              Download
            </BorrowerDetailCardHeaderAction>
          </div>
        ),
      };
    }),
    [paginatedDocuments, loans],
  );

  const isLoading = $borrowerDocumentsView.value?.isTableLoading && !documentsList.length;

  if (isLoading) {
    return (
      <div className="borrower-tab-empty text-muted">Loading documents…</div>
    );
  }

  return (
    <section className="borrower-detail-tab-card borrower-detail-tab-card--flush-table borrower-documents-tab">
      <BorrowerTabPanelHeader
        title="Documents"
        count={documentsList.length}
        action={(
          <Button
            type="button"
            className="pw-btn pw-btn--secondary"
            size="sm"
            onClick={() => financialEvents.openSubmitFinancials(borrowerId)}
          >
            Upload
          </Button>
        )}
      />

      {documentsTableRows.length === 0 ? (
        <div className="borrower-tab-empty text-muted">No documents found for this borrower.</div>
      ) : (
        <PortfolioTableShell
          flush
          className="loans-list-shell borrower-detail-documents-table"
        >
          <SignalTable
            embedded
            paginationTone="light"
            paginationLayout="portfolio"
            paginationEntityLabel="documents"
            paginationPageLimitStorageKey="borrower-documents"
            $filter={$borrowerDocumentsFilter}
            $view={$borrowerDocumentsView}
            headers={DOCUMENTS_DISPLAY_HEADERS}
            rows={documentsTableRows}
            totalCount={documentsList.length}
            currentPage={currentPage}
            currentPageItemsCount={paginatedDocuments.length}
            itemsPerPageAmount={pageLimit}
            syncUrl={false}
          />
        </PortfolioTableShell>
      )}
    </section>
  );
}

export default BorrowerDocumentsTab;