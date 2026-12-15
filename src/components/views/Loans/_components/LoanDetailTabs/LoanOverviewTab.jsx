import { useNavigate, useLocation } from 'react-router-dom';
import {
  navigateToBorrowerDetail,
  BORROWER_DETAIL_NAV_FROM_MANAGER,
} from '@src/components/views/BorrowerDetails/_helpers/borrowerDetailNav.helpers';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { Button, Col, Collapse, Row } from 'react-bootstrap';
import DetailSectionCard, { DetailSectionCardHeaderAction } from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { $loan, $watchScoreBreakdown, WATCH_SCORE_OPTIONS } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { getWatchScoreColor } from '@src/components/views/Dashboard/_helpers/dashboard.consts';
import { formatLoanDetailDash, resolveNextFinancialsDueDate } from '../../_helpers/loanDetail.helpers';
import {
  buildWatchChartData,
  formatWatchWeightPercent,
  sortWatchMetrics,
} from '../../_helpers/loanWatchBreakdown.helpers';
import { formatDate, formatInterestRatePercent } from '../../_helpers/loans.helpers';
import { $loanDetailShowSecondaryContacts } from '../../_helpers/loans.consts';
import { openEditLoanFromDetail } from '../../_helpers/loans.events';
import LoanDetailField from '../LoanDetailField';
import '../LoanDetailOverview.scss';

const LoanOverviewTab = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const loan = $loan.value?.loan;
  const breakdown = $watchScoreBreakdown.value?.breakdown;
  const watchScoreOption = WATCH_SCORE_OPTIONS[loan?.watchScore] || WATCH_SCORE_OPTIONS.null;
  const borrower = loan?.borrower;
  const hasWatchData = breakdown && (breakdown.categories || breakdown.components);

  const openBorrowerDetail = () => {
    if (!borrower?.id || !loan) return;
    const manager = location.state?.from === BORROWER_DETAIL_NAV_FROM_MANAGER
      && location.state?.managerId
      ? { id: location.state.managerId, name: location.state.managerName }
      : undefined;
    navigateToBorrowerDetail(navigate, borrower.id, { manager, loan });
  };

  const watchHeader = watchScoreOption?.label
    ? `${loan?.watchScore ?? '—'} · ${watchScoreOption.label}`
    : '—';

  const chartData = hasWatchData ? sortWatchMetrics(buildWatchChartData(breakdown)) : [];
  const finalScore = breakdown?.finalScore || breakdown?.watchScore;
  const radarColor = getWatchScoreColor(finalScore);

  const borrowerAddress = formatLoanDetailDash(
    borrower?.streetAddress || borrower?.city || borrower?.state || borrower?.zipCode
      ? `${borrower.streetAddress || ''}, ${borrower.city || ''}, ${borrower.state || ''} ${borrower.zipCode || ''}`
        .replace(/^,\s*|,\s*$/g, '')
        .trim()
      : null,
  );

  return (
    <div className="loan-overview-layout">
      <DetailSectionCard
        title="Loan details"
        className="mb-12"
        action={(
          <DetailSectionCardHeaderAction
            className="d-none d-md-inline-flex"
            onClick={openEditLoanFromDetail}
          >
            Edit
          </DetailSectionCardHeaderAction>
        )}
      >
        <div className="loan-detail-fields-grid">
          <LoanDetailField label="Principal balance">{formatCurrency(loan?.principalAmount)}</LoanDetailField>
          <LoanDetailField label="Interest rate">{formatInterestRatePercent(loan?.currentInterestRate)}</LoanDetailField>
          <LoanDetailField label="Interest type">{formatLoanDetailDash(loan?.typeOfInterest)}</LoanDetailField>
          <LoanDetailField label="Index">{formatLoanDetailDash(loan?.indexName)}</LoanDetailField>
          <LoanDetailField label="Index rate">{formatInterestRatePercent(loan?.indexRate)}</LoanDetailField>
          <LoanDetailField label="Spread">{formatInterestRatePercent(loan?.spread)}</LoanDetailField>
          <LoanDetailField label="Next rate adjustment">{formatDate(loan?.nextRateAdjustmentDate)}</LoanDetailField>
          <LoanDetailField label="Origination date">{formatDate(loan?.loanOriginationDate)}</LoanDetailField>
          <LoanDetailField label="Maturity date">{formatDate(loan?.loanMaturityDate)}</LoanDetailField>
          <LoanDetailField label="Last annual review">{formatDate(loan?.lastAnnualReview)}</LoanDetailField>
          <LoanDetailField label="Internal risk rating">{formatLoanDetailDash(loan?.currentRiskRating)}</LoanDetailField>
          <LoanDetailField label="Last submitted financials">{formatDate(loan?.lastFinancialStatement)}</LoanDetailField>
          <LoanDetailField label="Next financials due">{formatDate(resolveNextFinancialsDueDate())}</LoanDetailField>
          <LoanDetailField label="Financial submission frequency">Quarterly</LoanDetailField>
        </div>
      </DetailSectionCard>

      <Row className="g-3 loan-overview-split align-items-stretch">
        <Col xs={12} lg={6} className="d-flex">
          <DetailSectionCard
            title="WATCH score breakdown"
            action={<span className="loan-overview-watch-headline">{watchHeader}</span>}
            className="h-100 flex-fill"
          >
            {!hasWatchData ? (
              <p className="text-muted mb-0">
                {$watchScoreBreakdown.value?.isLoading
                  ? 'Loading WATCH score data…'
                  : 'WATCH score data not available'}
              </p>
            ) : (
              <div className="loan-watch-breakdown loan-watch-breakdown--simple">
                <div className="loan-watch-breakdown__chart">
                  <ResponsiveContainer width="100%" height={200}>
                    <RadarChart cx="50%" cy="50%" outerRadius="78%" data={chartData}>
                      <PolarGrid stroke="rgba(0, 0, 0, 0.08)" radialLines={false} />
                      <PolarAngleAxis
                        dataKey="shortMetric"
                        tick={{ fill: '#3d4f5c', fontSize: 11, fontWeight: 600 }}
                      />
                      <PolarRadiusAxis angle={90} domain={[0, 8]} tick={false} axisLine={false} />
                      <Radar
                        dataKey="performance"
                        stroke={radarColor}
                        fill={radarColor}
                        fillOpacity={0.28}
                        strokeWidth={2}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
                <ul className="loan-watch-breakdown__factors" aria-label="WATCH factors">
                  {chartData.map((category) => (
                    <li
                      key={category.originalCategoryName || category.categoryName}
                      className="loan-watch-factor loan-watch-factor--simple"
                    >
                      <span className={`loan-watch-factor__tile loan-watch-factor__tile--${category.shortMetric}`}>
                        {category.shortMetric}
                      </span>
                      <span className="loan-watch-factor__name">{category.categoryName}</span>
                      <span className="loan-watch-factor__score">
                        {category.score != null ? Number(category.score).toFixed(2) : '—'}
                      </span>
                      <span className="loan-watch-factor__weight">
                        {formatWatchWeightPercent(category.weight)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </DetailSectionCard>
        </Col>
        <Col xs={12} lg={6} className="d-flex">
          <DetailSectionCard
            title="Borrower"
            className="h-100 flex-fill"
            action={borrower?.id ? (
              <DetailSectionCardHeaderAction onClick={openBorrowerDetail}>
                <span className="d-md-none">View</span>
                <span className="d-none d-md-inline">View borrower</span>
              </DetailSectionCardHeaderAction>
            ) : null}
          >
            {borrower ? (
              <>
                <div className="loan-overview-borrower-mobile d-md-none">
                  <LoanDetailField label="Borrower">{formatLoanDetailDash(borrower.name)}</LoanDetailField>
                  <LoanDetailField label="Type">{formatLoanDetailDash(borrower.borrowerType)}</LoanDetailField>
                  <LoanDetailField label="Primary contact">
                    {formatLoanDetailDash(borrower.primaryContact)}
                  </LoanDetailField>
                  <LoanDetailField label="Phone">{formatLoanDetailDash(borrower.phoneNumber)}</LoanDetailField>
                  <LoanDetailField label="Email" className="loan-detail-field--span-mobile">
                    {borrower.email ? (
                      <a href={`mailto:${borrower.email}`} className="loan-detail-link">
                        {borrower.email}
                      </a>
                    ) : '—'}
                  </LoanDetailField>
                  <LoanDetailField label="Address" className="loan-detail-field--span-mobile">
                    {borrowerAddress}
                  </LoanDetailField>
                </div>
                <div className="loan-overview-borrower-columns d-none d-md-grid">
                  <div className="loan-overview-borrower-stack">
                    <LoanDetailField label="Borrower">{formatLoanDetailDash(borrower.name)}</LoanDetailField>
                    <LoanDetailField label="Primary contact">
                      {formatLoanDetailDash(borrower.primaryContact)}
                    </LoanDetailField>
                    <LoanDetailField label="Email">
                      {borrower.email ? (
                        <a href={`mailto:${borrower.email}`} className="loan-detail-link">
                          {borrower.email}
                        </a>
                      ) : '—'}
                    </LoanDetailField>
                    <LoanDetailField label="Address">{borrowerAddress}</LoanDetailField>
                  </div>
                  <div className="loan-overview-borrower-stack">
                    <LoanDetailField label="Type">{formatLoanDetailDash(borrower.borrowerType)}</LoanDetailField>
                    <LoanDetailField label="Phone">{formatLoanDetailDash(borrower.phoneNumber)}</LoanDetailField>
                    <LoanDetailField label="Relationship manager">
                      {loan?.relationshipManager?.name
                        ? formatLoanDetailDash(loan.relationshipManager.name)
                        : 'Unassigned'}
                    </LoanDetailField>
                  </div>
                </div>
                {borrower.secondaryContacts?.length > 0 ? (
                  <div className="mt-12">
                    <Button
                      variant="link"
                      className="detail-section-card-header__action px-0"
                      onClick={() => {
                        $loanDetailShowSecondaryContacts.value = !$loanDetailShowSecondaryContacts.value;
                      }}
                      aria-expanded={$loanDetailShowSecondaryContacts.value}
                    >
                      {$loanDetailShowSecondaryContacts.value ? 'Hide' : 'Show'}
                      {' '}
                      secondary contacts (
                      {borrower.secondaryContacts.length}
                      )
                    </Button>
                    <Collapse in={$loanDetailShowSecondaryContacts.value}>
                      <div className="mt-12">
                        {borrower.secondaryContacts.map((contact, index) => (
                          <div key={index} className={index > 0 ? 'mt-12 pt-12 border-top' : ''}>
                            <LoanDetailField label="Name">{formatLoanDetailDash(contact.name)}</LoanDetailField>
                            <LoanDetailField label="Role">{formatLoanDetailDash(contact.role)}</LoanDetailField>
                            <LoanDetailField label="Email">{formatLoanDetailDash(contact.email)}</LoanDetailField>
                            <LoanDetailField label="Phone">{formatLoanDetailDash(contact.phone)}</LoanDetailField>
                          </div>
                        ))}
                      </div>
                    </Collapse>
                  </div>
                ) : null}
              </>
            ) : (
              <p className="text-muted mb-0">Borrower information not available</p>
            )}
          </DetailSectionCard>
        </Col>
      </Row>
    </div>
  );
};

export default LoanOverviewTab;