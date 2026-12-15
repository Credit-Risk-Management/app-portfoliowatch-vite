import { Button, ListGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { filterValueToUrlSearchParams } from '@src/utils/tableFilterUrlParams';
import {
  PORTFOLIO_TABLE_PAGE_SIZE_OPTIONS,
  PORTFOLIO_TABLE_SMALL_SET_MAX,
  resolvePortfolioPageSize,
} from '@src/utils/portfolioTablePagination';

const Pagination = ({
  $filter,
  itemsPerPageAmount,
  paginationMaxButtonAmount,
  totalItemsCount,
  currentPageItemsCount,
  currentPage,
  className = '',
  disabled = false,
  filterToUrlParams,
  syncUrl = true,
  pageLimitControl = null,
  tone = 'dark',
  entityName = '',
  pageLabelFormat = 'numbers',
  showShowingPrefix = false,
  paginationLayout = 'default',
  entityLabel = '',
  onPageLimitChange = null,
  pageSizeOptions = PORTFOLIO_TABLE_PAGE_SIZE_OPTIONS,
  smallSetMax = PORTFOLIO_TABLE_SMALL_SET_MAX,
  /** When false, range text is "Showing 1–25 of 216" (entity only in small-set count). */
  includeEntityInRange = true,
  filterQueryStorageKey = 'filterQueryString',
}) => {
  const safeTotal = Math.max(0, Number(totalItemsCount) || 0);
  const safePageSize = Math.max(1, resolvePortfolioPageSize(itemsPerPageAmount));
  const safeCurrentPage = Math.max(1, Number(currentPage) || 1);
  const safeRowCount = Number.isFinite(Number(currentPageItemsCount))
    ? Math.max(0, Number(currentPageItemsCount))
    : safeTotal > 0
      ? Math.min(safePageSize, safeTotal - (safeCurrentPage - 1) * safePageSize)
      : 0;

  const pagesCount = Math.max(1, Math.ceil(safeTotal / safePageSize));

  const setCurrentPage = (value, direction = 'forward') => {
    if (!$filter) return;
    if (direction === 'forward' && !value) $filter.update({ page: safeCurrentPage + 1 });
    if (direction === 'backward' && !value) $filter.update({ page: safeCurrentPage - 1 });
    if (value) $filter.update({ page: value });
    if (!syncUrl) return;
    const params = filterToUrlParams
      ? filterToUrlParams($filter.value)
      : filterValueToUrlSearchParams($filter.value);
    window.history.pushState(null, '', `?${params.toString()}`);
    window.localStorage.setItem(filterQueryStorageKey, params.toString());
  };

  const rangeStart = safeTotal === 0 ? 0 : (safeCurrentPage - 1) * safePageSize + 1;
  const rangeEnd = safeTotal === 0
    ? 0
    : safeRowCount > 0
      ? Math.min(safeTotal, rangeStart + safeRowCount - 1)
      : Math.min(safeTotal, safeCurrentPage * safePageSize);

  const mutedClass = tone === 'light' ? 'text-muted' : 'text-light';
  const chevronClass = 'text-dark-300';

  if (paginationLayout === 'portfolio') {
    const label = entityLabel || entityName || 'items';
    const isSmallSet = safeTotal <= smallSetMax;
    const showPageControls = !isSmallSet && pagesCount > 1;

    const leftText = isSmallSet
      ? `${safeTotal} ${label}`
      : includeEntityInRange && (entityLabel || entityName)
        ? `Showing ${rangeStart}–${rangeEnd} of ${safeTotal} ${label}`
        : `Showing ${rangeStart}–${rangeEnd} of ${safeTotal}`;

    const builtInPageLimit = !isSmallSet && onPageLimitChange ? (
      <label className="portfolio-table-footer__page-limit">
        <span className="portfolio-table-footer__page-limit-label">Rows per page</span>
        <select
          className="portfolio-table-footer__page-limit-select"
          value={String(safePageSize)}
          aria-label="Rows per page"
          onChange={(event) => onPageLimitChange(resolvePortfolioPageSize(event.target.value))}
        >
          {pageSizeOptions.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
      </label>
    ) : null;

    const limitControl = pageLimitControl || builtInPageLimit;

    if (safeTotal === 0 && !limitControl) {
      return null;
    }

    return (
      <div
        className={`table-pagination-footer portfolio-table-footer d-flex flex-wrap align-items-center justify-content-between gap-8 ${className}`.trim()}
      >
        <div className="portfolio-table-footer__summary text-nowrap">
          {leftText}
        </div>
        {!isSmallSet && limitControl ? (
          <div className="portfolio-table-footer__controls d-flex flex-wrap align-items-center justify-content-end gap-12 ms-auto">
            {limitControl}
            {showPageControls ? (
              <div className="portfolio-table-footer__pager d-flex align-items-center">
                <button
                  type="button"
                  className="portfolio-table-footer__pager-btn"
                  disabled={disabled || safeCurrentPage <= 1}
                  onClick={() => setCurrentPage(null, 'backward')}
                  aria-label="Previous page"
                >
                  <FontAwesomeIcon icon={faChevronLeft} className="portfolio-table-footer__pager-icon" />
                </button>
                <span className="portfolio-table-footer__pager-label">
                  {safeCurrentPage}
                  {' '}
                  of
                  {' '}
                  {pagesCount}
                </span>
                <button
                  type="button"
                  className="portfolio-table-footer__pager-btn"
                  disabled={disabled || safeCurrentPage >= pagesCount}
                  onClick={() => setCurrentPage(null, 'forward')}
                  aria-label="Next page"
                >
                  <FontAwesomeIcon icon={faChevronRight} className="portfolio-table-footer__pager-icon" />
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    );
  }

  // —— legacy layout (list pages, older borrower tables) ——
  const showPageLabel = pageLabelFormat === 'ofTotal' || pagesCount > 1;
  const showPageChevrons = pagesCount > 1;

  const firstPage = Math.max(1, Math.min(pagesCount - paginationMaxButtonAmount + 1, safeCurrentPage - Math.floor(paginationMaxButtonAmount / 2)));
  const lastPage = Math.min(pagesCount, firstPage + paginationMaxButtonAmount - 1);
  const pages = Array.from({ length: lastPage - firstPage + 1 }, (_, i) => firstPage + i);

  const rangeText = showShowingPrefix
    ? `Showing ${rangeStart}–${rangeEnd} of ${safeTotal}`
    : entityName
      ? `Showing ${rangeStart}–${rangeEnd} of ${safeTotal} ${entityName}`
      : `${rangeStart}-${rangeEnd} of ${safeTotal}`;

  const pageActiveClass = tone === 'light' ? 'fw-bold text-primary' : 'fw-bold text-dark';
  const pageIdleClass = tone === 'light' ? 'fw-normal text-dark' : 'fw-normal text-dark-300';

  if (safeTotal === 0 && !pageLimitControl) {
    return null;
  }

  return (
    <div
      className={`table-pagination-footer d-flex flex-wrap align-items-center justify-content-between gap-8 px-12 py-10 border-top ${className}`}
      style={{ borderColor: '#eeece9' }}
    >
      <div className={`small ${mutedClass} text-nowrap`}>{rangeText}</div>
      <div className="d-flex flex-wrap align-items-center justify-content-end gap-8 ms-auto">
        {pageLimitControl || showPageLabel ? (
          <div className="d-flex flex-wrap align-items-center gap-8">
            {pageLimitControl}
            {pageLimitControl && showPageLabel ? (
              <span className={`small ${mutedClass}`} aria-hidden>·</span>
            ) : null}
            {showPageLabel && pageLabelFormat === 'ofTotal' ? (
              <div className="d-flex align-items-center gap-8">
                {showPageChevrons ? (
                  <Button
                    variant="link"
                    className={`border-0 p-0 ${chevronClass}`}
                    disabled={disabled || safeCurrentPage === 1}
                    onClick={() => setCurrentPage(null, 'backward')}
                    aria-label="Previous page"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </Button>
                ) : null}
                <span className={`small text-nowrap ${tone === 'light' ? 'text-muted' : 'text-light'}`}>
                  Page
                  {' '}
                  {safeCurrentPage}
                  {' '}
                  of
                  {' '}
                  {pagesCount}
                </span>
                {showPageChevrons ? (
                  <Button
                    variant="link"
                    className={`border-0 p-0 ${chevronClass}`}
                    disabled={disabled || safeCurrentPage >= pagesCount}
                    onClick={() => setCurrentPage(null, 'forward')}
                    aria-label="Next page"
                  >
                    <FontAwesomeIcon icon={faChevronRight} />
                  </Button>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : null}
        {showPageLabel && pageLabelFormat !== 'ofTotal' ? (
          <ListGroup horizontal className="align-items-center mb-0">
            <ListGroup.Item className="bg-transparent border-0 p-0 pe-4">
              <Button
                variant="link"
                className={`border-0 p-0 ${chevronClass}`}
                disabled={disabled || safeCurrentPage === 1}
                onClick={() => setCurrentPage(null, 'backward')}
              >
                <FontAwesomeIcon icon={faChevronLeft} />
              </Button>
            </ListGroup.Item>

            {pages.map((page) => (
              <ListGroup.Item key={page} className="bg-transparent border-0 p-0 px-4">
                <Button
                  variant="link"
                  className={`border-0 p-0 ${safeCurrentPage === page ? pageActiveClass : pageIdleClass}`}
                  disabled={disabled || safeCurrentPage === page}
                  onClick={() => setCurrentPage(page)}
                >
                  {page}
                </Button>
              </ListGroup.Item>
            ))}

            <ListGroup.Item className="bg-transparent border-0 p-0 ps-4">
              <Button
                variant="link"
                className={`border-0 p-0 ${chevronClass}`}
                disabled={disabled || safeCurrentPage >= pagesCount}
                onClick={() => setCurrentPage(null, 'forward')}
              >
                <FontAwesomeIcon icon={faChevronRight} />
              </Button>
            </ListGroup.Item>
          </ListGroup>
        ) : null}
      </div>
    </div>
  );
};

export default Pagination;