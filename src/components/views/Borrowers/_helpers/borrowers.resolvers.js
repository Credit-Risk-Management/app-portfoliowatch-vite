import { $relationshipManagers, $borrowers, $borrowersView, $borrowersFilter } from '@src/signals';
import relationshipManagersApi from '@src/api/relationshipManagers.api';
import { borrowersSearchGetAll } from '@src/api/borrowers.api';
import { dangerAlert } from '@src/components/global/Alert/_helpers/alert.events';
import { auth } from '@src/utils/firebase';
import { $global } from '@src/signals';
import { waitForAuthCurrentUser } from '@src/utils/auth.utils';
import { shouldSurfaceApiFetchError } from '@src/utils/apiError.utils';
import { resolveBorrowersPageLimit } from './borrowers.consts';

/** Ignore out-of-order list responses when filters change faster than the network. */
let borrowersListFetchGeneration = 0;

/** Reset list filters when opening Borrowers with a clean URL (avoids stale search/facets after nav or back). */
export const resetBorrowersListFilters = () => {
  $borrowersFilter.reset();
  try {
    window.localStorage.removeItem('filterQueryString');
  } catch {
    /* ignore */
  }
};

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

export const loadReferenceData = async () => {
  if (!(await ensureFirebaseUserForFetch())) return;

  try {
    const managersResponse = await relationshipManagersApi.getAll();

    // The API client interceptor returns response.data, so managersResponse is already { success, data, count }
    // Extract the actual managers array
    let managers = managersResponse?.data || managersResponse || [];

    // WORKAROUND: If API returned borrowers instead of managers, extract managers from borrowers
    // This handles a backend issue where /relationship-managers endpoint returns borrowers
    if (Array.isArray(managers) && managers.length > 0 && managers[0]?.borrowerId) {
      // Extract unique relationship managers from borrowers' relationshipManager field
      const managerMap = new Map();
      managers.forEach((borrower) => {
        if (borrower?.relationshipManager && borrower.relationshipManager.id) {
          const manager = borrower.relationshipManager;
          // Only add if it's a real manager (has email, no borrowerId)
          if (manager.email && !manager.borrowerId) {
            managerMap.set(manager.id, manager);
          }
        }
      });

      managers = Array.from(managerMap.values());
    }

    $relationshipManagers.update({ list: managers });
  } catch (error) {
    console.error('Error loading relationship managers:', error);
    if (shouldSurfaceApiFetchError(error)) {
      dangerAlert('Failed to load relationship managers');
    }
  }
};

const facetParamsFromBorrowersFilter = () => {
  const bf = $borrowersFilter.value;
  const borrowerType = Array.isArray(bf?.borrowerType)
    ? bf.borrowerType.filter((type) => type !== '').join(',')
    : bf?.borrowerType;
  const relationshipManager = Array.isArray(bf?.relationshipManager)
    ? bf.relationshipManager.filter((manager) => manager !== '').join(',')
    : bf?.relationshipManager;
  return {
    searchTerm: bf?.searchTerm,
    borrowerType,
    relationshipManager,
    quarterlyPackageComplete: bf?.quarterlyPackageComplete,
    impactQuestionnaireComplete: bf?.impactQuestionnaireComplete,
    taxReturn2025Complete: bf?.taxReturn2025Complete,
    riskGrade: bf?.riskGrade || undefined,
    maturityMonth: bf?.maturityMonth || undefined,
  };
};

export const fetchAndSetBorrowerData = async (filters = {}) => {
  if (!(await ensureFirebaseUserForFetch())) return;

  const generation = ++borrowersListFetchGeneration;
  $borrowersView.update({ isTableLoading: true });
  try {
    const pageLimit = resolveBorrowersPageLimit($borrowersFilter.value?.limit);
    const paginationAndSortParams = {
      page: $borrowersFilter.value?.page || 1,
      limit: pageLimit,
      sortKey: $borrowersFilter.value?.sortKey || 'name',
      sortDirection: $borrowersFilter.value?.sortDirection || 'asc',
    };

    const response = await borrowersSearchGetAll({
      ...facetParamsFromBorrowersFilter(),
      ...filters,
      ...paginationAndSortParams,
    });
    if (generation !== borrowersListFetchGeneration) {
      return;
    }
    $borrowers.update({
      list: response.data || [],
      totalCount: response.count || 0,
    });
  } catch (error) {
    if (generation !== borrowersListFetchGeneration) {
      return;
    }
    if (shouldSurfaceApiFetchError(error)) {
      dangerAlert(error.message || 'Failed to fetch borrowers');
    }
  } finally {
    if (generation === borrowersListFetchGeneration) {
      $borrowersView.update({ isTableLoading: false });
    }
  }
};
