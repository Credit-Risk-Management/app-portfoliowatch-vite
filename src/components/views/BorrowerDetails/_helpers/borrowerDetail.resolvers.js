import { $borrower } from '@src/consts/consts';
import {
  $contacts,
  $documents,
  $relationshipManagers,
  $borrowerFinancials,
  $borrowerFinancialsView,
  $borrowerFinancialsForm,
} from '@src/signals';
import { borrowersApiBase, borrowersSearchGetAll } from '@src/api/borrowers.api';
import contactsApi from '@src/api/contacts.api';
import documentsApi from '@src/api/documents.api';
import borrowerFinancialsApi from '@src/api/borrowerFinancials.api';
import borrowerFinancialDocumentsApi from '@src/api/borrowerFinancialDocuments.api';
import relationshipManagersApi from '@src/api/relationshipManagers.api';
import loansApi from '@src/api/loans.api';
import { dangerAlert } from '@src/components/global/Alert/_helpers/alert.events';
import { auth } from '@src/utils/firebase';
import { $global } from '@src/signals';
import { waitForAuthCurrentUser } from '@src/utils/auth.utils';
import { formatUserFacingApiError, shouldSurfaceApiFetchError } from '@src/utils/apiError.utils';
import { withApiRetry } from '@src/utils/apiRetry.utils';
import { formatFinancialDocumentType } from '@src/utils/documents.utils';
import {
  $borrowerDetailView,
  $borrowerDocumentsView,
  $borrowerDocumentsFilter,
  $borrowerFinancialsFilter,
  $borrowerFinancialsTableView,
  $borrowerLoansFilter,
  $borrowerLoansView,
} from './borrowerDetail.consts';
import { $loanWatchScoreBreakdowns } from '../_components/TabContent/BorrowerLoansTab/_helpers/loanCard.consts';
import * as submitFinancialsModalConsts from '../_components/SubmitFinancialsModal/_helpers/submitFinancialsModal.consts';

let borrowerDetailFetchKey = null;
let borrowerDetailFetchPromise = null;

export const fetchBorrowerDetail = async (borrowerId) => {
  if (!borrowerId) return;

  if (borrowerDetailFetchPromise && borrowerDetailFetchKey === borrowerId) {
    return borrowerDetailFetchPromise;
  }

  borrowerDetailFetchKey = borrowerId;
  borrowerDetailFetchPromise = (async () => {
  try {
    $borrower.update({ isLoading: true });

    if (!auth.currentUser) {
      if (!$global.value.isSignedIn) {
        $borrower.update({ isLoading: false });
        return;
      }
      try {
        await waitForAuthCurrentUser();
      } catch {
        $borrower.update({ isLoading: false });
        return;
      }
    }

    const existingManagers = $relationshipManagers.value?.list;
    const managersRequest = Array.isArray(existingManagers) && existingManagers.length > 0
      ? Promise.resolve({ data: existingManagers })
      : relationshipManagersApi.getAll();

    const [borrowerResponse, contactsResponse, managersResponse] = await withApiRetry(() => Promise.all([
      borrowersApiBase.getById(borrowerId),
      contactsApi.getByBorrowerId(borrowerId),
      managersRequest,
    ]));

    let borrowerData = borrowerResponse?.data || borrowerResponse;

    try {
      const listResponse = await borrowersSearchGetAll({
        searchTerm: borrowerData?.borrowerId || borrowerData?.name || '',
        page: 1,
        limit: 25,
      });
      const listRow = (listResponse?.data || []).find((row) => row.id === borrowerId);
      if (listRow) {
        borrowerData = {
          ...borrowerData,
          clientRiskRating: listRow.clientRiskRating ?? borrowerData.clientRiskRating,
          totalBalance: listRow.totalBalance ?? borrowerData.totalBalance,
          loanCount: listRow.loanCount ?? borrowerData.loanCount,
          quarterlyPackageComplete: listRow.quarterlyPackageComplete,
          quarterlyPackagesOnFile: listRow.quarterlyPackagesOnFile,
          impactQuestionnaireComplete: listRow.impactQuestionnaireComplete,
          taxReturn2025Complete: listRow.taxReturn2025Complete,
        };
      }
    } catch (listError) {
      console.warn('Borrower list enrichment skipped:', listError);
    }

    $borrower.update({
      borrower: {
        ...borrowerData,
        guarantors: borrowerData?.guarantors?.map((guarantor) => ({
          ...guarantor,
          loans: guarantor.guarantorToLoans.map((loan) => loan.loan),
        })) || [],
      },
      isLoading: false,
    });
    $contacts.update({ list: contactsResponse?.data || contactsResponse || [] });
    $relationshipManagers.update({ list: managersResponse?.data || [] });
  } catch (error) {
    console.error('Failed to fetch borrower detail:', error);
    $borrower.update({ borrower: null, isLoading: false });
    if (shouldSurfaceApiFetchError(error)) {
      dangerAlert(formatUserFacingApiError(error, { context: 'Failed to load borrower' }));
    }
  } finally {
    borrowerDetailFetchPromise = null;
  }
  })();

  return borrowerDetailFetchPromise;
};

export const fetchBorrowerDocuments = async (borrowerId) => {
  if (!borrowerId) return;

  const borrower = $borrower.value?.borrower;

  try {
    $borrowerDocumentsView.update({ isTableLoading: true });

    const allDocuments = [];

    // 1. Fetch loan documents (if borrower has loans)
    if (borrower?.loans && borrower.loans.length > 0) {
      const loanIds = borrower.loans.map((loan) => loan.id || loan.loanId).filter(Boolean);

      // Use getByLoan (not debounced) - getAll is debounced so parallel calls collapse into 1
      const loanDocumentPromises = loanIds.map((loanId) => documentsApi.getByLoan(loanId));
      const loanDocumentResponses = await Promise.all(loanDocumentPromises);

      // Process loan documents
      const loanDocuments = loanDocumentResponses.flatMap((response) => {
        if (response?.success && Array.isArray(response.data)) {
          // Map loan documents to match the expected format
          return response.data.map((doc) => ({
            ...doc,
            documentName: doc.documentName || doc.fileName,
            source: 'loan', // Mark as loan document
          }));
        }
        if (Array.isArray(response)) {
          return response.map((doc) => ({
            ...doc,
            documentName: doc.documentName || doc.fileName,
            source: 'loan',
          }));
        }
        if (response?.data && Array.isArray(response.data)) {
          return response.data.map((doc) => ({
            ...doc,
            documentName: doc.documentName || doc.fileName,
            source: 'loan',
          }));
        }
        return [];
      });

      allDocuments.push(...loanDocuments);
    }

    // 2. Fetch borrower financial documents
    try {
      const financialsResponse = await borrowerFinancialsApi.getByBorrowerId(borrowerId, {
        limit: 100, // Get all financial records
      });

      if (financialsResponse?.success && financialsResponse.data) {
        const financials = financialsResponse.data;

        // Fetch documents for each financial record
        const financialDocumentPromises = financials.map((financial) => borrowerFinancialDocumentsApi.getByBorrowerFinancial(financial.id).catch(() => ({ success: true, data: [] })));

        const financialDocumentResponses = await Promise.all(financialDocumentPromises);

        // Process borrower financial documents
        const financialDocuments = financialDocumentResponses.flatMap((response) => {
          if (response?.success && Array.isArray(response.data)) {
            return response.data.map((doc) => ({
              ...doc,
              documentName: doc.documentType
                ? `${formatFinancialDocumentType(doc.documentType)} — ${doc.fileName}`
                : doc.fileName,
              loanId: null,
              source: 'borrowerFinancial',
            }));
          }
          if (Array.isArray(response)) {
            return response.map((doc) => ({
              ...doc,
              documentName: doc.documentType
                ? `${formatFinancialDocumentType(doc.documentType)} — ${doc.fileName}`
                : doc.fileName,
              loanId: null,
              source: 'borrowerFinancial',
            }));
          }
          return [];
        });

        allDocuments.push(...financialDocuments);
      }
    } catch (financialError) {
      console.error('Error fetching borrower financial documents:', financialError);
      // Continue even if financial documents fail
    }

    // Remove duplicates based on document ID
    const uniqueDocuments = Array.from(
      new Map(allDocuments.map((doc) => [doc.id, doc])).values(),
    );

    $documents.update({
      list: uniqueDocuments,
      totalCount: uniqueDocuments.length,
      isLoading: false,
    });
  } catch (error) {
    console.error('Failed to fetch borrower documents:', error);
    $documents.update({
      list: [],
      totalCount: 0,
      isLoading: false,
    });
  } finally {
    $borrowerDocumentsView.update({ isTableLoading: false });
  }
};

export const fetchLoanWatchScoreBreakdowns = async (loans) => {
  if (!loans || loans.length === 0) {
    $loanWatchScoreBreakdowns.update({ breakdowns: {}, isLoading: false });
    return;
  }

  try {
    $loanWatchScoreBreakdowns.update({ isLoading: true });

    const breakdownPromises = loans.map((loan) => loansApi.getWatchScoreBreakdown(loan.id).catch((error) => {
      console.warn(`Failed to fetch Watch Score breakdown for loan ${loan.id}:`, error);
      return null;
    }));

    const breakdownResponses = await Promise.all(breakdownPromises);

    const breakdownsMap = {};
    loans.forEach((loan, index) => {
      const response = breakdownResponses[index];
      const breakdownData = response?.data || response;
      if (breakdownData) {
        breakdownsMap[loan.id] = breakdownData;
      }
    });

    $loanWatchScoreBreakdowns.update({ breakdowns: breakdownsMap, isLoading: false });
  } catch (error) {
    console.error('Failed to fetch loan Watch Score breakdowns:', error);
    $loanWatchScoreBreakdowns.update({ breakdowns: {}, isLoading: false });
  }
};

/**
 * Clears borrower detail–scoped signals when leaving `/borrowers/:borrowerId`
 * (e.g. navbar navigation) or switching borrowers, so stale data does not persist.
 */
export const resetBorrowerRouteState = () => {
  $borrower.reset();
  $borrower.update({ isLoading: true });
  $borrowerDetailView.reset();
  $borrowerFinancials.reset();
  $borrowerFinancialsView.reset();
  $borrowerFinancialsForm.reset();
  $contacts.update({ list: [], selectedContact: null, isLoading: false, totalCount: 0 });
  submitFinancialsModalConsts.$modalState.reset();
  submitFinancialsModalConsts.$financialDocsUploader.reset();
  $borrowerLoansFilter.reset();
  $borrowerLoansView.reset();
  $borrowerFinancialsFilter.reset();
  $borrowerFinancialsTableView.reset();
  $borrowerDocumentsFilter.reset();
  $borrowerDocumentsView.reset();
  $loanWatchScoreBreakdowns.reset();
};
