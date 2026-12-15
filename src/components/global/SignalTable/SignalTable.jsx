/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/control-has-associated-label */

import { useEffect } from 'react';
import { faSort, faSortDown, faSortUp, faGear, faCheck } from '@fortawesome/free-solid-svg-icons';
import { filterValueToUrlSearchParams } from '@src/utils/tableFilterUrlParams';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { Form, Table, Popover, OverlayTrigger } from 'react-bootstrap';
import TableLoader from './components/TableLoader';
import Pagination from './components/Pagination';
import {
  readStoredPortfolioPageSize,
  writeStoredPortfolioPageSize,
  resolvePortfolioPageSize,
} from '@src/utils/portfolioTablePagination';

const SignalTable = ({
  $filter,
  $view,
  onRowClick = () => { },
  onHeaderClick = () => { },
  headers = [],
  rows = [],
  hasCheckboxes = false,
  hasPagination = true,
  canFilterColumns = false,
  onColumnToggle,
  totalCount,
  currentPageItemsCount,
  currentPage,
  paginationMaxButtonAmount = 5,
  itemsPerPageAmount = 10,
  rowClassName = '',
  /** Table row `cursor` (inline). Use `'default'` when rows are not clickable. */
  rowCursor = 'pointer',
  filterToUrlParams,
  syncUrl = true,
  /** When true, omit outer card chrome (parent supplies the surface). */
  embedded = false,
  pageLimitControl = null,
  paginationTone = 'dark',
  paginationEntityName = '',
  paginationPageLabelFormat = 'numbers',
  paginationShowShowingPrefix = false,
  paginationFooterClassName = '',
  paginationLayout = 'default',
  paginationEntityLabel = '',
  paginationPageLimitStorageKey = '',
  paginationIncludeEntityInRange = true,
  filterQueryStorageKey = 'filterQueryString',
  onPortfolioPageLimitChange = null,
  colgroup = null,
  responsive = true,
}) => {
  useEffect(() => {
    if (paginationLayout !== 'portfolio' || !paginationPageLimitStorageKey || !$filter) return;
    const stored = readStoredPortfolioPageSize(paginationPageLimitStorageKey);
    const current = resolvePortfolioPageSize($filter.value?.limit);
    if (current !== stored) {
      $filter.update({ limit: stored, page: 1 });
    }
  }, [paginationLayout, paginationPageLimitStorageKey, $filter]);

  const resolvedTotalCount = Number(totalCount);
  const safeTotalCount = Number.isFinite(resolvedTotalCount) && resolvedTotalCount >= 0
    ? resolvedTotalCount
    : rows.length;

  const resolvedCurrentPage = Number(currentPage ?? $filter?.value?.page ?? 1) || 1;

  const resolvedPageItemCount = Number.isFinite(Number(currentPageItemsCount))
    ? Number(currentPageItemsCount)
    : rows.length;

  const handlePortfolioPageLimitChange = (limit) => {
    const next = resolvePortfolioPageSize(limit);
    if (paginationPageLimitStorageKey) {
      writeStoredPortfolioPageSize(paginationPageLimitStorageKey, next);
    }
    $filter?.update({ limit: next, page: 1 });
    onPortfolioPageLimitChange?.(next);
  };
  const handleToggleColumn = (header) => {
    if (typeof onColumnToggle === 'function') {
      onColumnToggle(header.key, !header.isHidden);
    } else if ($view) {
      const updatedHeaders = headers.map((h) => (
        h.key === header.key ? { ...h, isHidden: !h.isHidden } : h
      ));
      $view.update({ tableHeaders: updatedHeaders });
    }
  };

  const columnTogglerPopover = (
    <Popover>
      <Popover.Body>
        <div className="text-dark fw-800 p-8">Displayed Columns</div>
        {headers.map((header) => (
          <div
            key={header.key}
            role="button"
            tabIndex={0}
            className="cursor-pointer p-8 w-100 d-flex justify-content-between table-popover-option"
            onClick={() => handleToggleColumn(header)}
          >
            <div className="me-8">{header.value}</div>
            {!header.isHidden && <FontAwesomeIcon icon={faCheck} color="#41696C" />}
          </div>
        ))}
      </Popover.Body>
    </Popover>
  );

  useEffect(() => {
    if (!$filter || !syncUrl) return;

    const urlParams = new URLSearchParams(window.location.search);
    const urlSortKey = urlParams.get('sortKey');
    const urlSortDirection = urlParams.get('sortDirection');
    const page = urlParams.get('page') || 1;

    // Only override sorting when URL explicitly provides it.
    // This preserves per-screen defaults (e.g., Financials uses asOfDate desc).
    $filter.update({
      page: parseInt(page, 10),
      sortKey: urlSortKey || $filter.value?.sortKey,
      sortDirection: urlSortDirection || $filter.value?.sortDirection,
    });
  }, [$filter, syncUrl]);

  const surfaceClassName = embedded
    ? 'signal-table-surface p-0 overflow-hidden bg-white border-0 shadow-none'
    : 'signal-table-surface portfolio-surface-card portfolio-table-shell p-0 overflow-hidden bg-white shadow-none';

  return (
    <div className={surfaceClassName} style={embedded ? undefined : { borderRadius: 12 }}>
      <Table
        responsive={responsive}
        hover
        className="primary-table signal-table align-middle mb-0"
      >
        {colgroup}
        <thead>
          <tr>
            {hasCheckboxes && (
              <td className="border-0 fw-800" aria-label="Check Box">
                <Form.Check
                  checked={$view?.value?.isSelectAllChecked}
                  onChange={(e) => {
                    e.stopPropagation();
                    if ($view) {
                      $view.update({
                        isSelectAllChecked: e.target.checked,
                        selectedItems: e.target.checked ? rows : [],
                      });
                    }
                  }}
                />
              </td>
            )}
            {headers.map(({ key, value, sortKey, isHidden, align }, idx) => (!isHidden ? (
              <td
                key={key}
                className={`border-0 text-nowrap${align === 'end' ? ' text-end' : ''}`}
                role="button"
                tabIndex={idx}
                onClick={() => {
                  if (!sortKey || !$filter) return;
                  const isAscending = $filter?.value?.sortKey === sortKey && $filter?.value?.sortDirection === 'asc';
                  const isDescending = $filter?.value?.sortKey === sortKey && $filter?.value?.sortDirection === 'desc';
                  $filter.update({
                    page: 1,
                    sortKey: isAscending ? undefined : sortKey,
                    sortDirection: isAscending ? undefined : isDescending ? 'asc' : 'desc',
                  });
                  if (syncUrl) {
                    const params = filterToUrlParams
                      ? filterToUrlParams($filter.value)
                      : filterValueToUrlSearchParams($filter.value);
                    window.history.pushState(null, '', `?${params.toString()}`);
                    window.localStorage.setItem(filterQueryStorageKey, params.toString());
                  }
                  onHeaderClick({ key, value, sortKey }, idx);
                }}
              >
                <b
                  className={`signal-table__header-label${
                    align === 'end' ? ' signal-table__header-label--end' : ''
                  }`}
                >
                  <span>{value}</span>
                  {sortKey && (
                    <FontAwesomeIcon
                      icon={
                        $filter?.value?.sortKey === sortKey
                          ? $filter?.value?.sortDirection === 'asc'
                            ? faSortUp
                            : faSortDown
                          : faSort
                      }
                      className="signal-table__sort-icon"
                      size="xs"
                      fixedWidth
                    />
                  )}
                </b>
              </td>
            ) : null
            ))}
            {canFilterColumns && (
              <OverlayTrigger rootClose trigger="click" overlay={columnTogglerPopover}>
                <td className="border-0 pe-24 cursor-pointer" aria-label="Column Filters">
                  <div className="w-100 d-flex justify-content-end">
                    <FontAwesomeIcon icon={faGear} />
                  </div>
                </td>
              </OverlayTrigger>
            )}
          </tr>
        </thead>
        <tbody>
          {!rows.length && !$view?.value?.isTableLoading && (
            <tr>
              <td className="border-0 w-100" colSpan={headers.length + (canFilterColumns ? 2 : 1)}>
                No records found
              </td>
            </tr>
          )}
          {$view?.value?.isTableLoading && (
            <tr>
              <td colSpan={headers.length + (canFilterColumns ? 2 : 1)} className="text-center border-0">
                <TableLoader length={itemsPerPageAmount} />
              </td>
            </tr>
          )}
          {!$view?.value?.isTableLoading && rows.map((row, rowIdx) => (
            <tr
              key={rowIdx}
              onClick={() => onRowClick(row)}
              style={{ cursor: rowCursor, visibility: $view?.value?.isTableLoading ? 'hidden' : 'visible' }}
              className={rowClassName}
            >
              {hasCheckboxes && (
                <td className="border-0">
                  <Form.Check
                    checked={$view?.value?.selectedItems?.some(({ id }) => id === row.id)}
                    onClick={(e) => {
                      e.stopPropagation();
                      if ($view) {
                        $view.update({ isShiftKey: e.shiftKey });
                      }
                    }}
                    onChange={(e) => {
                      e.stopPropagation();
                      if (!$view) return;
                      let selectedItems = $view.value?.selectedItems || [];
                      if (!e.target.checked) {
                        selectedItems = selectedItems.filter(({ id }) => id !== row.id);
                      } else {
                        selectedItems.push(row);
                      }
                      $view.update({ selectedItems, lastCheckedIndex: rowIdx, isShiftKey: false });
                    }}
                  />
                </td>
              )}
              {headers.map(({ key, isHidden, align }, idx) => (
                !isHidden ? (
                  <td key={idx} className={`border-0${align === 'end' ? ' text-end' : ''}`}>
                    {typeof row?.[key] === 'function' ? row[key]() : row[key]}
                  </td>
                ) : null
              ))}
              {canFilterColumns && <td />}
            </tr>
          ))}
        </tbody>
      </Table>
      {hasPagination && (
        <Pagination
          $filter={$filter}
          itemsPerPageAmount={itemsPerPageAmount}
          paginationMaxButtonAmount={paginationMaxButtonAmount}
          totalItemsCount={safeTotalCount}
          currentPageItemsCount={resolvedPageItemCount}
          currentPage={resolvedCurrentPage}
          filterToUrlParams={filterToUrlParams}
          syncUrl={syncUrl}
          pageLimitControl={paginationLayout === 'portfolio' ? null : pageLimitControl}
          tone={paginationTone}
          entityName={paginationEntityName}
          pageLabelFormat={paginationPageLabelFormat}
          showShowingPrefix={paginationShowShowingPrefix}
          className={paginationFooterClassName}
          paginationLayout={paginationLayout}
          entityLabel={paginationEntityLabel}
          onPageLimitChange={
            paginationLayout === 'portfolio' ? handlePortfolioPageLimitChange : null
          }
          includeEntityInRange={paginationIncludeEntityInRange}
          filterQueryStorageKey={filterQueryStorageKey}
        />
      )}
    </div>
  );
};

export default SignalTable;
