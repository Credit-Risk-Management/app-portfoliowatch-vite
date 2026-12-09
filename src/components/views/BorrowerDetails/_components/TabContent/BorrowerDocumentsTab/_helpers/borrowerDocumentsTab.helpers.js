import { formatFinancialDocumentType } from '@src/utils/documents.utils';
import { getFinancialDocumentShortLabel } from '../../BorrowerFinancialsTab/_helpers/borrowerFinancialsTab.helpers';

const TITLE_OVERRIDES = {
  debtScheduleWorksheet: 'Debt schedule worksheet',
  incomeStatementQuarterly: 'Income statement (quarterly)',
  balanceSheet: 'Balance sheet',
  balance_sheet: 'Balance sheet',
};

export const getBorrowerDocumentTypeTitle = (documentType) => {
  if (!documentType) return 'Document';
  if (TITLE_OVERRIDES[documentType]) return TITLE_OVERRIDES[documentType];
  const short = getFinancialDocumentShortLabel(documentType);
  if (short && short !== documentType) return short;
  return formatFinancialDocumentType(documentType) || 'Document';
};

/** Split resolver `documentName` (Type — file.pdf) into mock title + filename. */
export const getBorrowerDocumentDisplay = (doc) => {
  const fileName = doc?.fileName || '';
  const rawName = doc?.documentName || fileName || 'Document';
  const separator = ' — ';

  if (rawName.includes(separator)) {
    const [left, right] = rawName.split(separator);
    return {
      title: left?.trim() || getBorrowerDocumentTypeTitle(doc?.documentType),
      filename: (right || fileName || rawName).trim(),
    };
  }

  return {
    title: doc?.documentType
      ? getBorrowerDocumentTypeTitle(doc.documentType)
      : rawName,
    filename: fileName || rawName,
  };
};

/** Mock-style file size (e.g. 67 KB). */
export const formatDocumentFileSizeDisplay = (bytes) => {
  const n = Number(bytes);
  if (!n || n <= 0) return '—';
  const kb = n / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1).replace(/\.0$/, '')} MB`;
};

export const openBorrowerDocumentView = (doc, downloadFn) => {
  if (doc?.storageUrl) {
    window.open(doc.storageUrl, '_blank', 'noopener,noreferrer');
    return;
  }
  downloadFn(doc);
};