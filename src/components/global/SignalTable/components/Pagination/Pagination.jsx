import { Button, ListGroup } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faChevronLeft, faChevronRight } from '@fortawesome/free-solid-svg-icons';
import { filterValueToUrlSearchParams } from '@src/utils/tableFilterUrlParams';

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
}) => {
  const pagesCount = Math.max(1, Math.ceil(totalItemsCount / itemsPerPageAmount));
  const showPageLabel = pageLabelFormat === 'ofTotal' || pagesCount > 1;
  const showPageChevrons = pagesCount > 1;

  const firstPage = Math.max(1, Math.min(pagesCount - paginationMaxButtonAmount + 1, currentPage - Math.floor(paginationMaxButtonAmount / 2)));
  const lastPage = Math.min(pagesCount, firstPage + paginationMaxButtonAmount - 1);
  const pages = Array.from({ length: lastPage - firstPage + 1 }, (_, i) => firstPage + i);

  const setCurrentPage = (value, direction = 'forward') => {
    if (!$filter) return;
    if (direction === 'forward' && !value) $filter.update({ page: currentPage + 1 });
    if (direction === 'backward' && !value) $filter.update({ page: currentPage - 1 });
    if (value) $filter.update({ page: value });
    if (!syncUrl) return;
    const params = filterToUrlParams
      ? filterToUrlParams($filter.value)
      : filterValueToUrlSearchParams($filter.value);
    window.history.pushState(null, '', `?${params.toString()}`);
    window.localStorage.setItem('filterQueryString', params.toString());
  };

  const rangeStart = totalItemsCount === 0 ? 0 : (currentPage - 1) * itemsPerPageAmount + 1;
  const rangeEnd = totalItemsCount === 0 || currentPageItemsCount === 0
    ? rangeStart
    : rangeStart + currentPageItemsCount - 1;
  const rangeText = entityName
    ? `Showing ${rangeStart}–${rangeEnd} of ${totalItemsCount} ${entityName}`
    : `${rangeStart}-${rangeEnd} of ${totalItemsCount}`;

  const mutedClass = tone === 'light' ? 'text-muted' : 'text-light';
  const pageActiveClass = tone === 'light' ? 'fw-bold text-primary' : 'fw-bold text-info-100';
  const pageIdleClass = tone === 'light' ? 'fw-normal text-dark' : 'fw-normal text-info-900';
  const chevronClass = tone === 'light' ? 'text-dark' : 'text-info';

  if (totalItemsCount === 0 && !pageLimitControl) {
    return null;
  }

  return (
    <div
      className={`table-pagination-footer d-flex flex-wrap align-items-center justify-content-between gap-8 px-12 py-10 border-top ${className}`}
      style={{ borderColor: 'rgba(221, 208, 250, 0.45)' }}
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
                    disabled={disabled || currentPage === 1}
                    onClick={() => setCurrentPage(null, 'backward')}
                    aria-label="Previous page"
                  >
                    <FontAwesomeIcon icon={faChevronLeft} />
                  </Button>
                ) : null}
                <span className={`small text-nowrap ${tone === 'light' ? 'text-muted' : 'text-light'}`}>
                  Page
                  {' '}
                  {currentPage}
                  {' '}
                  of
                  {' '}
                  {pagesCount}
                </span>
                {showPageChevrons ? (
                  <Button
                    variant="link"
                    className={`border-0 p-0 ${chevronClass}`}
                    disabled={disabled || currentPage >= pagesCount}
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
                  disabled={disabled || currentPage === 1}
                  onClick={() => setCurrentPage(null, 'backward')}
                >
                  <FontAwesomeIcon icon={faChevronLeft} />
                </Button>
              </ListGroup.Item>

              {pages.map((page) => (
                <ListGroup.Item key={page} className="bg-transparent border-0 p-0 px-4">
                  <Button
                    variant="link"
                    className={`border-0 p-0 ${currentPage === page ? pageActiveClass : pageIdleClass}`}
                    disabled={disabled || currentPage === page}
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
                  disabled={disabled || currentPage >= pagesCount}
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