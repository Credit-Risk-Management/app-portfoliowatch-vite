import { BORROWERS_DEFAULT_PAGE_LIMIT } from '@src/components/views/Borrowers/_helpers/borrowers.consts';
import { LOANS_DEFAULT_PAGE_LIMIT, resolveLoansPageLimit } from '@src/components/views/Loans/_helpers/loans.consts';
import { PAGE_LIMIT_OPTIONS } from '@src/consts/consts';

/** localStorage key for borrowers list back-navigation (historical name). */
export const BORROWERS_LIST_FILTER_QUERY_KEY = 'filterQueryString';
export const LOANS_LIST_FILTER_QUERY_KEY = 'loansFilterQueryString';

const LOANS_FILTER_PARAM_KEYS = new Set([
  'searchTerm',
  'page',
  'limit',
  'sortKey',
  'sortDirection',
  'interestType',
  'watchScore',
  'relationshipManager',
  'quarterlyPackageComplete',
  'impactQuestionnaireComplete',
  'taxReturn2025Complete',
]);

/**
 * Build URL query params from a table $filter signal value.
 * Omits empty strings, arrays, objects, and undefined so URLs stay clean
 * (e.g. no borrowerType=&riskRating= from multi-select / unused fields).
 */
export function filterValueToUrlSearchParams(filterValue) {
  const params = new URLSearchParams();
  if (!filterValue || typeof filterValue !== 'object') return params;

  Object.entries(filterValue).forEach(([key, val]) => {
    if (val === undefined || val === null) return;
    if (Array.isArray(val)) return;
    if (typeof val === 'object') return;

    if (typeof val === 'string') {
      if (val.trim() === '') return;
      params.set(key, val);
      return;
    }

    if (typeof val === 'number') {
      if (Number.isNaN(val)) return;
      if (key === 'page' && val === 1) return;
      params.set(key, String(val));
      return;
    }

    if (typeof val === 'boolean') {
      params.set(key, val ? '1' : '0');
    }
  });

  return params;
}

/**
 * Borrowers list: same as {@link filterValueToUrlSearchParams} plus multi-select facets so
 * "Back to Borrowers" and localStorage stay aligned with $borrowersFilter.
 */
export function borrowersFilterToUrlParams(filterValue) {
  const params = filterValueToUrlSearchParams(filterValue);
  if (!filterValue || typeof filterValue !== 'object') return params;

  const limit = Number(filterValue.limit);
  if (!limit || limit === BORROWERS_DEFAULT_PAGE_LIMIT) {
    params.delete('limit');
  }

  const bt = filterValue.borrowerType;
  if (Array.isArray(bt) && bt.length) {
    params.set('borrowerType', bt.filter(Boolean).join(','));
  }

  const rm = filterValue.relationshipManager;
  if (Array.isArray(rm) && rm.length) {
    params.set('relationshipManager', rm.filter(Boolean).join(','));
  }

  if (filterValue.riskGrade) {
    params.set('riskGrade', filterValue.riskGrade);
  }

  if (filterValue.maturityMonth) {
    params.set('maturityMonth', filterValue.maturityMonth);
  }

  return params;
}

export function getStoredListHref(basePath, storageKey) {
  try {
    const qs = window.localStorage.getItem(storageKey)?.replace(/^\?/, '').trim();
    return qs ? `${basePath}?${qs}` : basePath;
  } catch {
    return basePath;
  }
}

export const getBorrowersListHref = () => getStoredListHref(
  '/borrowers',
  BORROWERS_LIST_FILTER_QUERY_KEY,
);

export const getLoansListHref = () => getStoredListHref(
  '/loans',
  LOANS_LIST_FILTER_QUERY_KEY,
);

export function persistLoansFilterQuery(filterValue) {
  try {
    const qs = filterValueToUrlSearchParams(filterValue).toString();
    if (qs) {
      window.localStorage.setItem(LOANS_LIST_FILTER_QUERY_KEY, qs);
    } else {
      window.localStorage.removeItem(LOANS_LIST_FILTER_QUERY_KEY);
    }
  } catch {
    /* ignore */
  }
}

export function isRecognizedLoansSearchParams(searchParams) {
  const keys = [...searchParams.keys()];
  if (keys.length === 0) return false;
  return keys.every((key) => LOANS_FILTER_PARAM_KEYS.has(key));
}

const triStateCompliance = (raw) => (['true', 'false'].includes(raw || '') ? raw : '');

/** Hydrate `$loansFilter` from `/loans?…` (mobile pagination / shared links). */
export function loansFilterFromSearchParams(searchParams) {
  const pageParam = searchParams.get('page');
  const parsedPage = pageParam ? Number(pageParam) : 1;
  const limitParam = searchParams.get('limit');
  const parsedLimit = limitParam ? Number(limitParam) : LOANS_DEFAULT_PAGE_LIMIT;
  const limit = PAGE_LIMIT_OPTIONS.some((option) => option.value === parsedLimit)
    ? parsedLimit
    : LOANS_DEFAULT_PAGE_LIMIT;

  const watchScoreParam = searchParams.get('watchScore');
  let watchScore = '';
  if (watchScoreParam !== null && watchScoreParam !== '') {
    const n = Number(watchScoreParam);
    if (!Number.isNaN(n) && n >= 0) {
      watchScore = n;
    }
  }

  return {
    searchTerm: searchParams.get('searchTerm') || '',
    page: Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1,
    limit: resolveLoansPageLimit(limit),
    sortKey: searchParams.get('sortKey') || undefined,
    sortDirection: searchParams.get('sortDirection') || undefined,
    interestType: searchParams.get('interestType') || '',
    watchScore,
    relationshipManager: searchParams.get('relationshipManager') || '',
    quarterlyPackageComplete: triStateCompliance(searchParams.get('quarterlyPackageComplete')),
    impactQuestionnaireComplete: triStateCompliance(searchParams.get('impactQuestionnaireComplete')),
    taxReturn2025Complete: triStateCompliance(searchParams.get('taxReturn2025Complete')),
  };
}
