import { COMPLIANCE_FILTER_GROUPS } from './borrowers.consts';
import { getManagerOptions } from './borrowers.helpers';

const complianceSelectionCount = (filterValue) => COMPLIANCE_FILTER_GROUPS.filter(
  (group) => ['true', 'false'].includes(filterValue?.[group.key]),
).length;

export const countBorrowerFacetFilters = (filterValue) => {
  const types = Array.isArray(filterValue?.borrowerType)
    ? filterValue.borrowerType.filter(Boolean)
    : [];
  const managers = Array.isArray(filterValue?.relationshipManager)
    ? filterValue.relationshipManager.filter(Boolean)
    : [];
  const portfolio = (filterValue?.riskGrade ? 1 : 0) + (filterValue?.maturityMonth ? 1 : 0);
  return types.length + managers.length + complianceSelectionCount(filterValue) + portfolio;
};

export const buildBorrowerFilterChips = (filterValue, relationshipManagersList = []) => {
  const chips = [];
  const managerOptions = getManagerOptions(relationshipManagersList);
  const managerLabelById = new Map(managerOptions.map((o) => [o.value, o.label]));

  const types = Array.isArray(filterValue?.borrowerType)
    ? filterValue.borrowerType.filter(Boolean)
    : [];
  types.forEach((type) => {
    chips.push({
      id: `type-${type}`,
      label: `Type: ${type}`,
      patch: {
        borrowerType: types.filter((t) => t !== type),
      },
    });
  });

  const managers = Array.isArray(filterValue?.relationshipManager)
    ? filterValue.relationshipManager.filter(Boolean)
    : [];
  managers.forEach((managerId) => {
    const name = managerLabelById.get(managerId) || managerId;
    chips.push({
      id: `manager-${managerId}`,
      label: `Manager: ${name}`,
      patch: {
        relationshipManager: managers.filter((id) => id !== managerId),
      },
    });
  });

  const gradeLabels = { pass: 'Pass', watch: 'Watch', substandard: 'Substandard' };
  if (filterValue?.riskGrade && gradeLabels[filterValue.riskGrade]) {
    chips.push({
      id: 'risk-grade',
      label: `Risk: ${gradeLabels[filterValue.riskGrade]}`,
      patch: { riskGrade: '' },
    });
  }

  if (filterValue?.maturityMonth) {
    const [year, month] = filterValue.maturityMonth.split('-');
    const label = new Date(Number(year), Number(month) - 1, 1)
      .toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    chips.push({
      id: 'maturity-month',
      label: `Matures: ${label}`,
      patch: { maturityMonth: '' },
    });
  }

  COMPLIANCE_FILTER_GROUPS.forEach((group) => {
    const selected = filterValue?.[group.key];
    if (!['true', 'false'].includes(selected)) return;
    const option = group.options.find((entry) => entry.value === selected);
    if (!option) return;
    chips.push({
      id: `compliance-${group.key}`,
      label: `${group.shortLabel}: ${option.label}`,
      patch: { [group.key]: '' },
    });
  });

  return chips;
};

export const clearBorrowerFacetFilters = () => ({
  borrowerType: [],
  relationshipManager: [],
  quarterlyPackageComplete: '',
  impactQuestionnaireComplete: '',
  taxReturn2025Complete: '',
  riskGrade: '',
  maturityMonth: '',
  page: 1,
});

export const draftFromBorrowersFilter = (filterValue) => ({
  borrowerType: Array.isArray(filterValue?.borrowerType)
    ? [...filterValue.borrowerType.filter(Boolean)]
    : [],
  relationshipManager: Array.isArray(filterValue?.relationshipManager)
    ? [...filterValue.relationshipManager.filter(Boolean)]
    : [],
  quarterlyPackageComplete: filterValue?.quarterlyPackageComplete || '',
  impactQuestionnaireComplete: filterValue?.impactQuestionnaireComplete || '',
  taxReturn2025Complete: filterValue?.taxReturn2025Complete || '',
});