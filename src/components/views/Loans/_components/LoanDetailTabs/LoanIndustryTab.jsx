import { Button, Spinner } from 'react-bootstrap';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { $loan } from '@src/consts/consts';
import getResolvedIndustryTitle from '@src/utils/naicsTitles';
import { formatLoanDetailDash } from '../../_helpers/loanDetail.helpers';
import { renderMarkdownLinks } from '../../_helpers/loans.helpers';
import { $industryReportGenerating } from '../../_helpers/loans.consts';
import { handleGenerateIndustryReport } from '../../_helpers/loans.events';
import '../LoanDetailOverview.scss';

const splitIndustryReportParagraphs = (text) => {
  if (!text || !String(text).trim()) return [];
  const parts = String(text).split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  if (parts.length > 0) return parts;
  return [String(text).trim()];
};

const industryHealthTone = (score) => {
  if (score == null || Number.isNaN(Number(score))) return 'muted';
  if (Number(score) >= 80) return 'success';
  if (Number(score) >= 60) return 'warning';
  return 'danger';
};

const IndustryMetric = ({ label, children, chart = null, className = '' }) => (
  <div className={`loan-industry-metrics__cell ${className}`.trim()}>
    <div className="loan-industry-metrics__label">{label}</div>
    <div className="loan-industry-metrics__value">{children}</div>
    {chart}
  </div>
);

const LoanIndustryTab = () => {
  const loan = $loan.value?.loan;
  const industryDisplay = getResolvedIndustryTitle(
    loan?.naicsCode,
    loan?.naicsDescription,
    loan?.borrower?.industryType,
  );

  const healthScore = loan?.borrower?.industryHealthScore;
  const healthScoreNum = healthScore != null ? Number(healthScore) : null;
  const healthFillPct = healthScoreNum != null && Number.isFinite(healthScoreNum)
    ? Math.max(0, Math.min(100, healthScoreNum))
    : null;
  const healthTone = industryHealthTone(healthScoreNum);

  const reportParagraphs = splitIndustryReportParagraphs(loan?.borrower?.industryHealthReport);

  const generateButton = (
    <Button
      type="button"
      variant="outline-secondary"
      className="pw-btn pw-btn--secondary loan-industry-card__generate-btn"
      onClick={handleGenerateIndustryReport}
      disabled={$industryReportGenerating.value}
    >
      {$industryReportGenerating.value ? (
        <>
          <Spinner animation="border" size="sm" className="me-8" />
          Generating…
        </>
      ) : (
        'Generate industry report'
      )}
    </Button>
  );

  return (
    <DetailSectionCard
      title="Industry analysis"
      className="loan-industry-card"
      contentClassName="p-0"
    >
      <div className="loan-industry-metrics">
        <IndustryMetric
          className="loan-industry-metrics__health"
          label="Industry health score"
          chart={(
            <div className="loan-industry-health-bar" aria-hidden>
              <div
                className={`loan-industry-health-bar__fill loan-industry-health-bar__fill--${healthTone}`}
                style={{ width: healthFillPct != null ? `${healthFillPct}%` : '0%' }}
              />
            </div>
          )}
        >
          {healthScoreNum != null && Number.isFinite(healthScoreNum)
            ? `${healthScoreNum} / 100`
            : '—'}
        </IndustryMetric>
        <div className="loan-industry-metrics__pair">
          <IndustryMetric label="Industry">
            <span className="loan-industry-metrics__text-value">
              {formatLoanDetailDash(industryDisplay)}
            </span>
          </IndustryMetric>
          <IndustryMetric label="NAICS code">
            <span className="loan-industry-metrics__text-value">
              {formatLoanDetailDash(loan?.naicsCode)}
            </span>
          </IndustryMetric>
        </div>
      </div>

      <div className="loan-industry-generate-row">
        {generateButton}
      </div>

      <div className="loan-industry-report-body">
        <h3 className="loan-industry-report-body__title">Analysis</h3>
        {reportParagraphs.length > 0 ? (
          reportParagraphs.map((paragraph) => (
            <p
              key={paragraph.slice(0, 48)}
              className="loan-industry-report-body__paragraph"
              dangerouslySetInnerHTML={{ __html: renderMarkdownLinks(paragraph) }}
            />
          ))
        ) : (
          <p className="loan-industry-report-body__empty mb-0">
            No industry report generated yet. Click
            {' '}
            <strong>Generate industry report</strong>
            {' '}
            to create one.
          </p>
        )}
      </div>
    </DetailSectionCard>
  );
};

export default LoanIndustryTab;