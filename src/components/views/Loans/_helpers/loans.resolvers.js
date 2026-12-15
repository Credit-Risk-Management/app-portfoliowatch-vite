import {
  $borrowers,
  $loans,
  $loansFilter,
  $loansView,
  $relationshipManagers,
  $comments,
  $global,
} from '@src/signals';
import { $loan, $watchScoreBreakdown, resolvePageLimit } from '@src/consts/consts';
import borrowersApi, { borrowersSearchGetAll } from '@src/api/borrowers.api';
import relationshipManagersApi from '@src/api/relationshipManagers.api';
import { dangerAlert } from '@src/components/global/Alert/_helpers/alert.events';
import loansApi, { loansSearchGetAll } from '@src/api/loans.api';
import commentsApi from '@src/api/comments.api';
import documentsApi from '@src/api/documents.api';
import loanCollateralValueApi from '@src/api/loanCollateralValue.api';
import guarantorsApi from '@src/api/guarantors.api';
import debtServiceHistoryApi from '@src/api/debtServiceHistory.api';
import { auth } from '@src/utils/firebase';
import { waitForAuthCurrentUser } from '@src/utils/auth.utils';
import { formatUserFacingApiError, shouldSurfaceApiFetchError } from '@src/utils/apiError.utils';
import { isRateLimitApiError, withApiRetry } from '@src/utils/apiRetry.utils';
import { mapBorrowersToPickerOptions } from './loans.helpers';

const staggerMs = (ms = 120) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});

const ensureFirebaseUserForFetch = async () => {
  if (auth.currentUser) return true;
  if (!$global.value.isSignedIn) return false;
  try {
    await waitForAuthCurrentUser();
    return Boolean(auth.currentUser);
  } catch {
    return false;
  }
};
import {
  $loanDetailFinancials,
  $loanDetailCollateral,
  $loanDetailLatestDebtSchedule,
  $loanDetailGuarantors,
  $loanDetailNewComment,
  $loanDetailNewCommentLoading,
  $loanDetailShowSecondaryContacts,
  $loanDetailCollateralDateFilter,
  $loanDetailCollateralAccordionExpanded,
  $industryReportGenerating,
  $loanDetailView,
  $financialsUploader,
} from './loans.consts';
import {
  $loanCollateralView,
  $loanCollateralForm,
  $collateralDocUploader,
  $collateralModalState,
} from '../_components/submitCollateralModal.signals';

/** Prevents stale `fetchLoanDetail` completions from clearing loading while a newer fetch is in flight. */
let loanDetailFetchGeneration = 0;

/**
 * Loads loan + related data into signals (comments, WATCH breakdown, financials, collateral, guarantors).
 */
const loadLoanDetailData = async (loanId) => {
  const loanResponse = await withApiRetry(() => loansApi.getById(loanId));
  const loanData = loanResponse?.data || loanResponse;

  await staggerMs();

  const [commentsResponse, watchScoreResponse, documentsResponse] = await withApiRetry(() =>
    Promise.all([
      commentsApi.getByLoan(loanId),
      loansApi.getWatchScoreBreakdown(loanId),
      documentsApi.getAll({ loanId, documentType: 'Financial Statement' }),
    ]),
  );

  await staggerMs();

  const collateralResponse = await withApiRetry(() =>
    loanCollateralValueApi.getHistoryByLoanId(loanId).catch(() => ({ data: [] })),
  );

  const guarantorsResponse = await withApiRetry(() => guarantorsApi.getByLoanId(loanId));

  const borrowerId = loanData?.borrower?.id ?? loanData?.borrowerId;
  $loanDetailLatestDebtSchedule.value = null;
  if (borrowerId) {
    try {
      await staggerMs();
      const debtLatestResponse = await withApiRetry(() =>
        debtServiceHistoryApi.getLatestByBorrowerId(borrowerId),
      );
      if (debtLatestResponse?.success && debtLatestResponse.data) {
        $loanDetailLatestDebtSchedule.value = debtLatestResponse.data;
      }
    } catch {
      // Optional — worksheet may not exist yet
    }
  }

  $loan.update({ loan: loanData });
  $comments.update({ list: commentsResponse?.data || commentsResponse || [] });
  $watchScoreBreakdown.update({
    breakdown: watchScoreResponse?.data || watchScoreResponse,
    isLoading: false,
  });

  const financials = documentsResponse?.data || documentsResponse || [];
  $loanDetailFinancials.value = financials.map(doc => ({
    ...doc,
    fileName: doc.documentName,
  }));

  const collateral = collateralResponse?.data || collateralResponse || [];
  $loanDetailCollateral.value = Array.isArray(collateral) ? collateral : [];

  const guarantors = guarantorsResponse?.data || guarantorsResponse || [];
  $loanDetailGuarantors.value = Array.isArray(guarantors) ? guarantors : [];
};

const listFromApiResponse = (response) => {
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response)) return response;
  return [];
};

/**
 * Server-backed borrower list for loan modals (not $borrowers — that list is often paginated to 10 from the Borrowers view).
 */
export const fetchBorrowersForPicker = async (searchTerm) => {
  try {
    const response = await borrowersSearchGetAll({
      searchTerm: searchTerm?.trim() || undefined,
      page: 1,
      limit: 75,
      sortKey: 'name',
      sortDirection: 'asc',
    });
    return listFromApiResponse(response);
  } catch {
    return [];
  }
};

export const loadBorrowerPickerOptions = async (inputValue) => {
  const rows = await fetchBorrowersForPicker(inputValue);
  return mapBorrowersToPickerOptions(rows);
};

export const loadReferenceData = async () => {
  try {
    const [borrowersResponse, managersResponse] = await Promise.all([
      borrowersApi.getAll({
        page: 1,
        limit: 500,
        sortKey: 'name',
        sortDirection: 'asc',
      }),
      relationshipManagersApi.getAll(),
    ]);
    const borrowerList = listFromApiResponse(borrowersResponse);
    const managerList = listFromApiResponse(managersResponse);
    $borrowers.update({ list: borrowerList });
    $relationshipManagers.update({ list: managerList });
  } catch (error) {
    dangerAlert(`Failed to load reference data: ${error?.message || 'Unknown error'}`);
  } finally {
    $loansView.update({ isLoading: false });
  }
};

export const fetchAndSetLoans = async ({ isShowLoader = true }) => {
  if (!(await ensureFirebaseUserForFetch())) return;

  try {
    if (isShowLoader) {
      $loansView.update({ isTableLoading: true });
    }

    const {
      searchTerm,
      interestType,
      watchScore,
      relationshipManager,
      page,
      sortKey,
      sortDirection,
      limit,
      quarterlyPackageComplete,
      impactQuestionnaireComplete,
      taxReturn2025Complete,
    } = $loansFilter.value;

    const filters = {
      searchTerm,
      interestType,
      watchScore,
      relationshipManager,
      quarterlyPackageComplete,
      impactQuestionnaireComplete,
      taxReturn2025Complete,
      page: page || 1,
      limit: resolvePageLimit(limit),
      sortKey,
      sortDirection,
    };

    const response = await withApiRetry(() => loansSearchGetAll(filters));

    $loans.update({
      list: response?.data || [],
      totalCount: response?.count || 0,
    });
  } catch (error) {
    if (shouldSurfaceApiFetchError(error)) {
      dangerAlert(formatUserFacingApiError(error, { context: 'Failed to load loans' }));
    }
    if (!isRateLimitApiError(error)) {
      $loans.update({ list: [], totalCount: 0 });
    }
  } finally {
    $loansView.update({ isTableLoading: false });
  }
};

/**
 * @param {string} loanId
 * @param {{ repeatAfterMs?: number }} [options] When set (e.g. after collateral submit), runs a second load after the delay under the same loading cycle so WATCH recomputation can finish server-side.
 */
export const fetchLoanDetail = async (loanId, options = {}) => {
  if (!loanId) return;

  const { repeatAfterMs } = options;
  const generation = ++loanDetailFetchGeneration;

  try {
    $loan.update({ isLoading: true });
    $watchScoreBreakdown.update({ isLoading: true });

    await withApiRetry(() => loadLoanDetailData(loanId), { maxAttempts: 5, baseDelayMs: 400 });

    if (repeatAfterMs != null && generation === loanDetailFetchGeneration) {
      await new Promise((resolve) => {
        setTimeout(resolve, repeatAfterMs);
      });
      if (generation !== loanDetailFetchGeneration) {
        return;
      }
      await withApiRetry(() => loadLoanDetailData(loanId), { maxAttempts: 5, baseDelayMs: 400 });
    }
  } catch (error) {
    console.error('Failed to fetch loan detail:', error);
    if (generation === loanDetailFetchGeneration) {
      const rateLimited = isRateLimitApiError(error);
      $loan.update({
        loan: rateLimited ? $loan.value?.loan ?? null : null,
        isLoading: false,
      });
      $watchScoreBreakdown.update({ breakdown: null, isLoading: false });
      if (shouldSurfaceApiFetchError(error)) {
        const message = rateLimited
          ? formatUserFacingApiError(error)
          : formatUserFacingApiError(error, { context: 'Failed to load loan' });
        dangerAlert(message);
      }
    }
  } finally {
    if (generation === loanDetailFetchGeneration) {
      $loan.update({ isLoading: false });
      $watchScoreBreakdown.update({ isLoading: false });
    }
  }
};

/**
 * Clears loan detail–scoped signals when leaving `/loans/:loanId` or switching loans.
 */
export const resetLoanRouteState = () => {
  $loan.reset();
  $loan.update({ isLoading: true });
  $watchScoreBreakdown.reset();
  $watchScoreBreakdown.update({ isLoading: true });
  $comments.update({ list: [], isLoading: false });
  $loanDetailFinancials.value = [];
  $loanDetailCollateral.value = [];
  $loanDetailLatestDebtSchedule.value = null;
  $loanDetailGuarantors.value = [];
  $loanDetailNewComment.value = '';
  $loanDetailNewCommentLoading.value = false;
  $loanDetailShowSecondaryContacts.value = false;
  $loanDetailCollateralDateFilter.value = null;
  $loanDetailCollateralAccordionExpanded.value = undefined;
  $industryReportGenerating.value = false;
  $loanDetailView.reset();
  $loanDetailView.update({ activeKey: 'overview' });
  $financialsUploader.update({ financialFiles: [] });
  $loanCollateralView.reset();
  $loanCollateralForm.reset();
  $collateralDocUploader.reset();
  $collateralModalState.reset();
};
