export { getManagerName } from '@src/utils/relationshipManagers.utils';

export const getManagerInitials = (name) => {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const formatManagersTableCurrency = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

const EMPTY_CELL = '—';

export const formatManagersTableText = (value) => {
  if (value === null || value === undefined || String(value).trim() === '') return EMPTY_CELL;
  return String(value);
};

export const getDirectReports = (managerId, managers) => managers.filter((m) => m.managerId === managerId);

export const getReportsCount = (managerId, managers) => {
  const reports = getDirectReports(managerId, managers);
  return reports.length;
};

export const parseStatusFilter = (value) => {
  if (value === 'active') return true;
  if (value === 'inactive') return false;
  return '';
};

export const getManagerOptionsWithNone = (managers, excludeId = null) => {
  const filteredManagers = managers.filter((m) => m.isActive && m.id !== excludeId);
  const managerOptions = filteredManagers.map((m) => ({
    value: m.id,
    label: `${m.name} - ${m.positionTitle}`,
  }));

  return [
    { value: '', label: 'None (Top Level)' },
    ...managerOptions,
  ];
};
