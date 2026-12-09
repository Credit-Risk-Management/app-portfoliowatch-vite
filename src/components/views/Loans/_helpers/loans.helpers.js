import { $borrowers } from '@src/signals';
import { WATCH_SCORE_OPTIONS } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { formatDateNumeric } from '@src/utils/formatDate';

/**
 * Finds and returns a client/borrower by ID
 */
export const getClientById = (clientId) => ($borrowers.value?.list || []).find((client) => client.id === clientId) || null;

export { formatRatio } from '@src/utils/formatRatio';
export { formatDateNumeric as formatDate } from '@src/utils/formatDate';

export const formatLoanDscrDisplay = (value) => {
  if (value === null || value === undefined || value === '') return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return '—';
  return `${num.toFixed(2)}x`;
};

export const formatLoanCoverageDisplay = (ratio) => {
  if (ratio === null || ratio === undefined || ratio === '') return '—';
  const num = Number(ratio);
  if (Number.isNaN(num)) return '—';
  return `${num.toFixed(2)}x`;
};

/** Context under Global DSCR on loan cash flow card. */
export const getGlobalDscrContextLine = (dscr, covenantMinimum) => {
  if (dscr == null || covenantMinimum == null) return null;
  const actual = Number(dscr);
  const minimum = Number(covenantMinimum);
  if (Number.isNaN(actual) || Number.isNaN(minimum)) return null;
  if (actual < minimum) {
    return { text: 'Below covenant', tone: 'danger' };
  }
  return null;
};

export { getRelationshipManagerOptions } from '@src/utils/relationshipManagers.utils';

/** e.g. `3 · Typical` for loans table WATCH column */
export const formatWatchScoreTableCell = (watchScore) => {
  if (watchScore == null || watchScore === '') return '—';
  const option = WATCH_SCORE_OPTIONS[watchScore];
  if (!option) return '—';
  const shortName = option.label.replace(/^\d+\s*-\s*/, '').trim();
  return `${watchScore} · ${shortName}`;
};

/** Split WATCH cell into medium-weight score and regular-weight label. */
export const getWatchScoreTableCellParts = (watchScore) => {
  if (watchScore == null || watchScore === '') return null;
  const option = WATCH_SCORE_OPTIONS[watchScore];
  if (!option) return null;
  const shortName = option.label.replace(/^\d+\s*-\s*/, '').trim();
  return {
    score: String(watchScore),
    label: `· ${shortName}`,
  };
};

/** Loans table: amber for watch-tier scores, red for high risk, else #151517. */
export const getLoansTableWatchScoreClassName = (watchScore) => {
  const base = 'loans-table-watch-score';
  if (watchScore == null || watchScore === '') return `${base} ${base}--default`;
  const option = WATCH_SCORE_OPTIONS[watchScore];
  const shortName = (option?.label || '').replace(/^\d+\s*-\s*/, '').trim().toLowerCase();
  if (shortName.includes('high risk')) return `${base} ${base}--high-risk`;
  if (shortName.includes('watch') || shortName.includes('concerning')) return `${base} ${base}--watch`;
  const score = Number(watchScore);
  if (score === 5) return `${base} ${base}--high-risk`;
  if (score === 4) return `${base} ${base}--watch`;
  return `${base} ${base}--default`;
};

const EMPTY_CELL = '—';

export const formatLoansTableCurrency = (amount) => {
  if (amount === null || amount === undefined || amount === '') return EMPTY_CELL;
  const num = Number(amount);
  if (Number.isNaN(num)) return EMPTY_CELL;
  return formatCurrency(num);
};

export const formatLoansTableDate = (dateString) => {
  if (!dateString) return EMPTY_CELL;
  const formatted = formatDateNumeric(dateString);
  return formatted === '-' ? EMPTY_CELL : formatted;
};

export const formatBorrowerPickerLine = (c) => {
  const name = (c.name || '').trim() || 'Unnamed borrower';
  const extId = c.borrowerId != null && String(c.borrowerId).trim() !== ''
    ? String(c.borrowerId).trim()
    : null;
  return extId ? `${name} (${extId})` : name;
};

/**
 * Async-select options; includes `borrower` for onChange without a local list.
 */
export const mapBorrowersToPickerOptions = (borrowers) => (borrowers || []).map((c) => ({
  value: c.id,
  label: formatBorrowerPickerLine(c),
  borrower: c,
}));

/**
 * Controlled value for react-select when only form fields are known.
 */
export const borrowerPickerValueFromForm = (borrowerId, borrowerName) => {
  if (borrowerId == null || borrowerId === '') return null;
  const label = (borrowerName || '').trim() || 'Selected borrower';
  return { value: borrowerId, label };
};

/**
 * Syncs borrowerId / borrowerName when user picks or clears the borrower picker.
 */
export const handleBorrowerSelectChange = (option, updateForm) => {
  if (!option?.value) {
    updateForm({ borrowerId: null, borrowerName: '' });
    return;
  }
  const name = (option.borrower?.name || '').trim()
    || (option.label || '').replace(/\s*\([^)]*\)\s*$/, '').trim()
    || '';
  updateForm({
    borrowerId: option.value,
    borrowerName: name,
  });
};

/** Decimal places for all interest rate displays and inputs (e.g. 5.125%). */
export const INTEREST_RATE_DECIMALS = 3;

/**
 * Formats a percentage value (general-purpose; default 2 decimals).
 */
export const formatPercentage = (value) => {
  if (value === null || value === undefined) return '-';
  return `${Number(value).toFixed(2)}%`;
};

/**
 * Formats an interest rate as a percentage with {@link INTEREST_RATE_DECIMALS} places.
 */
export const formatInterestRatePercent = (value) => formatPercent(value, INTEREST_RATE_DECIMALS);

/**
 * Returns the label for a risk rating
 */
export const getRiskRatingLabel = (rating, labels) => labels[rating] || rating;

/**
 * Formats a percentage value (alias for formatPercentage, but handles empty strings)
 * @param {number} decimals - Number of decimal places (default 2; use {@link INTEREST_RATE_DECIMALS} for interest rates)
 */
export const formatPercent = (value, decimals = 2) => {
  if (value === null || value === undefined || value === '') return '-';
  const num = Number(value);
  if (Number.isNaN(num)) return '-';
  return `${num.toFixed(decimals)}%`;
};

/**
 * Calculate covenant status and return variant for color coding
 * All covenants: higher actual is better (actual should be >= covenant)
 */
export const getCovenantStatus = (actual, covenant) => {
  if (!actual || !covenant) return { variant: 'secondary', status: 'N/A', percentage: null };

  const percentage = (actual / covenant) * 100;

  if (actual >= covenant) {
    return { variant: 'success', status: 'Meeting', percentage };
  } if (percentage >= 90) {
    return { variant: 'warning', status: 'Warning', percentage };
  }
  return { variant: 'danger', status: 'Below', percentage };
};

/**
 * Get health score color class based on score value
 */
export const getHealthScoreColor = (score) => {
  if (score >= 80) return 'text-success';
  if (score >= 60) return 'text-warning';
  return 'text-danger';
};

/**
 * Convert markdown links to HTML anchor tags
 */
export const renderMarkdownLinks = (text) => {
  if (!text) return '';
  // Replace [text](url) with <a> tags
  return text.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
};

const latestGuarantorFinancialForLoanDetail = (financials) => {
  if (!Array.isArray(financials) || financials.length === 0) return null;
  return [...financials].sort(
    (a, b) => new Date(b.asOfDate || 0) - new Date(a.asOfDate || 0),
  )[0];
};

/**
 * Annual dollar debt service from latest borrower debt worksheet (matches BorrowerDebtServiceTab).
 * @param {null|{ totalMonthlyPayment?: number|string|null }} row
 */
export const annualDebtServiceFromWorksheetRow = (row) => {
  if (!row || row.totalMonthlyPayment == null || row.totalMonthlyPayment === '') return null;
  const m = Number(row.totalMonthlyPayment);
  if (!Number.isFinite(m)) return null;
  return Math.floor(m) * 12;
};

const sumLoanGuarantorsLatestField = (guarantors, field) => {
  if (!Array.isArray(guarantors)) return null;
  let sum = 0;
  let has = false;
  guarantors.forEach((g) => {
    const snap = latestGuarantorFinancialForLoanDetail(g.financials);
    if (!snap || snap[field] == null || snap[field] === '') return;
    const n = Number(snap[field]);
    if (!Number.isFinite(n)) return;
    has = true;
    sum += n;
  });
  return has ? sum : null;
};

/**
 * Global cash flow: business EBITDA + personal AGI vs business + personal debt service;
 * global DSCR = combined income ÷ combined debt service; excess = income − combined debt service.
 */
export const computeLoanGlobalCashFlowAnalysis = ({
  borrowerEbitda,
  latestDebtScheduleRow,
  loanGuarantors,
}) => {
  const businessEbitda = borrowerEbitda != null && borrowerEbitda !== ''
    ? Number(borrowerEbitda)
    : null;
  const bizEbitdaFin = Number.isFinite(businessEbitda) ? businessEbitda : null;

  const businessDebtServiceAnnual = annualDebtServiceFromWorksheetRow(latestDebtScheduleRow ?? null);

  const personalAgi = sumLoanGuarantorsLatestField(loanGuarantors, 'adjustedGrossIncome');
  const personalDebtServiceAnnual = sumLoanGuarantorsLatestField(loanGuarantors, 'annualDebtService');

  const hasIncomePiece = bizEbitdaFin != null || personalAgi != null;
  const combinedIncome = hasIncomePiece
    ? (bizEbitdaFin ?? 0) + (personalAgi ?? 0)
    : null;

  const hasDebtPiece = businessDebtServiceAnnual != null || personalDebtServiceAnnual != null;
  const combinedDebtService = hasDebtPiece
    ? (businessDebtServiceAnnual ?? 0) + (personalDebtServiceAnnual ?? 0)
    : null;

  let globalDebtServiceCoverageRatio = null;
  if (
    combinedDebtService != null
    && combinedDebtService > 0
    && combinedIncome != null
  ) {
    globalDebtServiceCoverageRatio = combinedIncome / combinedDebtService;
  }

  let excessCashFlow = null;
  if (combinedIncome != null && combinedDebtService != null) {
    excessCashFlow = combinedIncome - combinedDebtService;
  }

  return {
    businessEbitda: bizEbitdaFin,
    businessDebtServiceAnnual,
    personalAgi,
    personalDebtServiceAnnual,
    globalDebtServiceCoverageRatio,
    excessCashFlow,
  };
};
