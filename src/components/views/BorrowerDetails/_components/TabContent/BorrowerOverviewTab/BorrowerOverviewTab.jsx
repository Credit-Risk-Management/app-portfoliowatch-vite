import { Row, Col } from 'react-bootstrap';
import BorrowerDetailCard, { BorrowerDetailCardHeaderAction } from '../../BorrowerDetailCard/BorrowerDetailCard';
import { $borrower } from '@src/consts/consts';
import { $contacts } from '@src/signals';
import { formatCurrency } from '@src/utils/formatCurrency';
import { $borrowerDetailView } from '../../../_helpers/borrowerDetail.consts';
import BorrowerOverviewCopyable from './BorrowerOverviewCopyable';
import {
  formatEmail,
  formatPhoneDisplay,
  formatBorrowerTypeDisplay,
  formatOverviewDash,
  formatTaxIdMasked,
  formatCustomerSince,
  getPrimaryContactNameTitle,
  resolvePrimaryContactEmail,
  resolvePrimaryContactPhone,
  phoneToTelHref,
  formatBorrowerAddressLines,
  getPrimaryLoanForSummary,
  formatLoanOverviewMeta,
  getLoanOverviewTitle,
  buildOverviewComplianceRows,
} from '../../../_helpers/borrowerDetail.helpers';

const OverviewDetailField = ({ label, children, className = '' }) => (
  <div className={`borrower-overview-details-field ${className}`.trim()}>
    <div className="borrower-overview-details-field__label">{label}</div>
    <div className="borrower-overview-details-field__value">{children}</div>
  </div>
);

const ComplianceRow = ({ label, status, statusTone = 'received' }) => (
  <div className="borrower-compliance-row">
    <span className="borrower-compliance-row__label">{label}</span>
    <span
      className={`borrower-compliance-badge${
        statusTone === 'due' ? ' borrower-compliance-badge--due' : ' borrower-compliance-badge--received'
      }`}
    >
      {status}
    </span>
  </div>
);

const BorrowerOverviewTab = () => {
  const borrower = $borrower.value?.borrower;
  if (!borrower) return null;

  const contacts = $contacts.value?.list ?? [];
  const primaryLoan = getPrimaryLoanForSummary(borrower);
  const loanTitle = getLoanOverviewTitle(primaryLoan);
  const loanMeta = formatLoanOverviewMeta(primaryLoan);
  const { name: contactName, title: contactTitle } = getPrimaryContactNameTitle(borrower, contacts);
  const contactEmail = resolvePrimaryContactEmail(borrower, contacts);
  const contactPhone = resolvePrimaryContactPhone(borrower, contacts);
  const contactPhoneDisplay = contactPhone ? formatPhoneDisplay(contactPhone) : '—';
  const contactTelHref = phoneToTelHref(contactPhone);
  const industryDisplay = formatOverviewDash(borrower.industryType);
  const entityTypeDisplay = formatBorrowerTypeDisplay(borrower);
  const taxIdRaw = borrower.taxId?.trim() || '';
  const taxIdDisplay = formatTaxIdMasked(taxIdRaw);
  const customerSinceDisplay = formatCustomerSince(borrower.createdAt);
  const addressLines = formatBorrowerAddressLines(borrower);

  const goToTab = (key) => {
    $borrowerDetailView.update({ activeKey: key });
  };

  const complianceRows = buildOverviewComplianceRows(borrower);

  return (
    <div className="borrower-overview-layout">
      <BorrowerDetailCard
        className="w-100 mb-3"
        title="Borrower details"
        action={(
          <BorrowerDetailCardHeaderAction
            onClick={() => $borrowerDetailView.update({ showEditBorrowerModal: true })}
          >
            Edit
          </BorrowerDetailCardHeaderAction>
        )}
      >
        <div className="borrower-overview-details-grid">
          <OverviewDetailField label="Entity type">{entityTypeDisplay}</OverviewDetailField>
          <OverviewDetailField label="Industry">{industryDisplay}</OverviewDetailField>
          <OverviewDetailField label="Tax ID">
            {taxIdRaw ? (
              <BorrowerOverviewCopyable copyValue={taxIdRaw}>
                {taxIdDisplay}
              </BorrowerOverviewCopyable>
            ) : (
              '—'
            )}
          </OverviewDetailField>
          <OverviewDetailField label="Customer since">{customerSinceDisplay}</OverviewDetailField>

          <OverviewDetailField label="Primary contact" className="borrower-overview-details-field--span-mobile">
            {contactName === '—' ? (
              '—'
            ) : (
              <span
                className="borrower-overview-details-field__contact-line"
                title={contactTitle ? `${contactName} · ${contactTitle}` : contactName}
              >
                {contactName}
                {contactTitle ? (
                  <>
                    <span className="borrower-overview-details-field__contact-sep"> · </span>
                    <span className="borrower-overview-details-field__contact-title">{contactTitle}</span>
                  </>
                ) : null}
              </span>
            )}
          </OverviewDetailField>
          <OverviewDetailField label="Email" className="borrower-overview-details-field--span-mobile">
            {contactEmail ? (
              <BorrowerOverviewCopyable
                copyValue={contactEmail}
                className="borrower-overview-copyable--block"
              >
                <a
                  href={`mailto:${contactEmail}`}
                  className="borrower-overview-link borrower-overview-link--ellipsis"
                  title={contactEmail}
                >
                  {formatEmail(contactEmail)}
                </a>
              </BorrowerOverviewCopyable>
            ) : (
              '—'
            )}
          </OverviewDetailField>
          <OverviewDetailField label="Phone" className="borrower-overview-details-field--desktop-only">
            {contactPhone ? (
              <BorrowerOverviewCopyable
                copyValue={contactPhone}
                className="borrower-overview-copyable--block"
              >
                {contactTelHref ? (
                  <a
                    href={contactTelHref}
                    className="borrower-overview-link"
                    title={contactPhoneDisplay}
                  >
                    {contactPhoneDisplay}
                  </a>
                ) : (
                  <span title={contactPhoneDisplay}>{contactPhoneDisplay}</span>
                )}
              </BorrowerOverviewCopyable>
            ) : (
              '—'
            )}
          </OverviewDetailField>
          <OverviewDetailField label="Address" className="borrower-overview-details-field--desktop-only">
            <span
              className="borrower-overview-details-field__address"
              title={addressLines.hover !== '—' ? addressLines.hover : undefined}
            >
              <span className="d-block">{addressLines.street}</span>
              {addressLines.locality ? (
                <span className="d-block">{addressLines.locality}</span>
              ) : null}
            </span>
          </OverviewDetailField>
        </div>
      </BorrowerDetailCard>

      <Row className="g-3 borrower-overview-secondary align-items-stretch d-none d-md-flex">
        <Col xs={12} md={6} className="d-flex">
          <BorrowerDetailCard
            title="Compliance"
            className="flex-fill w-100"
            action={(
              <BorrowerDetailCardHeaderAction onClick={() => goToTab('financials')}>
                View all
              </BorrowerDetailCardHeaderAction>
            )}
          >
            {complianceRows.length > 0 ? (
              <div className="borrower-compliance-list">
                {complianceRows.map((row) => (
                  <ComplianceRow
                    key={row.label}
                    label={row.label}
                    status={row.status}
                    statusTone={row.tone}
                  />
                ))}
              </div>
            ) : (
              <div className="borrower-overview-muted-copy">Compliance status will appear when synced from portfolio data.</div>
            )}
          </BorrowerDetailCard>
        </Col>

        <Col xs={12} md={6} className="d-flex">
          <BorrowerDetailCard
            title="Loans"
            className="flex-fill w-100"
            action={(
              <BorrowerDetailCardHeaderAction onClick={() => goToTab('loans')}>
                View all
              </BorrowerDetailCardHeaderAction>
            )}
          >
            {primaryLoan ? (
              <>
                <div className="borrower-overview-loan-summary">
                  <span className="borrower-overview-loan-summary__title text-break">
                    {loanTitle}
                  </span>
                  <span className="borrower-overview-loan-summary__amount">
                    {formatCurrency(primaryLoan.principalAmount ?? primaryLoan.loanAmount)}
                  </span>
                </div>
                <div className="borrower-overview-loan-summary__meta">
                  {loanMeta}
                </div>
              </>
            ) : (
              <div className="borrower-overview-muted-copy">No active loans for this borrower.</div>
            )}
          </BorrowerDetailCard>
        </Col>
      </Row>
    </div>
  );
};

export default BorrowerOverviewTab;