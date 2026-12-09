export { formatDateNumeric as formatDate } from '@src/utils/formatDate';
export { getManagerName, getManagerOptions } from '@src/utils/relationshipManagers.utils';

/**
 * Formats a phone number
 */
export const formatPhoneNumber = (phone) => {
  if (!phone) return '-';
  return phone;
};

/**
 * Formats an email address
 */
export const formatEmail = (email) => {
  if (!email) return '-';
  return email;
};

/**
 * Formats a full address from components
 */
export const formatAddress = (borrower) => {
  if (!borrower) return 'N/A';

  const { streetAddress, city, state, zipCode } = borrower;

  if (!streetAddress && !city && !state && !zipCode) {
    return 'N/A';
  }

  const parts = [];
  if (streetAddress) parts.push(streetAddress);
  if (city) parts.push(city);
  if (state && zipCode) {
    parts.push(`${state} ${zipCode}`);
  } else if (state) {
    parts.push(state);
  } else if (zipCode) {
    parts.push(zipCode);
  }

  return parts.join(', ') || 'N/A';
};

/**
 * Get contact name
 */
export const getContactName = (contact) => {
  if (!contact) return 'Unknown';
  return `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || 'Unknown';
};

/**
 * Get health score color class based on score value
 */
export const getHealthScoreColor = (score) => {
  if (!score) return 'text-secondary';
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

/** True when borrower has stored impact questionnaire workforce fields (internal or public submit). */
export const hasImpactQuestionnaireWorkforceData = (borrower) => {
  if (!borrower) return false;
  return (
    borrower.currentEmployees != null
    && borrower.currentEmployees !== ''
    && borrower.averageMonthlyFte != null
    && borrower.averageMonthlyFte !== ''
    && borrower.averageEmployeeWage != null
    && borrower.averageEmployeeWage !== ''
  );
};

export const formatImpactQuestionnaireEmployees = (value) => {
  if (value == null || value === '') return '—';
  const n = typeof value === 'string' ? parseInt(value, 10) : Number(value);
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
};

export const formatImpactQuestionnaireFte = (value) => {
  if (value == null || value === '') return '—';
  const n = typeof value === 'string' ? parseFloat(value) : Number(value);
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 0 });
};

export const formatImpactQuestionnaireWagePerHour = (value) => {
  if (value == null || value === '') return '—';
  const n = typeof value === 'string' ? parseFloat(value) : Number(value);
  if (!Number.isFinite(n)) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
};

const toLocalDate = (dateString) => {
  const str = String(dateString).trim();
  const match = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) {
    const [, y, m, d] = match.map(Number);
    return new Date(y, m - 1, d);
  }
  return new Date(dateString);
};

export const formatMonthYear = (dateString) => {
  if (!dateString) return '—';
  const date = toLocalDate(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

/** Client / portfolio risk on a 1–5 scale (aligned with WATCH and internal loan risk ratings). */
export const getBorrowerRiskRating = (borrower) => {
  const client = borrower?.clientRiskRating;
  if (client != null && client !== '' && Number.isFinite(Number(client))) {
    return Number(client);
  }

  const primaryLoan = getPrimaryLoanForSummary(borrower);
  if (primaryLoan?.watchScore != null && primaryLoan.watchScore !== '') {
    return primaryLoan.watchScore;
  }
  if (primaryLoan?.currentRiskRating != null && primaryLoan.currentRiskRating !== '') {
    return primaryLoan.currentRiskRating;
  }

  const loanRisk = borrower?.loans?.find((loan) => loan?.currentRiskRating != null)?.currentRiskRating;
  if (loanRisk != null && loanRisk !== '') {
    return loanRisk;
  }

  return borrower?.borrowerRiskRating ?? client ?? null;
};

/** Display like mock: `4 Pass` for regulator-style numeric grades. */
export const formatClientRiskRatingDisplay = (rating) => {
  if (rating == null || rating === '') return '—';
  const asNumber = Number(rating);
  if (Number.isFinite(asNumber)) {
    if (asNumber <= 4) return `${asNumber} Pass`;
    if (asNumber === 5) return `${asNumber} Watch`;
    return String(asNumber);
  }
  return String(rating);
};

/** Pill tone for KPI risk rating: `low` | `medium` | `high` | `neutral`. */
export const getRiskRatingPillTone = (rating) => {
  if (rating == null || rating === '') return 'neutral';
  const asNumber = Number(rating);
  if (Number.isFinite(asNumber)) {
    if (asNumber <= 2) return 'low';
    if (asNumber <= 4) return 'medium';
    return 'high';
  }
  const normalized = String(rating).toLowerCase();
  if (normalized.includes('high') || normalized.includes('critical')) return 'high';
  if (normalized.includes('medium') || normalized.includes('watch')) return 'medium';
  if (normalized.includes('low') || normalized.includes('pass')) return 'low';
  return 'neutral';
};

export const getBorrowerOutstandingBalance = (borrower) => {
  if (borrower?.totalBalance != null && borrower.totalBalance !== '') {
    return Number(borrower.totalBalance);
  }
  const loans = borrower?.loans || [];
  if (loans.length === 0) return null;
  return loans.reduce((sum, loan) => {
    const amount = Number(loan?.principalAmount ?? loan?.loanAmount ?? 0);
    return sum + (Number.isFinite(amount) ? amount : 0);
  }, 0);
};

export const getBorrowerActiveLoanCount = (borrower) => (
  borrower?.loanCount ?? borrower?.loans?.length ?? 0
);

export const getBorrowerNextMaturityDate = (borrower) => {
  const dates = (borrower?.loans || [])
    .map((loan) => loan?.maturityDate || loan?.loanMaturityDate)
    .filter(Boolean)
    .map((d) => toLocalDate(d))
    .filter((d) => !Number.isNaN(d.getTime()));
  if (dates.length === 0) return null;
  dates.sort((a, b) => a - b);
  const earliest = dates[0];
  return earliest.toISOString().slice(0, 10);
};

export const getComplianceAttentionCount = (borrower) => (
  buildOverviewComplianceRows(borrower).filter((row) => row.tone === 'due').length
);

export const getPrimaryLoanForSummary = (borrower) => {
  const loans = borrower?.loans || [];
  if (loans.length === 0) return null;
  return [...loans].sort((a, b) => {
    const aAmt = Number(a?.principalAmount ?? a?.loanAmount ?? 0);
    const bAmt = Number(b?.principalAmount ?? b?.loanAmount ?? 0);
    return bAmt - aAmt;
  })[0];
};

export const formatLoanRateSummary = (loan) => {
  if (!loan) return '—';
  const rate = loan.interestRate ?? loan.currentInterestRate;
  const rateText = rate != null && rate !== '' ? `${parseFloat(rate).toFixed(2)}%` : null;
  const type = loan.typeOfInterest ? String(loan.typeOfInterest).toLowerCase() : 'fixed';
  const maturity = formatMonthYear(loan.maturityDate || loan.loanMaturityDate);
  const parts = [];
  if (rateText) parts.push(`${rateText} ${type}`);
  if (maturity && maturity !== '—') parts.push(`matures ${maturity}`);
  return parts.length ? parts.join(' · ') : '—';
};

/** Overview loans card meta: `LN-0208 · 8.76% variable · matures Apr 2029`. */
export const formatLoanOverviewMeta = (loan) => {
  if (!loan) return '—';
  const id = loan.loanId || loan.loanNumber;
  const rate = loan.interestRate ?? loan.currentInterestRate;
  const ratePart = rate != null && rate !== ''
    ? `${parseFloat(rate).toFixed(2)}% ${String(loan.typeOfInterest || 'fixed').toLowerCase()}`
    : null;
  const maturity = formatMonthYear(loan.maturityDate || loan.loanMaturityDate);
  const maturityPart = maturity && maturity !== '—' ? `matures ${maturity}` : null;
  return [id, ratePart, maturityPart].filter(Boolean).join(' · ') || '—';
};

/** Product name only for overview (e.g. `SBA Microloan`), not borrower/loan display name. */
export const getLoanOverviewTitle = (loan) => {
  if (!loan) return '—';
  return formatLoanHeadingDisplay(loan.loanType) || loan.loanType || 'Loan';
};

export const buildBorrowerMetaLine = (borrower) => {
  if (!borrower) return '';
  const segments = [
    borrower.borrowerId,
    borrower.borrowerType,
    borrower.relationshipManager?.name ? `RM: ${borrower.relationshipManager.name}` : null,
  ].filter(Boolean);
  return segments.join(' · ');
};

/** Mock-style type line, e.g. `Business · C&I`. */
export const formatBorrowerTypeDisplay = (borrower) => {
  const type = borrower?.borrowerType;
  if (!type) return '—';
  if (type === 'Business') return type;
  if (['C&I', 'CRE', 'SBA CA'].includes(type)) return `Business · ${type}`;
  return type;
};

/** Overview empty placeholder (em dash). */
export const formatOverviewDash = (value) => {
  if (value == null || value === '' || value === 'N/A' || value === '-') return '—';
  return value;
};

export const formatTaxIdMasked = (taxId) => {
  if (!taxId) return '—';
  const digits = String(taxId).replace(/\D/g, '');
  if (digits.length < 4) return '—';
  return `•••-••${digits.slice(-4)}`;
};

export const formatCustomerSince = (createdAt) => {
  if (!createdAt) return '—';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

export const getPrimaryContactRecord = (contacts = []) =>
  contacts.find((contact) => contact.isPrimary) || null;

/** `{ name, title }` for overview grid; name is `—` when missing. */
export const getPrimaryContactNameTitle = (borrower, contacts = []) => {
  const primary = getPrimaryContactRecord(contacts);
  if (primary) {
    const name = getContactName(primary);
    const title = primary.title?.trim() || '';
    if (name && name !== 'Unknown') {
      return { name, title };
    }
  }
  const fallback = borrower?.primaryContact?.trim();
  if (!fallback) return { name: '—', title: '' };
  const commaIndex = fallback.indexOf(',');
  if (commaIndex > 0) {
    return {
      name: fallback.slice(0, commaIndex).trim(),
      title: fallback.slice(commaIndex + 1).trim(),
    };
  }
  return { name: fallback, title: '' };
};

/** Street line + city/state/zip for overview address cell. */
export const formatBorrowerAddressLines = (borrower) => {
  if (!borrower) return { street: '—', locality: null, hover: '—' };
  const { streetAddress, city, state, zipCode } = borrower;
  if (!streetAddress && !city && !state && !zipCode) {
    return { street: '—', locality: null, hover: '—' };
  }

  const localityParts = [];
  if (city) localityParts.push(city);
  if (state && zipCode) localityParts.push(`${state} ${zipCode}`);
  else if (state) localityParts.push(state);
  else if (zipCode) localityParts.push(zipCode);

  const street = streetAddress?.trim() || '—';
  const locality = localityParts.length ? localityParts.join(', ') : null;
  const hoverParts = [];
  if (streetAddress) hoverParts.push(streetAddress);
  if (locality) hoverParts.push(locality);
  const hover = hoverParts.join(', ') || '—';

  return { street, locality, hover };
};

export const resolvePrimaryContactEmail = (borrower, contacts = []) => {
  const primary = getPrimaryContactRecord(contacts);
  return (primary?.email?.trim() || borrower?.email?.trim() || '');
};

export const resolvePrimaryContactPhone = (borrower, contacts = []) => {
  const primary = getPrimaryContactRecord(contacts);
  return (primary?.phone?.trim() || borrower?.phoneNumber?.trim() || '');
};

export const phoneToTelHref = (phone) => {
  if (!phone) return null;
  const digits = String(phone).replace(/\D/g, '');
  if (!digits) return null;
  return `tel:+${digits.length === 10 ? `1${digits}` : digits}`;
};

export const formatPhoneDisplay = (phone) => {
  if (!phone) return '—';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) {
    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phone;
};

export const formatQuarterlyFinancialsLabel = (periodLabel) => {
  if (!periodLabel) return 'Quarterly financials';
  const match = /^Q(\d+)/i.exec(String(periodLabel).trim());
  if (match) return `Q${match[1]} financials`;
  return 'Quarterly financials';
};

export const formatLoanHeadingDisplay = (loanType) => {
  if (!loanType) return '';
  if (String(loanType).toLowerCase() === 'term loan') return 'Term loan';
  return loanType;
};

const TAX_RETURN_2025_DUE_STATUS = 'Due Dec 17';

/** Overview compliance card rows aligned to lender mock. */
export function buildOverviewComplianceRows(borrower) {
  if (!borrower) return [];
  const rows = [];

  if (borrower.taxReturn2025Complete !== undefined) {
    rows.push({
      label: '2025 tax return',
      status: borrower.taxReturn2025Complete ? 'Received' : TAX_RETURN_2025_DUE_STATUS,
      tone: borrower.taxReturn2025Complete ? 'received' : 'due',
    });
  }

  if (borrower.quarterlyPackageComplete !== undefined) {
    const period = (borrower.quarterlyPackagesOnFile || []).slice(-1)[0];
    const label = borrower.quarterlyPackageComplete && period
      ? formatQuarterlyFinancialsLabel(period)
      : 'Quarterly financials';
    rows.push({
      label,
      status: borrower.quarterlyPackageComplete ? 'Received' : 'Due soon',
      tone: borrower.quarterlyPackageComplete ? 'received' : 'due',
    });
  }

  if ((borrower.loans || []).length > 0) {
    rows.push({
      label: 'Interim covenant',
      status: 'Met',
      tone: 'received',
    });
  }

  return rows;
}
