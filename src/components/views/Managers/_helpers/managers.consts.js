import { PAGE_LIMIT_OPTIONS } from '@src/consts/consts';

export const MANAGER_LIST_SEGMENTS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  ALL: 'all',
};

export const MANAGERS_DEFAULT_PAGE_LIMIT = 25;

export const resolveManagersPageLimit = (limit) => {
  const parsed = Number(limit);
  const allowed = PAGE_LIMIT_OPTIONS.map((o) => o.value);
  return allowed.includes(parsed) ? parsed : MANAGERS_DEFAULT_PAGE_LIMIT;
};

export const TABLE_HEADERS = [
  { key: 'name', value: 'Name', sortKey: 'name' },
  { key: 'phone', value: 'Phone', sortKey: 'phone' },
  { key: 'officeLocation', value: 'Office', sortKey: 'officeLocation' },
  { key: 'portfolio_value', value: 'Portfolio', sortKey: 'portfolioValue' },
  { key: 'loans_count', value: 'Loans', sortKey: 'loansCount' },
  { key: 'status', value: 'Status', sortKey: 'isActive' },
  { key: 'actions', value: '' },
];

export const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active Only' },
  { value: 'inactive', label: 'Inactive Only' },
];

export const STATUS_OPTIONS = [
  { value: true, label: 'Active' },
  { value: false, label: 'Inactive' },
];
