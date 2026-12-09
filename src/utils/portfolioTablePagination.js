export const PORTFOLIO_TABLE_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

export const PORTFOLIO_TABLE_DEFAULT_PAGE_SIZE = 25;

/** When total rows are at or below this, show only a simple count (no page size / paging). */
export const PORTFOLIO_TABLE_SMALL_SET_MAX = 10;

const SESSION_PREFIX = 'portfolio-table-page-size:';

export function resolvePortfolioPageSize(raw, fallback = PORTFOLIO_TABLE_DEFAULT_PAGE_SIZE) {
  const n = Number(raw);
  return PORTFOLIO_TABLE_PAGE_SIZE_OPTIONS.includes(n) ? n : fallback;
}

export function readStoredPortfolioPageSize(
  storageKey,
  fallback = PORTFOLIO_TABLE_DEFAULT_PAGE_SIZE,
) {
  if (!storageKey || typeof sessionStorage === 'undefined') return fallback;
  try {
    return resolvePortfolioPageSize(sessionStorage.getItem(`${SESSION_PREFIX}${storageKey}`), fallback);
  } catch {
    return fallback;
  }
}

export function writeStoredPortfolioPageSize(storageKey, limit) {
  if (!storageKey || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.setItem(
      `${SESSION_PREFIX}${storageKey}`,
      String(resolvePortfolioPageSize(limit)),
    );
  } catch {
    // ignore quota / privacy mode
  }
}