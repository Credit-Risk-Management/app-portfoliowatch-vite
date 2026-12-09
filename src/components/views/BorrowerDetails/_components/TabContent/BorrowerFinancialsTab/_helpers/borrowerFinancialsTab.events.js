import { $borrowerFinancialsView } from '@src/signals';
import { successAlert, dangerAlert } from '@src/components/global/Alert/_helpers/alert.events';
import borrowersApi from '@src/api/borrowers.api';
import { createUploadLink } from '@src/api/borrowerFinancialUploadLink.api';
import {
  buildAnnualBorrowerTestUploadLinkOptions,
  buildQuarterlyUploadLinkOptions,
} from '@src/constants/financialSubmissionRequirements';
import { openCreatePublicUploadLinkModal } from '@src/components/views/BorrowerDetails/_components/CreatePublicUploadLinkModal/_helpers/createPublicUploadLinkModal.events';
import { openCreateQuarterlyPublicUploadLinkModal } from '@src/components/views/BorrowerDetails/_components/CreateQuarterlyPublicUploadLinkModal/_helpers/createQuarterlyPublicUploadLinkModal.events';
import * as consts from './borrowerFinancialsTab.consts';
import { getUploadLinkUrl, getUploadedFinancialDocumentIds } from './borrowerFinancialsTab.helpers';
import * as resolvers from './borrowerFinancialsTab.resolvers';

const COPIED_RESET_MS = 2000;

export const openSubmitFinancials = (borrowerId) => {
  $borrowerFinancialsView.update({
    activeModalKey: 'submitFinancials',
    currentBorrowerId: borrowerId,
    isEditMode: false,
    editingFinancialId: null,
  });
};

export const onFinancialRowClick = (borrowerId, financial) => {
  $borrowerFinancialsView.update({
    activeModalKey: 'submitFinancials',
    isEditMode: true,
    currentBorrowerId: borrowerId,
    editingFinancialId: financial?.id,
  });
};

export const openDeleteFinancialModal = (financial) => {
  $borrowerFinancialsView.update({
    activeModalKey: 'deleteFinancials',
    pendingDeleteFinancial: financial,
    isDeletingBorrowerFinancial: false,
  });
};

export const closeDeleteFinancialModal = () => {
  $borrowerFinancialsView.update({
    activeModalKey: null,
    pendingDeleteFinancial: null,
    isDeletingBorrowerFinancial: false,
  });
};

export const openExtractFinancialsModal = (financial) => {
  consts.$extractSelectedDocumentIds.update(getUploadedFinancialDocumentIds(financial));
  $borrowerFinancialsView.update({
    activeModalKey: 'extractFinancials',
    pendingExtractFinancial: financial,
  });
};

export const closeExtractFinancialsModal = () => {
  if (consts.$financialRowActionInProgress.value.action === 'extract') return;
  consts.$extractSelectedDocumentIds.update([]);
  $borrowerFinancialsView.update({
    activeModalKey: null,
    pendingExtractFinancial: null,
  });
};

export const toggleExtractDocumentSelection = (documentId) => {
  if (!documentId) return;
  const selected = consts.$extractSelectedDocumentIds.value || [];
  if (selected.includes(documentId)) {
    consts.$extractSelectedDocumentIds.update(selected.filter((id) => id !== documentId));
    return;
  }
  consts.$extractSelectedDocumentIds.update([...selected, documentId]);
};

export const openNoPriorExtractionModal = (financial) => {
  $borrowerFinancialsView.update({
    activeModalKey: 'noPriorExtraction',
    pendingRerunFinancial: financial,
  });
};

export const closeNoPriorExtractionModal = () => {
  $borrowerFinancialsView.update({
    activeModalKey: null,
    pendingRerunFinancial: null,
  });
};

export const openRerunCalculationsModal = (financial) => {
  $borrowerFinancialsView.update({
    activeModalKey: 'rerunCalculations',
    pendingRerunCalculationsFinancial: financial,
  });
};

export const closeRerunCalculationsModal = () => {
  $borrowerFinancialsView.update({
    activeModalKey: null,
    pendingRerunCalculationsFinancial: null,
  });
};

export const confirmRerunCalculations = async () => {
  const pending = $borrowerFinancialsView.value.pendingRerunCalculationsFinancial;
  if (!pending?.id) return;
  await resolvers.rerunFinancialCalculations(pending.id);
};

export const handleExtractClick = (financial) => {
  openExtractFinancialsModal(financial);
};

export const handleRerunCalculationsClick = (financial) => {
  if (financial?.canRerunCalculations) {
    openRerunCalculationsModal(financial);
    return;
  }
  openNoPriorExtractionModal(financial);
};

export const confirmRunExtractionFromModal = (financial) => {
  closeNoPriorExtractionModal();
  openExtractFinancialsModal(financial);
};

export const confirmExtractFinancials = async (borrowerId) => {
  const pending = $borrowerFinancialsView.value.pendingExtractFinancial;
  const documentIds = consts.$extractSelectedDocumentIds.value || [];
  if (!borrowerId || !pending?.id) return;
  if (!documentIds.length) {
    dangerAlert('Select at least one document to extract.');
    return;
  }
  await resolvers.rerunFinancialExtract(pending.id, documentIds);
};

export const handleFinancialRowAction = async (financial, action) => {
  if (!financial) return;
  if (action === 'extract') {
    handleExtractClick(financial);
    return;
  }
  if (action === 'rerunCalculations') {
    handleRerunCalculationsClick(financial);
    return;
  }
  if (action === 'delete') {
    openDeleteFinancialModal(financial);
  }
};

export const handleCopyPermanentLink = async (isAnnualLink = false) => {
  const url = getUploadLinkUrl();
  if (!url) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(url);
      if (isAnnualLink) {
        consts.$copiedAnnualLink.update(true);
        setTimeout(() => consts.$copiedAnnualLink.update(false), COPIED_RESET_MS);
      } else {
        consts.$copiedLink.update(true);
        setTimeout(() => consts.$copiedLink.update(false), COPIED_RESET_MS);
      }
      setTimeout(() => consts.$copiedLink.update(false), COPIED_RESET_MS);
    } else {
      const tempInput = document.createElement('input');
      tempInput.value = url;
      tempInput.style.position = 'fixed';
      tempInput.style.opacity = '0';
      tempInput.style.left = '-999999px';
      document.body.appendChild(tempInput);
      tempInput.select();
      tempInput.setSelectionRange(0, 99999);
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      consts.$copiedLink.update(true);
      successAlert('Copied', 'toast');
      setTimeout(() => consts.$copiedLink.update(false), COPIED_RESET_MS);
    }
  } catch (error) {
    successAlert('Failed to copy link', 'toast');
  }
};

/** @param {'quarterly'|'annual'|'impact'} linkKind */
const copyToClipboard = async (url, linkKind = 'quarterly') => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(url);
  } else {
    const tempInput = document.createElement('input');
    tempInput.value = url;
    tempInput.style.cssText = 'position:fixed;opacity:0;left:-999999px';
    document.body.appendChild(tempInput);
    tempInput.select();
    tempInput.setSelectionRange(0, 99999);
    document.execCommand('copy');
    document.body.removeChild(tempInput);
  }
  if (linkKind === 'annual') {
    consts.$copiedAnnualLink.update(true);
    setTimeout(() => consts.$copiedAnnualLink.update(false), COPIED_RESET_MS);
  } else if (linkKind === 'impact') {
    consts.$copiedImpactQuestionnaireLink.update(true);
    setTimeout(() => consts.$copiedImpactQuestionnaireLink.update(false), COPIED_RESET_MS);
  } else {
    consts.$copiedLink.update(true);
    setTimeout(() => consts.$copiedLink.update(false), COPIED_RESET_MS);
  }
};

export const handleCreateQuarterlyUploadLink = (borrowerId) => {
  openCreateQuarterlyPublicUploadLinkModal(borrowerId);
};

export const handleCreateAnnualUploadLink = (borrowerId) => {
  openCreatePublicUploadLinkModal(borrowerId);
};

const createPublicUploadUrl = async (borrowerId, options) => {
  const response = await createUploadLink(borrowerId, options);
  const data = response?.data ?? response;
  const token = data?.token;
  const ok = (response?.status === 'success' || response?.success) && token;
  if (!ok) {
    throw new Error('Could not create upload link.');
  }
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return `${baseUrl}/upload-financials/${token}`;
};

export const handleCopyQuarterlyUploadLink = async (borrowerId) => {
  if (!borrowerId) return;
  try {
    const publicUrl = await createPublicUploadUrl(
      borrowerId,
      buildQuarterlyUploadLinkOptions(),
    );
    await copyToClipboard(publicUrl, 'quarterly');
  } catch (error) {
    dangerAlert(error?.message || 'Failed to copy quarterly link.');
  }
};

export const handleCopyAnnualUploadLink = async (borrowerId) => {
  if (!borrowerId) return;
  try {
    const publicUrl = await createPublicUploadUrl(
      borrowerId,
      buildAnnualBorrowerTestUploadLinkOptions(),
    );
    await copyToClipboard(publicUrl, 'annual');
  } catch (error) {
    dangerAlert(error?.message || 'Failed to copy annual link.');
  }
};

export const handleCreateImpactQuestionnairePublicLink = async (borrowerId) => {
  if (!borrowerId) return;
  try {
    const response = await borrowersApi.ensureImpactQuestionnaireLink(borrowerId);
    const data = response?.data ?? response;
    const token = data?.token;
    if (response?.success && token) {
      const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
      const publicUrl = `${baseUrl}/impact-questionnaire/${token}`;
      await copyToClipboard(publicUrl, 'impact');
    } else {
      dangerAlert('Could not create impact questionnaire link.');
    }
  } catch (error) {
    dangerAlert(error?.message || 'Failed to create impact questionnaire link.');
  }
};

export const handleExportExcel = async (borrowerId) => {
  if (!borrowerId) return;
  try {
    consts.$isExportingExcel.update(true);
    await resolvers.exportFinancialsExcel(borrowerId);
  } catch (error) {
    dangerAlert('Failed to export Excel file');
  } finally {
    consts.$isExportingExcel.update(false);
  }
};
