import { formatCurrency } from '@src/utils/formatCurrency';
import { WATCH_SCORE_OPTIONS } from '@src/consts/consts';
import {
  buildOverviewComplianceRows,
  getBorrowerNextMaturityDate,
  getBorrowerOutstandingBalance,
  getBorrowerRiskRating,
  getPrimaryLoanForSummary,
} from './borrowerDetail.helpers';

export const RISK_RATING_SCALE_MAX = 5;

const toLocalDate = (dateString) => {
  const str = String(dateString ?? '').trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, y, m, d] = match.map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(dateString);
};

export const formatCurrencyCompact = (amount) => {
  const n = Number(amount);
  if (!Number.isFinite(n)) return '—';
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return formatCurrency(n);
};

export const getBorrowerOriginalLoanTotal = (borrower) => {
  const loans = borrower?.loans || [];
  if (loans.length === 0) return null;
  const total = loans.reduce((sum, loan) => {
    const original = Number(loan?.loanAmount ?? loan?.principalAmount ?? 0);
    return sum + (Number.isFinite(original) ? original : 0);
  }, 0);
  return total > 0 ? total : null;
};

export const getOutstandingPaydownVisual = (borrower) => {
  const outstanding = getBorrowerOutstandingBalance(borrower);
  const original = getBorrowerOriginalLoanTotal(borrower);
  if (outstanding == null || !original) return null;
  const paidPct = Math.round(((original - outstanding) / original) * 100);
  const clamped = Math.max(0, Math.min(100, paidPct));
  return {
    paidPct: clamped,
    meta: `${clamped}% paid of ${formatCurrencyCompact(original)}`,
  };
};

export const getLatestBorrowerDscr = (borrower) => {
  const latest = borrower?.financials?.[0];
  if (!latest?.debtService && latest?.debtService !== 0) return null;
  const n = Number(latest.debtService);
  return Number.isFinite(n) ? n : null;
};

export const getMinDscrCovenant = (borrower) => {
  const loan = getPrimaryLoanForSummary(borrower);
  if (loan?.debtServiceCovenant == null || loan.debtServiceCovenant === '') return null;
  const n = Number(loan.debtServiceCovenant);
  return Number.isFinite(n) ? n : null;
};

export const getDscrVisual = (borrower) => {
  const dscr = getLatestBorrowerDscr(borrower);
  const min = getMinDscrCovenant(borrower);
  if (dscr == null) return null;
  const scaleMax = Math.max(2.5, min ? min + 1 : 2.5, dscr + 0.25);
  const fillPct = Math.max(0, Math.min(100, (dscr / scaleMax) * 100));
  const markerPct = min != null ? Math.max(0, Math.min(100, (min / scaleMax) * 100)) : null;
  let meta = 'Latest from financials';
  if (min != null) {
    const cushion = dscr - min;
    meta = cushion < 0.15
      ? `Min ${min}x · thin cushion`
      : `Min ${min}x · cushion ${cushion.toFixed(2)}x`;
  }
  return {
    value: `${dscr.toFixed(2)}x`,
    fillPct,
    markerPct,
    meta,
  };
};

export const parseRiskRatingNumeric = (rating) => {
  if (rating == null || rating === '') return null;
  const n = Number(rating);
  if (Number.isFinite(n)) {
    return Math.max(1, Math.min(RISK_RATING_SCALE_MAX, Math.round(n)));
  }
  const s = String(rating).toLowerCase();
  if (s.includes('critical') || s.includes('high risk')) return 5;
  if (s.includes('high')) return 5;
  if (s.includes('concerning')) return 4;
  if (s.includes('watch') || s.includes('medium')) return 4;
  if (s.includes('typical') || s.includes('moderate')) return 3;
  if (s.includes('anchor')) return 2;
  if (s.includes('winning')) return 1;
  if (s.includes('low') || s.includes('pass')) return 2;
  return null;
};

export const getRiskRatingWord = (rating, numeric) => {
  if (numeric != null && WATCH_SCORE_OPTIONS[numeric]) {
    return WATCH_SCORE_OPTIONS[numeric].label.replace(/^\d+\s*-\s*/, '').trim();
  }
  if (typeof rating === 'string' && rating && !Number.isFinite(Number(rating))) {
    return rating;
  }
  return '';
};

export const getRiskSegmentTone = (index) => {
  if (index <= 2) return 'low';
  if (index <= 4) return 'medium';
  return 'high';
};

export const getMaturityRelativeMeta = (dateStr) => {
  if (!dateStr) return null;
  const target = toLocalDate(dateStr);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  let months = (target.getFullYear() - now.getFullYear()) * 12
    + (target.getMonth() - now.getMonth());
  if (target.getDate() < now.getDate()) months -= 1;
  if (months < 0) return 'Past due';
  const years = Math.floor(months / 12);
  const mo = months % 12;
  if (years > 0 && mo > 0) return `in ${years} yr ${mo} mo`;
  if (years > 0) return `in ${years} yr`;
  return `in ${mo} mo`;
};

export const getMaturityTimelinePct = (borrower, maturityDateStr) => {
  const loan = getPrimaryLoanForSummary(borrower);
  const startRaw = loan?.closingDate || loan?.originalDate || loan?.loanClosingDate;
  if (!startRaw || !maturityDateStr) return 58;
  const start = toLocalDate(startRaw).getTime();
  const end = toLocalDate(maturityDateStr).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 58;
  const now = Date.now();
  const pct = ((now - start) / (end - start)) * 100;
  return Math.max(8, Math.min(92, Math.round(pct)));
};

export const formatMaturityHeadline = (dateStr) => {
  if (!dateStr) return null;
  const d = toLocalDate(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

const SNAPSHOT_COMPLIANCE_ITEM_COUNT = 4;

export const getComplianceSnapshotVisual = (borrower) => {
  const rows = buildOverviewComplianceRows(borrower);
  const segmentStates = [];

  if (borrower?.taxReturn2025Complete !== undefined) {
    segmentStates.push(borrower.taxReturn2025Complete ? 'complete' : 'due');
  }
  if (borrower?.quarterlyPackageComplete !== undefined) {
    segmentStates.push(borrower.quarterlyPackageComplete ? 'complete' : 'due');
  }
  if (borrower?.impactQuestionnaireComplete !== undefined) {
    segmentStates.push(borrower.impactQuestionnaireComplete ? 'complete' : 'pending');
  }
  if ((borrower?.loans || []).length > 0) {
    segmentStates.push('complete');
  }

  while (segmentStates.length < SNAPSHOT_COMPLIANCE_ITEM_COUNT) {
    segmentStates.push('pending');
  }

  const states = segmentStates.slice(0, SNAPSHOT_COMPLIANCE_ITEM_COUNT);
  const completeCount = states.filter((s) => s === 'complete').length;
  const dueRow = rows.find((r) => r.tone === 'due');
  let meta = 'All items current';
  if (dueRow?.label === '2025 tax return') {
    meta = 'Tax return due Dec 17';
  } else if (dueRow) {
    meta = `${dueRow.label} due soon`;
  }

  return {
    completeCount,
    totalCount: SNAPSHOT_COMPLIANCE_ITEM_COUNT,
    segmentStates: states,
    meta,
  };
};

export const buildBorrowerSnapshotModel = (borrower) => {
  if (!borrower) return null;
  const outstanding = getBorrowerOutstandingBalance(borrower);
  const riskRaw = getBorrowerRiskRating(borrower);
  const riskNumeric = parseRiskRatingNumeric(riskRaw);
  const nextMaturity = getBorrowerNextMaturityDate(borrower);

  return {
    outstanding: outstanding != null ? formatCurrency(outstanding) : '—',
    paydown: getOutstandingPaydownVisual(borrower),
    risk: {
      numeric: riskNumeric,
      word: getRiskRatingWord(riskRaw, riskNumeric),
      raw: riskRaw,
    },
    dscr: getDscrVisual(borrower),
    maturity: {
      date: nextMaturity,
      headline: formatMaturityHeadline(nextMaturity),
      meta: getMaturityRelativeMeta(nextMaturity),
      timelinePct: getMaturityTimelinePct(borrower, nextMaturity),
    },
    compliance: getComplianceSnapshotVisual(borrower),
  };
};