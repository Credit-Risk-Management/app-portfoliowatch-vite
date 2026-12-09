/* eslint-disable react-hooks/exhaustive-deps */
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { useMemo } from 'react';
import SignalTable from '@src/components/global/SignalTable';
import ContextMenu from '@src/components/global/ContextMenu';
import { faEye, faTrash } from '@fortawesome/free-solid-svg-icons';
import {
  formatFileSize,
  formatUploadDate,
  formatFinancialDocumentType,
  handleDownloadDocument,
  triggerBrowserFileDownload,
} from '@src/utils/documents.utils';
import { resolvePortfolioPageSize } from '@src/utils/portfolioTablePagination';
import { fetchGuarantorDocuments } from './_helpers/guarantorDocuments.resolvers';
import { $guarantorDocumentsDetails, $guarantorDocumentsView, $guarantorDocumentsFilter, GUARANTOR_DOCUMENTS_TABLE_HEADERS } from './_helpers/guarantorDocuments.consts';
import { handleDocumentRowClick } from './_helpers/guarantorDocuments.events';

export function GuarantorDocuments() {
  useEffectAsync(async () => {
    await fetchGuarantorDocuments();
  }, []);

  const documentsList = $guarantorDocumentsDetails.value?.list || [];
  const pageLimit = resolvePortfolioPageSize($guarantorDocumentsFilter.value.limit);
  const filterPage = $guarantorDocumentsFilter.value.page || 1;
  const pagesCount = Math.max(1, Math.ceil(documentsList.length / pageLimit));
  const currentPage = Math.min(filterPage, pagesCount);
  const paginatedDocuments = documentsList.slice(
    (currentPage - 1) * pageLimit,
    currentPage * pageLimit,
  );

  const documentsTableRows = useMemo(
    () => paginatedDocuments.map((doc) => ({
      ...doc,
      fileName: doc.fileName,
      documentType: formatFinancialDocumentType(doc.documentType),
      uploadedAt: formatUploadDate(doc.uploadedAt),
      fileSize: formatFileSize(Number(doc.fileSize)),
      actions: (
        <ContextMenu
          items={[
            { label: 'View', icon: faEye, action: 'download' },
            { label: 'Delete', icon: faTrash, action: 'delete' },
          ]}
          onItemClick={(item) => {
            if (item.action === 'download') {
              if (doc.storageUrl) {
                triggerBrowserFileDownload(doc.storageUrl, doc.documentName || doc.fileName || 'document');
              } else {
                handleDownloadDocument(doc.id, doc.documentName);
              }
            } else if (item.action === 'delete') {
              $guarantorDocumentsDetails.update({ selectedDocument: doc });
              $guarantorDocumentsView.update({ showDeleteModal: true });
            }
          }}
        />
      ),
    })),
    [paginatedDocuments],
  );
  const isLoading = $guarantorDocumentsView.value?.isTableLoading && !$guarantorDocumentsDetails.value?.list?.length;

  if (isLoading) {
    return (
      <div className="text-center py-32">
        <p className="text-muted">Loading documents...</p>
      </div>
    );
  }

  if (documentsTableRows.length === 0) {
    return (
      <div className="text-center py-32">
        <p className="text-muted mb-0">No documents found for this borrower.</p>
      </div>
    );
  }
  return (
    <SignalTable
      embedded
      paginationTone="light"
      paginationLayout="portfolio"
      paginationEntityLabel="documents"
      paginationPageLimitStorageKey="guarantor-documents"
      syncUrl={false}
      $filter={$guarantorDocumentsFilter}
      $view={$guarantorDocumentsView}
      headers={GUARANTOR_DOCUMENTS_TABLE_HEADERS}
      rows={documentsTableRows}
      totalCount={documentsList.length}
      currentPage={currentPage}
      currentPageItemsCount={paginatedDocuments.length}
      itemsPerPageAmount={pageLimit}
      onRowClick={handleDocumentRowClick}
    />
  );
}
export default GuarantorDocuments;
