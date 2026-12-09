export const formatWatchCategoryName = (name) => {
  if (name === 'AccountabilityScore') return 'Accountability';
  if (name === 'Weighted Exposure') return 'Weighted exposure';
  return name
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

export const formatWatchWeightPercent = (weight) => {
  if (weight == null || Number.isNaN(Number(weight))) return '—';
  const n = Number(weight);
  const pct = n <= 1 ? n * 100 : n;
  return `${pct.toFixed(0)}%`;
};

export const buildWatchChartData = (breakdown) => {
  if (!breakdown) return [];
  const isNewFormat = breakdown.categories !== undefined;
  const getScoreValue = (score) => (score ? score : 0);

  if (isNewFormat) {
    return Object.entries(breakdown.categories || {}).map(([categoryName, categoryData]) => ({
      shortMetric: categoryData.letter,
      categoryName: formatWatchCategoryName(categoryName),
      originalCategoryName: categoryName,
      performance: getScoreValue(categoryData.score),
      score: categoryData.score,
      weight: categoryData.weight,
      fullMark: 8,
    }));
  }

  const components = breakdown.components || {};
  return Object.entries(components).map(([, comp]) => ({
    shortMetric: comp?.label?.slice(0, 3) || '?',
    categoryName: comp?.description || comp?.label || 'Metric',
    originalCategoryName: comp?.label,
    performance: getScoreValue(comp?.score),
    score: comp?.score,
    weight: null,
    fullMark: 8,
  }));
};

export const sortWatchMetrics = (chartData) => chartData.slice().sort((a, b) => {
  const order = ['W', 'A', 'T', 'C', 'H'];
  const iA = order.indexOf(a.shortMetric);
  const iB = order.indexOf(b.shortMetric);
  return (iA === -1 ? 99 : iA) - (iB === -1 ? 99 : iB);
});

export const watchScoreBarPct = (score, fullMark = 8) => {
  const n = Number(score);
  if (score == null || Number.isNaN(n)) return 0;
  return Math.min(100, Math.max(0, (n / fullMark) * 100));
};