import { formatCurrency } from '@src/utils/formatCurrency';
import { formatDate, formatInterestRatePercent } from './loans.helpers';

/** Placeholder until API exposes next financials due on the loan. */
export const LOAN_DETAIL_NEXT_FINANCIALS_DUE = '2025-12-20';

export const formatLoanDetailDash = (value) => {
  if (value == null || value === '' || value === 'N/A' || value === '-') return '—';
  return value;
};

export const buildLoanMetaLine = (loan) => {
  if (!loan) return '';
  const loanId = loan.loanNumber || loan.loanId || loan.id;
  const typeLabel = loan.loanType || loan.borrower?.borrowerType;
  const borrowerId = loan.borrower?.borrowerId;
  const rmName = loan.relationshipManager?.name || 'Unknown';
  const segments = [
    loanId,
    typeLabel,
    borrowerId,
    `RM: ${rmName}`,
  ].filter(Boolean);
  return segments.join(' · ');
};

export const resolveNextFinancialsDueDate = () => LOAN_DETAIL_NEXT_FINANCIALS_DUE;

export const isPastDueDate = (dateStr) => {
  if (!dateStr) return false;
  const due = new Date(dateStr);
  if (Number.isNaN(due.getTime())) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  due.setHours(0, 0, 0, 0);
  return due < today;
};

const toLocalDate = (dateString) => {
  const str = String(dateString ?? '').trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, y, m, d] = match.map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(dateString);
};

export const getLoanOriginalPrincipalAmount = (loan) => {
  const raw = loan?.originalAmount ?? loan?.loanAmount ?? loan?.originalPrincipalAmount;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? n : null;
};

export const getLoanPrincipalPaydownFillPct = (loan) => {
  const original = getLoanOriginalPrincipalAmount(loan);
  const current = Number(loan?.principalAmount);
  if (!original || !Number.isFinite(current)) return null;
  const paidPct = ((original - current) / original) * 100;
  return Math.max(0, Math.min(100, Math.round(paidPct)));
};

export const getLoanTermElapsedPct = (loan) => {
  const start = loan?.loanOriginationDate;
  const end = loan?.loanMaturityDate;
  if (!start || !end) return null;
  const startMs = toLocalDate(start).getTime();
  const endMs = toLocalDate(end).getTime();
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs <= startMs) return null;
  const now = Date.now();
  const pct = ((now - startMs) / (endMs - startMs)) * 100;
  return Math.max(0, Math.min(100, pct));
};

export const formatLoanMaturityRemaining = (maturityDateStr) => {
  if (!maturityDateStr) return null;
  const end = toLocalDate(maturityDateStr);
  if (Number.isNaN(end.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const monthsTotal = (end.getFullYear() - today.getFullYear()) * 12
    + (end.getMonth() - today.getMonth());
  if (monthsTotal < 0) return 'Matured';
  if (monthsTotal === 0) return 'in < 1 mo';
  const years = Math.floor(monthsTotal / 12);
  const months = monthsTotal % 12;
  const parts = [];
  if (years > 0) parts.push(`${years} yr${years === 1 ? '' : 's'}`);
  if (months > 0) parts.push(`${months} mo`);
  return `in ${parts.join(' ')}`;
};

const watchScoreWordLabel = (watchScoreOption) => {
  const label = watchScoreOption?.label;
  if (!label) return '';
  return String(label).replace(/^\d+\s*-\s*/, '').trim();
};

export const buildLoanSnapshotModel = (loan, watchScoreOption) => {
  if (!loan) return null;
  const dueIso = resolveNextFinancialsDueDate();
  const overdue = isPastDueDate(dueIso);
  const payment = loan.paymentAmount != null ? formatCurrency(loan.paymentAmount) : null;
  const interestType = formatLoanDetailDash(loan.typeOfInterest);
  const maturityRemaining = formatLoanMaturityRemaining(loan.loanMaturityDate);
  const originated = loan.loanOriginationDate
    ? formatDate(loan.loanOriginationDate)
    : null;

  let maturityMeta = '—';
  if (maturityRemaining && originated) {
    maturityMeta = `${maturityRemaining} · originated ${originated}`;
  } else if (maturityRemaining) {
    maturityMeta = maturityRemaining;
  } else if (originated) {
    maturityMeta = `originated ${originated}`;
  }

  return {
    principal: {
      headline: formatCurrency(loan.principalAmount),
      meta: payment ? `Payment ${payment} / mo` : 'Payment —',
      paydownFillPct: getLoanPrincipalPaydownFillPct(loan),
      hasOriginal: getLoanOriginalPrincipalAmount(loan) != null,
    },
    watch: {
      score: loan.watchScore,
      word: watchScoreWordLabel(watchScoreOption),
      meta: loan.currentRiskRating != null
        ? `Internal risk rating ${loan.currentRiskRating}`
        : 'Internal risk rating —',
    },
    interest: {
      headline: formatInterestRatePercent(loan.currentInterestRate),
      meta: `Type ${interestType}`,
    },
    maturity: {
      headline: formatDate(loan.loanMaturityDate),
      meta: maturityMeta,
      termElapsedPct: getLoanTermElapsedPct(loan),
    },
    financialsDue: {
      headline: formatDate(dueIso),
      overdue,
    },
  };
};