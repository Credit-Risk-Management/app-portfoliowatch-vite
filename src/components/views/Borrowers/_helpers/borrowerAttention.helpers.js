export const isUrgentBorrower = (borrower) => {
  const risk = String(borrower?.clientRiskRating || '').toLowerCase();
  if (risk.includes('high') || risk === '5' || risk === '4') {
    return true;
  }
  return Number(borrower?.clientRiskRating) >= 4;
};

export const needsComplianceFollowUp = (borrower) => (
  borrower?.quarterlyPackageComplete === false
  || borrower?.taxReturn2025Complete === false
  || borrower?.impactQuestionnaireComplete === false
);

export const buildAttentionItems = (borrowers = []) => {
  const items = [];

  borrowers.forEach((borrower) => {
    if (isUrgentBorrower(borrower)) {
      items.push({ borrower, tone: 'urgent', label: 'Elevated risk', priority: 0 });
      return;
    }
    if (needsComplianceFollowUp(borrower)) {
      items.push({ borrower, tone: 'followup', label: 'Compliance follow-up', priority: 1 });
    }
  });

  return items.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return (b.borrower.totalBalance || 0) - (a.borrower.totalBalance || 0);
  });
};

export const countBorrowersNeedingAttention = (borrowers = []) => buildAttentionItems(borrowers).length;