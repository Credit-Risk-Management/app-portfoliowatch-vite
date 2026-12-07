/** Compact USD for large portfolio values (e.g. $101.3M). */
export const formatCompactCurrency = (amount, currency = 'USD') => {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return '—';

  const value = Number(amount);
  if (Math.abs(value) < 1_000_000) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    notation: 'compact',
    compactDisplay: 'short',
    maximumFractionDigits: 1,
  }).format(value);
};

export default formatCompactCurrency;