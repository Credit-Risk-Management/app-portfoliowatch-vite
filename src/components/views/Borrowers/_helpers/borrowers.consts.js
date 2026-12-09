import { PAGE_LIMIT_OPTIONS } from '@src/consts/consts';

/** Debounce search typing before list refetch (avoids overlapping API calls). */
export const BORROWERS_SEARCH_DEBOUNCE_MS = 350;

export const BORROWERS_DEFAULT_PAGE_LIMIT = 25;

export const resolveBorrowersPageLimit = (rawLimit) => {
  const limit = Number(rawLimit);
  const allowed = PAGE_LIMIT_OPTIONS.map((option) => option.value);
  return allowed.includes(limit) ? limit : BORROWERS_DEFAULT_PAGE_LIMIT;
};

export const CLIENT_TYPE_OPTIONS = [
  { value: 'Business', label: 'Business' },
  { value: 'SBA CA', label: 'SBA CA' },
  { value: 'C&I', label: 'C&I' },
  { value: 'CRE', label: 'CRE' },
];

/**
 * Borrowers list compliance checklist (maps to API boolean query params).
 * One active option per group; multiple groups combine with OR.
 */
export const COMPLIANCE_FILTER_GROUPS = [
  {
    key: 'quarterlyPackageComplete',
    label: 'Quarterly (Q)',
    shortLabel: 'Quarterly',
    options: [
      { value: 'true', label: 'On file' },
      { value: 'false', label: 'Not on file' },
    ],
  },
  {
    key: 'impactQuestionnaireComplete',
    label: 'Impact questionnaire (I-Q)',
    shortLabel: 'Impact',
    options: [
      { value: 'true', label: 'Submitted' },
      { value: 'false', label: 'Not submitted' },
    ],
  },
  {
    key: 'taxReturn2025Complete',
    label: '2025 tax return',
    shortLabel: '2025 tax return',
    options: [
      { value: 'true', label: 'On file' },
      { value: 'false', label: 'Not on file' },
    ],
  },
];

export const INDUSTRY_TYPE_OPTIONS = [
  { value: 'Technology', label: 'Technology' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Manufacturing', label: 'Manufacturing' },
  { value: 'Retail', label: 'Retail' },
  { value: 'Real Estate', label: 'Real Estate' },
  { value: 'Other', label: 'Other' },
];

export const TABLE_HEADERS = [
  { key: 'name', value: 'Borrower', sortKey: 'name' },
  { key: 'clientRiskRating', value: 'Risk', sortKey: 'clientRiskRating' },
  { key: 'docs', value: 'Docs' },
  { key: 'totalBalance', value: 'Balance', sortKey: 'totalBalance', align: 'end' },
  { key: 'actions', value: '' },
];
