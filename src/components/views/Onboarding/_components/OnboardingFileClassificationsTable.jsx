import { Button, Col, Row, Spinner } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import SignalTable from '@src/components/global/SignalTable';
import {
  $onboardingFileDrafts,
  $onboardingFiles,
  $onboardingFileView,
  $onboardingRunDetail,
  $onboardingScan,
  DIFF_STATUS_BADGE,
  FILE_TABLE_HEADERS,
  GEMINI_SCAN_STATUS_BADGE,
} from '../_helpers/onboarding.consts';
import {
  handleSaveFileDocumentType,
  handleStartFileScan,
  markFileDocumentTypeDirty,
} from '../_helpers/onboarding.events';
import OnboardingStatusBadge from './OnboardingStatusBadge';
import {
  canSaveFileDocumentType,
  documentTypeOptionsForFile,
  filesForTaskScan,
  formatDocumentTypeConfidence,
  geminiScanStatusLabel,
  paginateList,
} from '../_helpers/onboarding.helpers';

const OnboardingFileClassificationsTable = ({
  files,
  $filter,
  $selectionView,
  showFolderColumn = true,
  showScanControls = true,
  scanAllOmitsFileIds = true,
  emptyMessage = 'No files uploaded for this run yet.',
}) => {
  const runId = $onboardingRunDetail.value.run?.id;
  const documentTypeOptions = $onboardingFiles.value.documentTypeOptions || [];
  const drafts = $onboardingFileDrafts.value || {};
  const { isTableLoading, hasLoaded, savingFileId } = $onboardingFileView.value;
  const scanBusy = $onboardingScan.value.isInFlight;
  const fileList = showScanControls ? filesForTaskScan(files) : (files || []);
  const showEmpty = hasLoaded && !isTableLoading && fileList.length === 0;

  const { items: pageFiles, totalCount, currentPage, pageLimit } = paginateList(
    fileList,
    $filter.value.page,
    $filter.value.limit,
  );

  const headers = showFolderColumn
    ? FILE_TABLE_HEADERS
    : FILE_TABLE_HEADERS.filter((header) => header.key !== 'folder');

  const visibleIds = new Set(fileList.map((file) => file.id));
  const selectedIds = ($selectionView.value.selectedItems || [])
    .map((row) => row.id)
    .filter((id) => visibleIds.has(id));
  const allScopeIds = fileList.map((file) => file.id);

  const rows = pageFiles.map((file) => {
    const draft = drafts[file.id] || '';
    const isSaving = savingFileId === file.id;
    const canSave = canSaveFileDocumentType(file.documentType, draft, isSaving);
    return {
      id: file.id,
      fileName: file.fileName,
      folder: file.folder || '—',
      borrowerName: file.borrowerName || '—',
      documentType: () => (
        <div>
          <div className="d-flex align-items-center gap-8">
            <div className="flex-grow-1">
              <SelectInput
                name={file.id}
                signal={$onboardingFileDrafts}
                options={documentTypeOptionsForFile(documentTypeOptions, file.documentType)}
                value={draft}
                notClearable
                isPortal
                placeholder="Select type"
                isDisabled={isSaving}
                onChange={() => markFileDocumentTypeDirty(file.id)}
              />
            </div>
            <button
              type="button"
              className="btn btn-sm pw-btn pw-btn--secondary text-nowrap"
              disabled={!canSave}
              onClick={(event) => {
                event.stopPropagation();
                handleSaveFileDocumentType(file.id, runId);
              }}
            >
              {isSaving && (
                <Spinner animation="border" size="sm" className="me-8" role="status" aria-hidden />
              )}
              {isSaving ? 'Saving…' : 'Save'}
            </button>
          </div>
          {file.financialTarget === 'guarantor' && (
            <div className="small text-info-200 mt-8">Guarantor financials</div>
          )}
        </div>
      ),
      confidence: formatDocumentTypeConfidence(file.documentTypeConfidence),
      diffStatus: () => (
        <OnboardingStatusBadge badgeMap={DIFF_STATUS_BADGE} statusKey={file.diffStatus} />
      ),
      geminiScan: () => (
        <div>
          <OnboardingStatusBadge badgeMap={GEMINI_SCAN_STATUS_BADGE} statusKey={file.geminiScanStatus}>
            {geminiScanStatusLabel(file.geminiScanStatus)}
          </OnboardingStatusBadge>
          {file.geminiScanError && (
            <div className="small text-danger mt-8">{file.geminiScanError}</div>
          )}
          {(file.geminiScanWarnings || []).includes('MISSING_COVENANTS') && (
            <div className="small text-warning mt-8">
              Loan covenants are not set.
              {file.scanLoanId && (
                <>
                  {' '}
                  <Link to={`/loans/${file.scanLoanId}`} className="link-warning">
                    Set on loan
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      ),
    };
  });

  const onScanAll = () => {
    if (!runId) return;
    const fileIds = scanAllOmitsFileIds ? undefined : allScopeIds;
    handleStartFileScan(runId, fileIds, { followPfsPackageCompanions: false });
  };

  const onScanSelected = () => {
    if (!runId || !selectedIds.length) return;
    handleStartFileScan(runId, selectedIds, { followPfsPackageCompanions: true });
  };

  if (showEmpty) {
    return <p className="text-info-200 mb-0">{emptyMessage}</p>;
  }

  return (
    <>
      {showScanControls && (
        <Row className="mb-8 align-items-center justify-content-between">
          <Col xs="auto" className="d-flex flex-wrap gap-8">
            <Button
              type="button"
              variant="outline-secondary"
              className="pw-btn pw-btn--secondary"
              size="sm"
              disabled={scanBusy || !fileList.length}
              onClick={onScanAll}
            >
              Scan all
            </Button>
            <Button
              type="button"
              variant="outline-secondary"
              className="pw-btn pw-btn--secondary"
              size="sm"
              disabled={scanBusy || !selectedIds.length}
              onClick={onScanSelected}
            >
              Scan selected
            </Button>
            {scanBusy && (
              <span className="text-info-200 small align-self-center d-inline-flex align-items-center">
                <Spinner animation="border" size="sm" className="me-8" role="status" aria-hidden />
                Scanning…
              </span>
            )}
          </Col>
        </Row>
      )}
      <SignalTable
        $filter={$filter}
        $view={$selectionView}
        headers={headers}
        rows={rows}
        hasCheckboxes={showScanControls}
        hasPagination
        syncUrl={false}
        totalCount={totalCount}
        currentPage={currentPage}
        currentPageItemsCount={pageFiles.length}
        itemsPerPageAmount={pageLimit}
        rowCursor="default"
        paginationTone="light"
        paginationLayout="portfolio"
        paginationEntityLabel="files"
        paginationIncludeEntityInRange={false}
        paginationPageLimitStorageKey="onboarding-files"
      />
    </>
  );
};

export default OnboardingFileClassificationsTable;
