import { useNavigate } from 'react-router-dom';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';
import { Button, Collapse, OverlayTrigger, Tooltip, Badge } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faArrowRight,
  faExclamationTriangle,
  faFlag,
} from '@fortawesome/free-solid-svg-icons';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { $loan, $watchScoreBreakdown } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { getWatchScoreColor } from '@src/components/views/Dashboard/_helpers/dashboard.consts';
import { $loanDetailShowSecondaryContacts } from '../_helpers/loans.consts';
import { formatDate, formatInterestRatePercent } from '../_helpers/loans.helpers';
import LoanDetailField from './LoanDetailField';
import './LoanWatchScoreCard.scss';

const formatCategoryName = (name) => {
  if (name === 'AccountabilityScore') return 'Accountability';
  if (name === 'Weighted Exposure') return 'Weighted Exposure';
  return name
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

const formatWeightPercent = (weight) => {
  if (weight == null || Number.isNaN(Number(weight))) return '—';
  const n = Number(weight);
  const pct = n <= 1 ? n * 100 : n;
  return `${pct.toFixed(0)}%`;
};

const buildChartData = (breakdown) => {
  const isNewFormat = breakdown.categories !== undefined;
  const getScoreValue = (score) => (score ? score : 0);

  if (isNewFormat) {
    return Object.entries(breakdown.categories || {}).map(([categoryName, categoryData]) => ({
      shortMetric: categoryData.letter,
      categoryName: formatCategoryName(categoryName),
      originalCategoryName: categoryName,
      performance: getScoreValue(categoryData.score),
      score: categoryData.score,
      weight: categoryData.weight,
      fullMark: 8,
    }));
  }

  const components = breakdown.components || {};
  return Object.entries(components).map(([, comp]) => ({
    shortMetric: comp?.label?.slice(0, 3) || '?',
    categoryName: comp?.description || comp?.label || 'Metric',
    originalCategoryName: comp?.label,
    performance: getScoreValue(comp?.score),
    score: comp?.score,
    weight: null,
    fullMark: 8,
  }));
};

const LoanWatchScoreCard = ({
  watchScoreOption,
  isDefaultWatchScore,
  watchCovenantBreachLabels,
}) => {
  const navigate = useNavigate();
  const breakdown = $watchScoreBreakdown.value?.breakdown;
  const loan = $loan.value?.loan;
  const isMissingFinancials = loan?.hasFinancialCoverage === false;
  const currentLoanId = loan?.id ?? 'detail';

  const hasData = breakdown && (breakdown.categories || breakdown.components);

  const headerAction = (
    <div className="loan-watch-score-card__header-badges">
      {isDefaultWatchScore && (
        <OverlayTrigger
          placement="top"
          trigger={['hover', 'focus']}
          overlay={<Tooltip id="default-watch-score-tooltip">Default Watch Score</Tooltip>}
        >
          <Badge bg="warning" className="d-inline-flex align-items-center gap-1">
            <FontAwesomeIcon icon={faFlag} aria-hidden />
            Default
          </Badge>
        </OverlayTrigger>
      )}
      {watchCovenantBreachLabels?.length > 0 && (
        <OverlayTrigger
          placement="bottom"
          trigger={['hover', 'focus']}
          overlay={(
            <Tooltip id="watch-covenant-breach-tooltip">
              Covenant breach ({watchCovenantBreachLabels.join(', ')}).
            </Tooltip>
          )}
        >
          <Badge bg="danger" className="d-inline-flex align-items-center gap-1">
            <FontAwesomeIcon icon={faExclamationTriangle} aria-hidden />
            Covenant
          </Badge>
        </OverlayTrigger>
      )}
      <p className="loan-watch-score-card__score-headline mb-0">
        WATCH {watchScoreOption?.label ?? '—'}
      </p>
    </div>
  );

  if (!hasData) {
    return (
      <DetailSectionCard title="WATCH score overview" action={headerAction}>
        <p className="text-muted mb-0 py-24 text-center">
          {$watchScoreBreakdown.value?.isLoading
            ? 'Loading WATCH score data…'
            : 'WATCH score data not available'}
        </p>
      </DetailSectionCard>
    );
  }

  const chartData = buildChartData(breakdown);
  const finalScore = breakdown.finalScore || breakdown.watchScore;
  const radarColor = getWatchScoreColor(finalScore);
  const sortedMetrics = chartData.slice().sort((a, b) => {
    const order = ['W', 'A', 'T', 'C', 'H'];
    const iA = order.indexOf(a.shortMetric);
    const iB = order.indexOf(b.shortMetric);
    return (iA === -1 ? 99 : iA) - (iB === -1 ? 99 : iB);
  });

  const borrower = loan?.borrower;

  return (
    <DetailSectionCard
      title="WATCH score overview"
      action={headerAction}
      contentClassName="px-16 px-md-20 pb-20 pt-4"
    >
      <h3 className="loan-watch-score-card__section-title">Loan details</h3>
      <div className="loan-watch-score-card__loan-grid">
        <LoanDetailField label="Principal balance">
          {formatCurrency(loan?.principalAmount)}
        </LoanDetailField>
        <LoanDetailField label="Last submitted financials">
          {formatDate(loan?.lastFinancialStatement)}
        </LoanDetailField>
        <LoanDetailField label="Financial submission frequency">Quarterly</LoanDetailField>
        <LoanDetailField label="Next financials due">12/20/2025</LoanDetailField>
        <LoanDetailField label="Interest rate">
          {formatInterestRatePercent(loan?.currentInterestRate)}
        </LoanDetailField>
        <LoanDetailField label="Interest type">{loan?.typeOfInterest || '—'}</LoanDetailField>
        <LoanDetailField label="Index">{loan?.indexName || '—'}</LoanDetailField>
        <LoanDetailField label="Index rate">
          {formatInterestRatePercent(loan?.indexRate)}
        </LoanDetailField>
        <LoanDetailField label="Spread">
          {formatInterestRatePercent(loan?.spread)}
        </LoanDetailField>
        <LoanDetailField label="Next rate adjustment">
          {formatDate(loan?.nextRateAdjustmentDate)}
        </LoanDetailField>
        <LoanDetailField label="Maturity date">
          {formatDate(loan?.loanMaturityDate)}
        </LoanDetailField>
        <LoanDetailField label="Origination date">
          {formatDate(loan?.loanOriginationDate)}
        </LoanDetailField>
        <LoanDetailField label="Last annual review">
          {formatDate(loan?.lastAnnualReview)}
        </LoanDetailField>
        <LoanDetailField label="Internal risk rating">
          {loan?.currentRiskRating ?? '—'}
        </LoanDetailField>
      </div>

      <hr className="loan-watch-score-card__divider" />

      <div className="loan-watch-score-card__watch-row">
        <div className="loan-watch-score-card__chart">
          <ResponsiveContainer width="100%" height={260}>
            <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
              <PolarGrid stroke="rgba(0, 0, 0, 0.12)" />
              <PolarAngleAxis
                dataKey="shortMetric"
                tick={{ fill: '#3d4f5c', fontSize: 11, fontWeight: 600 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 8]}
                tick={{ fill: '#7a8f9e', fontSize: 9 }}
                stroke="rgba(0,0,0,0.15)"
              />
              <Radar
                dataKey="performance"
                stroke={radarColor}
                fill={radarColor}
                fillOpacity={0.35}
                strokeWidth={2}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
        <ul className="loan-watch-score-card__metrics" aria-label="WATCH categories">
          {sortedMetrics.map((category) => (
            <li
              key={category.originalCategoryName || category.categoryName}
              className="loan-watch-score-card__metric-row"
            >
              <div className="loan-watch-score-card__metric-main d-flex align-items-start">
                {isMissingFinancials && category.shortMetric === 'T' ? (
                  <OverlayTrigger
                    placement="top"
                    overlay={(
                      <Tooltip id={`watch-triggers-missing-${currentLoanId}`}>
                        Triggers are missing financials
                      </Tooltip>
                    )}
                  >
                    <span className="loan-watch-score-card__metric-letter">
                      {category.shortMetric}
                      <FontAwesomeIcon
                        icon={faExclamationTriangle}
                        className="ms-4 text-warning"
                        style={{ fontSize: 10 }}
                        aria-hidden
                      />
                    </span>
                  </OverlayTrigger>
                ) : (
                  <span className="loan-watch-score-card__metric-letter">{category.shortMetric}</span>
                )}
                <span className="loan-watch-score-card__metric-name">{category.categoryName}</span>
              </div>
              <div className="loan-watch-score-card__metric-stats">
                <div className="loan-watch-score-card__metric-score">
                  {category.score != null ? Number(category.score).toFixed(2) : 'N/A'}
                </div>
                <div>Weight {formatWeightPercent(category.weight)}</div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <hr className="loan-watch-score-card__divider" />

      <h3 className="loan-watch-score-card__section-title">Borrower details</h3>
      {borrower ? (
        <div className="loan-watch-score-card__loan-grid">
          <LoanDetailField label="Borrower name">{borrower.name || 'Unknown'}</LoanDetailField>
          <LoanDetailField label="Borrower ID">{borrower.borrowerId || 'Unknown'}</LoanDetailField>
          <LoanDetailField label="Borrower type">{borrower.borrowerType || 'N/A'}</LoanDetailField>
          <LoanDetailField label="Primary contact">{borrower.primaryContact || 'N/A'}</LoanDetailField>
          <LoanDetailField label="Email">{borrower.email || 'N/A'}</LoanDetailField>
          <LoanDetailField label="Phone">{borrower.phoneNumber || 'N/A'}</LoanDetailField>
          <LoanDetailField label="Address">
            {borrower.streetAddress || borrower.city || borrower.state || borrower.zipCode
              ? `${borrower.streetAddress || ''}, ${borrower.city || ''}, ${borrower.state || ''} ${borrower.zipCode || ''}`
                .replace(/^,\s*|,\s*$/g, '')
                .trim() || 'N/A'
              : 'N/A'}
          </LoanDetailField>
          <LoanDetailField label="Borrower fiscal year end">12/31/XXXX</LoanDetailField>
          <LoanDetailField label="Relationship manager">
            {loan?.relationshipManager ? (
              <Button
                variant="link"
                className="p-0 align-baseline text-decoration-none loan-watch-score-card__rm-link"
                onClick={() => navigate(`/relationship-managers/${loan.relationshipManager.id}`)}
              >
                {loan.relationshipManager.name}
                <FontAwesomeIcon icon={faArrowRight} className="ms-4" size="xs" aria-hidden />
              </Button>
            ) : (
              'Unknown'
            )}
          </LoanDetailField>
          {loan?.relationshipManager ? (
            <>
              <LoanDetailField label="RM position">
                {loan.relationshipManager.positionTitle || '—'}
              </LoanDetailField>
              <LoanDetailField label="RM email">{loan.relationshipManager.email}</LoanDetailField>
              <LoanDetailField label="RM phone">{loan.relationshipManager.phone}</LoanDetailField>
            </>
          ) : null}
        </div>
      ) : (
        <p className="text-muted mb-0">Borrower information not available</p>
      )}

      {borrower?.secondaryContacts?.length > 0 ? (
        <div className="mt-12">
          <Button
            variant="link"
            className="px-0 py-0 text-decoration-none pw-btn-link"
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
                  <LoanDetailField label="Name"><strong>{contact.name}</strong></LoanDetailField>
                  <LoanDetailField label="Role">{contact.role}</LoanDetailField>
                  <LoanDetailField label="Email">{contact.email}</LoanDetailField>
                  <LoanDetailField label="Phone">{contact.phone}</LoanDetailField>
                </div>
              ))}
            </div>
          </Collapse>
        </div>
      ) : null}
    </DetailSectionCard>
  );
};

export default LoanWatchScoreCard;