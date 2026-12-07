import {
  $relationshipManagers,
  $relationshipManagersFilter,
  $relationshipManagersView,
} from '@src/signals';
import relationshipManagersApi from '@src/api/relationshipManagers.api';
import { resolveManagersPageLimit } from './managers.consts';

const matchesSearch = (manager, term) => {
  const t = term.toLowerCase();
  return (
    manager.name?.toLowerCase().includes(t)
    || manager.email?.toLowerCase().includes(t)
    || manager.positionTitle?.toLowerCase().includes(t)
    || manager.position_title?.toLowerCase().includes(t)
    || manager.officeLocation?.toLowerCase().includes(t)
    || manager.office_location?.toLowerCase().includes(t)
    || manager.phone?.toLowerCase().includes(t)
  );
};

const compareManagers = (a, b, sortKey, sortDirection) => {
  const dir = sortDirection === 'desc' ? -1 : 1;
  const key = sortKey || 'name';

  const val = (row) => {
    if (key === 'portfolioValue' || key === 'portfolio_value') return Number(row.portfolioValue) || 0;
    if (key === 'loansCount' || key === 'loans_count') return Number(row.loansCount) || 0;
    if (key === 'isActive') return row.isActive ? 1 : 0;
    const v = row[key];
    if (v == null) return '';
    return typeof v === 'string' ? v.toLowerCase() : v;
  };

  const av = val(a);
  const bv = val(b);
  if (av < bv) return -1 * dir;
  if (av > bv) return 1 * dir;
  return 0;
};

export const applyManagersListView = () => {
  const { allList } = $relationshipManagers.value;
  const {
    searchTerm,
    statusSegment,
    sortKey,
    sortDirection,
    page,
    limit,
  } = $relationshipManagersFilter.value;

  const tabCounts = {
    active: allList.filter((m) => m.isActive).length,
    inactive: allList.filter((m) => !m.isActive).length,
    all: allList.length,
  };

  let filtered = [...allList];

  if (statusSegment === 'active') {
    filtered = filtered.filter((m) => m.isActive);
  } else if (statusSegment === 'inactive') {
    filtered = filtered.filter((m) => !m.isActive);
  }

  if (searchTerm?.trim()) {
    filtered = filtered.filter((m) => matchesSearch(m, searchTerm.trim()));
  }

  if (sortKey) {
    filtered.sort((a, b) => compareManagers(a, b, sortKey, sortDirection || 'asc'));
  }

  const totalCount = filtered.length;
  const pageLimit = resolveManagersPageLimit(limit);
  const safePage = Math.max(1, Math.min(page || 1, Math.max(1, Math.ceil(totalCount / pageLimit) || 1)));
  if (safePage !== page) {
    $relationshipManagersFilter.update({ page: safePage });
  }
  const start = (safePage - 1) * pageLimit;
  const pageList = filtered.slice(start, start + pageLimit);

  $relationshipManagers.update({
    pageList,
    totalCount,
    tabCounts,
  });
};

export const fetchManagers = async ({ isShowLoader = true } = {}) => {
  try {
    if (isShowLoader) {
      $relationshipManagersView.update({ isTableLoading: true });
      $relationshipManagers.update({ isTableLoading: true });
    }

    const managersResponse = await relationshipManagersApi.getAll({});
    const allList = managersResponse.data || managersResponse || [];

    const normalized = Array.isArray(allList) ? allList : [];
    $relationshipManagers.update({
      allList: normalized,
      list: normalized,
      isTableLoading: false,
    });
    if (isShowLoader) {
      $relationshipManagersView.update({ isTableLoading: false });
    }
    applyManagersListView();
  } catch (error) {
    console.error('Failed to fetch managers:', error);
    $relationshipManagers.update({ isTableLoading: false });
    $relationshipManagersView.update({ isTableLoading: false });
  }
};