import { formatDate } from './loans.helpers';

export const formatLoanCoverageRatioPlain = (ratio) => {
  if (ratio === null || ratio === undefined || ratio === '') return '—';
  const num = Number(ratio);
  if (Number.isNaN(num)) return '—';
  return num.toFixed(2);
};

export const buildLoanCollateralViewModel = (loan, entries = []) => {
  const sorted = [...entries].sort(
    (a, b) => new Date(b.asOfDate || 0) - new Date(a.asOfDate || 0),
  );
  const latest = sorted[0];
  const rawItems = latest && Array.isArray(latest.collateralItems) ? latest.collateralItems : [];
  const asOfLabel = latest?.asOfDate ? formatDate(latest.asOfDate) : null;

  const items = rawItems.map((item) => {
    const value = item.value || 0;
    const previousLiens = item.previousLiens || 0;
    return {
      description: item.description || '—',
      value,
      previousLiens,
      netValue: value - previousLiens,
    };
  });

  const totalGrossValue = items.reduce((sum, item) => sum + item.value, 0);
  const totalLiens = items.reduce((sum, item) => sum + item.previousLiens, 0);
  const totalNetValue = items.reduce((sum, item) => sum + item.netValue, 0);
  const principalBalance = loan?.principalAmount || 0;
  const coverage = principalBalance > 0 ? totalNetValue / principalBalance : null;
  const coverageBelowOne = coverage != null && coverage < 1;

  return {
    hasData: sorted.length > 0,
    latest,
    items,
    asOfLabel,
    totalGrossValue,
    totalLiens,
    totalNetValue,
    principalBalance,
    coverage,
    coverageBelowOne,
  };
};