import { WATCH_SCORE_OPTIONS } from '@src/consts/consts';

export { getManagerName } from '@src/utils/relationshipManagers.utils';

export const toSentenceCaseLabel = (text) => {
  if (text === null || text === undefined || String(text).trim() === '') return '';
  const lower = String(text).trim().toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
};

/** e.g. `2 - Anchor` → `2 · Anchor` (sentence case on the label) */
export const formatWatchScoreMiddleDotLabel = (rating) => {
  const label = WATCH_SCORE_OPTIONS[rating]?.label;
  if (!label) return String(rating);
  const match = String(label).match(/^(\d+)\s*-\s*(.+)$/);
  if (match) return `${match[1]} · ${toSentenceCaseLabel(match[2])}`;
  return String(label).replace(/\s*-\s*/, ' · ');
};

export const formatManagerPositionLabel = (position) => {
  if (!position) return 'Relationship manager';
  return toSentenceCaseLabel(position);
};

export const computeWeightedWatchScoreAverage = (distribution = []) => {
  let weightedSum = 0;
  let totalWeight = 0;

  distribution.forEach((entry) => {
    const rating = Number(entry?.rating);
    const value = Number(entry?.value) || 0;
    if (value > 0 && rating >= 1 && rating <= 5) {
      weightedSum += rating * value;
      totalWeight += value;
    }
  });

  if (totalWeight <= 0) return null;
  return weightedSum / totalWeight;
};

export const formatManagerWatchScoreCardFooter = ({
  isCount,
  distribution,
  formatPrincipal,
}) => {
  const avg = computeWeightedWatchScoreAverage(distribution);
  const avgLabel = avg != null ? avg.toFixed(1) : '—';
  const totalWeight = distribution.reduce((sum, entry) => sum + (Number(entry?.value) || 0), 0);

  if (isCount) {
    const loanCount = Math.round(totalWeight);
    const loansLabel = loanCount === 1 ? 'loan' : 'loans';
    return `${loanCount} ${loansLabel} · Avg. score ${avgLabel}`;
  }

  const principalLabel = formatPrincipal ? formatPrincipal(totalWeight) : String(totalWeight);
  return `${principalLabel} principal · Avg. score ${avgLabel}`;
};

export const getManagerBorrowerRowTrailing = (borrower) => {
  const watchRaw = borrower?.watchScore ?? borrower?.watch_score
    ?? borrower?.clientRiskRating ?? borrower?.client_risk_rating;
  const rating = watchRaw != null && watchRaw !== '' ? Number(watchRaw) : null;
  if (rating != null && !Number.isNaN(rating) && rating >= 1 && rating <= 5) {
    return { type: 'watch', rating: Math.round(rating) };
  }

  const balance = borrower?.totalBalance ?? borrower?.total_balance;
  if (balance != null && balance !== '') {
    const num = Number(balance);
    if (!Number.isNaN(num)) {
      return { type: 'balance', value: num };
    }
  }

  return null;
};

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
