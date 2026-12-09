import { formatDate } from '@src/utils/formatDate';
import * as consts from './borrowerFinancialsTab.consts';

/**
 * Returns true if a financial record has both an income statement AND a balance sheet.
 * Only records meeting this requirement are used as comparison periods in trigger analysis.
 */
export const hasIncomeStatementAndBalanceSheet = (financial) => {
  const docs = financial?.documents || [];
  const hasIncomeStatement = docs.some(
    (d) => d.documentType === 'incomeStatement'
      || d.documentType === 'income_statement'
      || d.documentType === 'incomeStatementQuarterly'
      || d.documentType === 'incomeStatementYtd',
  );
  const hasTaxReturn = docs.some(
    (d) => d.documentType === 'taxReturn' || d.documentType === 'tax_return',
  );
  const hasBalanceSheet = docs.some(
    (d) => d.documentType === 'balanceSheet' || d.documentType === 'balance_sheet',
  );
  return (hasIncomeStatement && hasBalanceSheet) || hasTaxReturn;
};

/** Document type values and labels for financial documents (camelCase + snake_case for API compatibility) */
export const FINANCIAL_DOC_TYPES = [
  { value: 'personalFinancialStatement', label: 'Personal Financial Statement' },
  { value: 'personal_financial_statement', label: 'Personal Financial Statement' },
  { value: 'incomeStatement', label: 'Income Statement' },
  { value: 'income_statement', label: 'Income Statement' },
  { value: 'incomeStatementQuarterly', label: 'Income Statement (Quarterly)' },
  { value: 'incomeStatementYtd', label: 'Income Statement (YTD)' },
  { value: 'balanceSheet', label: 'Balance Sheet' },
  { value: 'balance_sheet', label: 'Balance Sheet' },
  { value: 'debtScheduleWorksheet', label: 'Debt Schedule' },
  { value: 'taxReturn', label: 'Tax Return' },
  { value: 'businessTaxReturn', label: 'Tax Return' },
  { value: 'businessTaxReturnExtension', label: 'Business Tax Return Extension (Form 7004)' },
  { value: 'tax_return', label: 'Tax Return' },
];

export const FINANCIALS_TABLE_HEADERS = [
  { key: 'asOfDate', value: 'As Of Date', sortKey: 'asOfDate' },
  { key: 'submittedAt', value: 'Submitted Date', sortKey: 'submittedAt' },
  { key: 'docTypes', value: 'Document Types', sortKey: 'docTypes' },
  { key: 'accountabilityScore', value: 'Accountability Score', sortKey: 'accountabilityScore' },
  { key: 'grossRevenue', value: 'Gross Revenue', sortKey: 'grossRevenue' },
  { key: 'netIncome', value: 'Net Income', sortKey: 'netIncome' },
  { key: 'ebitda', value: 'EBITDA', sortKey: 'ebitda' },
  { key: 'debtService', value: 'DSCR', sortKey: 'debtService' },
  { key: 'currentRatio', value: 'Current Ratio', sortKey: 'currentRatio' },
  { key: 'liquidity', value: 'Liquidity', sortKey: 'liquidity' },
  { key: 'submittedBy', value: 'Submitted By', sortKey: 'submittedBy' },
  { key: 'actions', value: 'Actions' },
];

/** Borrower detail Financials tab (portfolio mock). */
export const BORROWER_FINANCIALS_DISPLAY_HEADERS = [
  { key: 'asOfDate', value: 'As of', sortKey: 'asOfDate' },
  { key: 'submittedAt', value: 'Submitted', sortKey: 'submittedAt' },
  { key: 'docTypes', value: 'Documents', sortKey: 'docTypes' },
  { key: 'accountabilityScore', value: 'Acct. score', sortKey: 'accountabilityScore' },
  { key: 'grossRevenue', value: 'Gross revenue', sortKey: 'grossRevenue' },
  { key: 'netIncome', value: 'Net income', sortKey: 'netIncome' },
  { key: 'ebitda', value: 'EBITDA', sortKey: 'ebitda' },
  { key: 'debtService', value: 'DSCR', sortKey: 'debtService' },
];

const FINANCIAL_DOC_SHORT_LABELS = {
  incomeStatement: 'Income statement',
  income_statement: 'Income statement',
  incomeStatementQuarterly: 'Income statement',
  incomeStatementYtd: 'Income statement (YTD)',
  balanceSheet: 'Balance sheet',
  balance_sheet: 'Balance sheet',
  taxReturn: 'Tax return',
  businessTaxReturn: 'Tax return',
  tax_return: 'Tax return',
  debtScheduleWorksheet: 'Debt schedule',
  personalFinancialStatement: 'Personal financial statement',
  personal_financial_statement: 'Personal financial statement',
};

export const getFinancialDocumentShortLabel = (documentType) => (
  FINANCIAL_DOC_SHORT_LABELS[documentType]
  ?? getFinancialDocumentLabel(documentType)
);

export const formatFinancialDate = formatDate;

export const getFinancialDocumentLabel = (documentType) => (
  FINANCIAL_DOC_TYPES.find((type) => type.value === documentType)?.label ?? documentType ?? 'Document'
);

export const financialHasUploadedDocuments = (financial) => (
  getUploadedFinancialDocuments(financial).length > 0
);

export const getUploadedFinancialDocuments = (financial) => {
  if (financial?.documents?.length) {
    return financial.documents;
  }
  return (financial?.documentIds ?? []).map((id) => ({ id, documentType: null, fileName: null }));
};

export const getUploadedFinancialDocumentIds = (financial) => (
  getUploadedFinancialDocuments(financial).map((doc) => doc.id).filter(Boolean)
);

/**
 * Build upload link URL from permanent link token (for copy button).
 */
export const getUploadLinkUrl = () => {
  const token = consts.$permanentUploadLink.value?.token;
  if (!token) return null;
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  return `${baseUrl}/upload-financials/${token}`;
};
