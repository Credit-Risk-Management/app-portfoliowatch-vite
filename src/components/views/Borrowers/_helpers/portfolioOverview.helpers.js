import { formatCompactCurrency } from '@src/utils/formatCompactCurrency';

export const getPeakMaturityMonth = (schedule = []) => {
  if (!schedule.length) return null;
  return schedule.reduce(
    (best, row) => ((row.balance ?? 0) > (best?.balance ?? 0) ? row : best),
    schedule[0],
  );
};

export const sumMaturitySchedule = (schedule = []) => schedule.reduce(
  (sum, row) => sum + (row.balance ?? 0),
  0,
);

export const buildMaturityPeakCaption = (peak) => {
  if (!peak?.balance) return null;
  return `${peak.label} · ${formatCompactCurrency(peak.balance)}`;
};

export const buildNeedsAttentionBreakdown = ({
  overdueDocsCount = 0,
  pastDueLoansCount = 0,
  downgradedThisQuarterCount = 0,
} = {}) => ({
  docs: overdueDocsCount ?? 0,
  pastDue: pastDueLoansCount ?? 0,
  downgraded: downgradedThisQuarterCount ?? 0,
  total: (overdueDocsCount ?? 0) + (pastDueLoansCount ?? 0) + (downgradedThisQuarterCount ?? 0),
});

export const hasMaturityBalances = (schedule = []) => schedule.some(
  (row) => (row.balance ?? 0) > 0,
);

export const buildMaturityContextLine = (schedule = [], { isLoading = false } = {}) => {
  if (isLoading) return 'Loading…';
  if (!schedule.length || !hasMaturityBalances(schedule)) {
    return 'No maturities in the next 12 mo';
  }
  const peak = getPeakMaturityMonth(schedule);
  if (!peak?.balance) return 'No maturities in the next 12 mo';
  return `${peak.label} · ${formatCompactCurrency(peak.balance)}`;
};