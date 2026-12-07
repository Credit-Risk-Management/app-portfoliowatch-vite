import { WATCH_SCORE_OPTIONS } from '@src/consts/consts';
import { getRelationshipManagerName } from './reports.helpers';

const interestLabel = (value) => {
  if (!value) return null;
  const v = String(value).toLowerCase();
  if (v === 'fixed') return 'Fixed rate';
  if (v === 'variable') return 'Variable rate';
  return String(value);
};

const complianceLabel = (key, value) => {
  if (!value) return null;
  const map = {
    quarterlyPackageComplete: 'Quarterly package',
    impactQuestionnaireComplete: 'Impact questionnaire',
    taxReturn2025Complete: 'Tax return 2025',
  };
  const name = map[key] || key;
  return value === 'true' ? `${name}: complete` : `${name}: incomplete`;
};

/** Muted single-line filter summary for saved report rows */
export const formatReportFiltersLine = (parameters = {}, managers = []) => {
  if (!parameters || typeof parameters !== 'object') return '—';
  const parts = [];

  if (parameters.searchTerm?.trim()) {
    parts.push(`Search: “${parameters.searchTerm.trim()}”`);
  }
  if (parameters.watchScore !== '' && parameters.watchScore != null) {
    const score = Number(parameters.watchScore);
    const opt = WATCH_SCORE_OPTIONS[score];
    if (opt) {
      const short = opt.label.replace(/^\d+\s*-\s*/, '').trim();
      parts.push(`WATCH score ${score}${short ? ` (${short})` : ''}`);
    } else {
      parts.push(`WATCH score ${parameters.watchScore}`);
    }
  }
  const typeLabel = interestLabel(parameters.interestType);
  if (typeLabel) parts.push(`Type: ${typeLabel}`);
  if (parameters.relationshipManager) {
    parts.push(`RM: ${getRelationshipManagerName(parameters.relationshipManager, managers)}`);
  }
  ['quarterlyPackageComplete', 'impactQuestionnaireComplete', 'taxReturn2025Complete'].forEach((key) => {
    const label = complianceLabel(key, parameters[key]);
    if (label) parts.push(label);
  });

  return parts.length ? parts.join(' · ') : 'All loans';
};

/** Lavender chips for the report detail header */
export const buildReportFilterChips = (parameters = {}, managers = []) => {
  if (!parameters || typeof parameters !== 'object') return [];
  const chips = [];

  if (parameters.searchTerm?.trim()) {
    chips.push(`Search: ${parameters.searchTerm.trim()}`);
  }
  if (parameters.watchScore !== '' && parameters.watchScore != null) {
    const score = Number(parameters.watchScore);
    const opt = WATCH_SCORE_OPTIONS[score];
    chips.push(opt ? `WATCH score ${score}+` : `WATCH score ${parameters.watchScore}`);
  }
  const typeLabel = interestLabel(parameters.interestType);
  if (typeLabel) chips.push(typeLabel);
  if (parameters.relationshipManager) {
    chips.push(getRelationshipManagerName(parameters.relationshipManager, managers));
  }
  ['quarterlyPackageComplete', 'impactQuestionnaireComplete', 'taxReturn2025Complete'].forEach((key) => {
    const label = complianceLabel(key, parameters[key]);
    if (label) chips.push(label);
  });

  return chips;
};

export const formatReportSavedDate = (createdAt) => {
  if (!createdAt) return '—';
  const d = new Date(createdAt);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

export const formatReportSavedMeta = (loanCount, createdAt) => {
  const n = Number(loanCount) || 0;
  const loansLabel = `${n} loan${n === 1 ? '' : 's'}`;
  return `${loansLabel} · Saved ${formatReportSavedDate(createdAt)}`;
};