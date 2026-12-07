const COMPLIANCE_KEYS = [
  'quarterlyPackageComplete',
  'impactQuestionnaireComplete',
  'taxReturn2025Complete',
];

export const draftFromLoansFilter = (filter = {}) => ({
  interestType: filter.interestType || '',
  watchScore: filter.watchScore ?? '',
  relationshipManager: filter.relationshipManager || '',
  quarterlyPackageComplete: filter.quarterlyPackageComplete || '',
  impactQuestionnaireComplete: filter.impactQuestionnaireComplete || '',
  taxReturn2025Complete: filter.taxReturn2025Complete || '',
});

export const countLoansFacetFilters = (filter = {}) => {
  let count = 0;
  if (filter.interestType) count += 1;
  if (filter.watchScore !== '' && filter.watchScore != null) count += 1;
  if (filter.relationshipManager) count += 1;
  COMPLIANCE_KEYS.forEach((key) => {
    if (filter[key]) count += 1;
  });
  return count;
};