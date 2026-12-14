/* eslint-disable no-nested-ternary */
import { Row, Col, Alert, Card } from 'react-bootstrap';
import { $borrower } from '@src/consts/consts';
import { $borrowerFinancials } from '@src/signals';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import {
  normalizeRatioDecimalToPercent,
  formatRatioPercentForDisplay,
} from '@src/utils/ratioPercent';
import { $modalState } from '../../SubmitFinancialsModal/_helpers/submitFinancialsModal.consts';
import { fetchFinancialHistory } from '../BorrowerFinancialsTab/_helpers/borrowerFinancialsTab.resolvers';
import { hasIncomeStatementAndBalanceSheet } from '../BorrowerFinancialsTab/_helpers/borrowerFinancialsTab.helpers';
import {
  buildEbitdaTriggerComparison,
  formatSummaryCurrency,
} from '../BorrowerDebtServiceTab/_helpers/debtService.helpers';
import BorrowerTriggersMobile from './BorrowerTriggersMobile';

const BorrowerTriggersTab = (props = {}) => {
  const list = $borrowerFinancials.value?.list || [];
  const borrowerId = $borrower.value?.borrower?.id;
  const isModalContext = props.currentForm !== undefined || props.previousFinancial !== undefined;

  useEffectAsync(async () => {
    if (isModalContext) return;
    if (borrowerId && list.length === 0) {
      await fetchFinancialHistory();
    }
  }, [borrowerId, list.length, isModalContext]);

  const currentForm = props.currentForm ?? list[0] ?? {};
  const previousFinancial = props.previousFinancial ?? list.slice(1).find(hasIncomeStatementAndBalanceSheet);
  const isLoadingPrevious = props.isLoadingPrevious ?? $modalState.value?.isLoadingPrevious ?? false;
  const currentAsOfDate = currentForm?.asOfDate ? new Date(currentForm.asOfDate) : null;
  const previousAsOfDate = previousFinancial?.asOfDate ? new Date(previousFinancial.asOfDate) : null;

  const calculateChange = (current, previous) => {
    if (previous == null || previous === '' || previous === 0) return null;
    const currentVal = parseFloat(current) || 0;
    const previousVal = parseFloat(previous) || 0;
    if (previousVal === 0) return null;
    return ((currentVal - previousVal) / Math.abs(previousVal)) * 100;
  };

  const formatCurrency = (value) => {
    if (value == null || value === '') return 'N/A';
    return formatSummaryCurrency(value);
  };

  const formatPercentage = (value) => {
    if (value === null || value === undefined) return 'N/A';
    const sign = value > 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const formatPeriodDate = (dateValue) => {
    if (!dateValue) return 'N/A';
    const date = new Date(dateValue);
    if (Number.isNaN(date.getTime())) return 'N/A';
    return date.toLocaleDateString('en-US');
  };

  const bothHaveRequiredDocs = hasIncomeStatementAndBalanceSheet(currentForm)
    && hasIncomeStatementAndBalanceSheet(previousFinancial);

  const isPeriodComparisonMismatched = !bothHaveRequiredDocs
    && currentAsOfDate
    && previousAsOfDate
    && (
      currentAsOfDate.getMonth() !== previousAsOfDate.getMonth()
      || currentAsOfDate.getDate() !== previousAsOfDate.getDate()
    );

  const ebitdaComparison = buildEbitdaTriggerComparison({
    financialsList: list,
    currentFinancial: currentForm,
    previousFinancial,
  });
  const storedEbitdaChange = currentForm.changeInEbitda != null && String(currentForm.changeInEbitda).trim() !== ''
    ? parseFloat(currentForm.changeInEbitda)
    : null;

  const changeColorClass = (change) => {
    if (change > 0) return 'text-success-500';
    if (change < 0) return 'text-danger-700';
    return 'text-info-200';
  };

  const ChangeIndicator = ({ change }) => (
    <div className={`mt-12 fw-bold fs-6 ${changeColorClass(change)}`}>
      Change: {formatPercentage(change)}
      {change !== null && change > 0 && ' ↑'}
      {change !== null && change < 0 && ' ↓'}
    </div>
  );

  const ValuePair = ({ previousValue, currentValue, isCurrency = true, formatValue }) => (
    <Row>
      <Col xs={12} sm={6} className="mb-12 mb-sm-0">
        <div className="text-info-200 small">Previous</div>
        <div className="text-info-100 fw-600 fs-6">
          {isCurrency
            ? formatCurrency(previousValue)
            : (formatValue ? formatValue(previousValue) : (previousValue || 'N/A'))}
        </div>
      </Col>
      <Col xs={12} sm={6}>
        <div className="text-info-200 small">Current</div>
        <div className="text-info-100 fw-600 fs-6">
          {isCurrency
            ? formatCurrency(currentValue)
            : (formatValue ? formatValue(currentValue) : (currentValue || 'N/A'))}
        </div>
      </Col>
    </Row>
  );

  const EbitdaTriggerCard = () => {
    const reportedChange = calculateChange(
      ebitdaComparison.reportedCurrent,
      ebitdaComparison.reportedPrevious,
    );
    const estimatedChange = calculateChange(
      ebitdaComparison.estimatedCurrent,
      ebitdaComparison.estimatedPrevious,
    );

    return (
      <Card className="bg-info-700 mb-16">
        <Card.Body>
          <h6 className="text-info-100 fw-600 mb-16">Change in EBITDA</h6>

          <div className="mb-20 pb-20 border-bottom border-info-500">
            <div className="text-info-200 small fw-600 mb-12">{ebitdaComparison.reportedSectionTitle}</div>
            <ValuePair
              previousValue={ebitdaComparison.reportedPrevious}
              currentValue={ebitdaComparison.reportedCurrent}
            />
            <ChangeIndicator change={reportedChange} />
          </div>

          <div>
            <div className="text-info-200 small fw-600 mb-12">{ebitdaComparison.estimatedSectionTitle}</div>
            <ValuePair
              previousValue={ebitdaComparison.estimatedPrevious}
              currentValue={ebitdaComparison.estimatedCurrent}
            />
            <ChangeIndicator change={estimatedChange} />
          </div>

          <p className="text-info-300 small fst-italic mb-0 mt-20">
            EBITDA figures use the same calculations as the Debt Service summary.
            {storedEbitdaChange != null && Number.isFinite(storedEbitdaChange) ? (
              <>
                {' '}
                WATCH stored change in EBITDA:
                {' '}
                {formatPercentage(storedEbitdaChange)}
                .
              </>
            ) : null}
          </p>
        </Card.Body>
      </Card>
    );
  };

  const TriggerCard = ({ title, previousValue, currentValue, isCurrency = true, formatValue }) => {
    const change = calculateChange(currentValue, previousValue);

    return (
      <Card className="bg-info-700 mb-16">
        <Card.Body>
          <h6 className="text-info-100 fw-600 mb-16">{title}</h6>
          <ValuePair
            previousValue={previousValue}
            currentValue={currentValue}
            isCurrency={isCurrency}
            formatValue={formatValue}
          />
          <ChangeIndicator change={change} />
        </Card.Body>
      </Card>
    );
  };

  if (isLoadingPrevious || $borrowerFinancials.value?.isLoading) {
    return (
      <>
        <div className="borrower-triggers-mobile borrower-triggers-mobile--loading d-md-none text-center py-32">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-muted mt-12 mb-0 small">Loading trigger analysis…</p>
        </div>
        <div className="text-center py-32 d-none d-md-block">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Loading...</span>
          </div>
          <p className="text-info-200 mt-16">Loading previous financial data...</p>
        </div>
      </>
    );
  }

  if (!previousFinancial) {
    return (
      <>
        <section className="borrower-triggers-mobile d-md-none" aria-label="Trigger analysis">
          <div className="borrower-triggers-mobile__card p-16 text-center">
            <h2 className="borrower-triggers-mobile__title mb-8">Trigger analysis</h2>
            <p className="text-muted mb-0 small">
              No previous period financial data to compare. This is the first submission for this borrower.
            </p>
          </div>
        </section>
        <div className="text-center py-32 d-none d-md-block">
          <Alert variant="info">
            <h5 className="text-info-900 mb-8">No Previous Data Available</h5>
            <p className="mb-0">
              There is no previous period financial data to compare against. This is the first
              financial submission for this borrower.
            </p>
          </Alert>
        </div>
      </>
    );
  }

  const formatDscrDisplay = (value) => (value == null || value === '' ? 'N/A' : `${Number(value).toFixed(2)}x`);

  const TriggerChangeCell = ({ change }) => {
    if (change == null) return '—';
    const tone = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
    const arrow = change > 0 ? '↑' : change < 0 ? '↓' : '';
    return (
      <span className={`borrower-trigger-change borrower-trigger-change--${tone}`}>
        {arrow}
        {' '}
        {Math.abs(change).toFixed(1)}
        %
      </span>
    );
  };

  const previousCell = (value) => (
    <span className="portfolio-table-numeric">{value}</span>
  );

  const currentCell = (value) => (
    <span className="portfolio-table-numeric borrower-triggers-table__current">{value}</span>
  );

  const changeCell = (change) => (
    <div className="borrower-triggers-table__change-cell">
      <TriggerChangeCell change={change} />
    </div>
  );

  const triggerMetrics = (() => {
    const rows = [
      {
        metric: 'Cash',
        previousText: formatCurrency(previousFinancial.cash || previousFinancial.liquidity),
        currentText: formatCurrency(currentForm.cash || currentForm.liquidity),
        change: calculateChange(
          currentForm.cash || currentForm.liquidity,
          previousFinancial.cash || previousFinancial.liquidity,
        ),
      },
    ];

    if (ebitdaComparison.showEbitdaCard) {
      if (ebitdaComparison.useDscrComparison) {
        rows.push({
          metric: 'Debt service coverage',
          previousText: formatDscrDisplay(ebitdaComparison.previousDscr),
          currentText: formatDscrDisplay(ebitdaComparison.currentDscr),
          change: calculateChange(
            ebitdaComparison.currentDscr,
            ebitdaComparison.previousDscr,
          ),
        });
      } else if (!ebitdaComparison.useQuarterlySections) {
        rows.push({
          metric: 'EBITDA',
          previousText: formatCurrency(ebitdaComparison.reportedPrevious),
          currentText: formatCurrency(ebitdaComparison.reportedCurrent),
          change: calculateChange(
            ebitdaComparison.reportedCurrent,
            ebitdaComparison.reportedPrevious,
          ),
        });
      } else {
        rows.push({
          metric: 'Debt service coverage',
          previousText: formatDscrDisplay(previousFinancial.debtService),
          currentText: formatDscrDisplay(currentForm.debtService),
          change: calculateChange(currentForm.debtService, previousFinancial.debtService),
        });
      }
    }

    rows.push(
      {
        metric: 'Profit margin',
        previousText: formatRatioPercentForDisplay(normalizeRatioDecimalToPercent(previousFinancial.profitMargin)),
        currentText: formatRatioPercentForDisplay(normalizeRatioDecimalToPercent(currentForm.profitMargin)),
        change: calculateChange(
          normalizeRatioDecimalToPercent(currentForm.profitMargin),
          normalizeRatioDecimalToPercent(previousFinancial.profitMargin),
        ),
      },
      {
        metric: 'Inventory',
        previousText: formatCurrency(previousFinancial.inventory),
        currentText: formatCurrency(currentForm.inventory),
        change: calculateChange(currentForm.inventory, previousFinancial.inventory),
      },
      {
        metric: 'Accounts receivable',
        previousText: formatCurrency(previousFinancial.accountsReceivable),
        currentText: formatCurrency(currentForm.accountsReceivable),
        change: calculateChange(
          currentForm.accountsReceivable,
          previousFinancial.accountsReceivable,
        ),
      },
      {
        metric: 'Accounts payable',
        previousText: formatCurrency(previousFinancial.accountsPayable),
        currentText: formatCurrency(currentForm.accountsPayable),
        change: calculateChange(
          currentForm.accountsPayable,
          previousFinancial.accountsPayable,
        ),
      },
    );

    return rows;
  })();

  const triggerTableRows = triggerMetrics.map((row) => ({
    metric: row.metric,
    previous: previousCell(row.previousText),
    current: currentCell(row.currentText),
    change: changeCell(row.change),
  }));

  const TRIGGER_TABLE_COLGROUP = (
    <colgroup>
      <col className="borrower-triggers-col borrower-triggers-col--metric" />
      <col className="borrower-triggers-col borrower-triggers-col--value" span={3} />
    </colgroup>
  );

  const triggerTableHeaders = [
    { key: 'metric', value: 'Metric' },
    { key: 'previous', value: 'Previous', align: 'end' },
    { key: 'current', value: 'Current', align: 'end' },
    { key: 'change', value: 'Change', align: 'end' },
  ];

  const periodMismatchMessage = isPeriodComparisonMismatched ? (
    <>
      <div className="fw-600">Default indicator: period mismatch detected</div>
      <div className="small mt-4">
        Comparison period appears inconsistent (
        {formatPeriodDate(previousFinancial?.asOfDate)}
        {' '}
        vs
        {' '}
        {formatPeriodDate(currentForm?.asOfDate)}
        ). Trigger trend analysis may be unreliable.
      </div>
    </>
  ) : null;

  if (!isModalContext) {
    return (
      <>
        <BorrowerTriggersMobile
          metrics={triggerMetrics}
          periodMismatch={isPeriodComparisonMismatched}
          mismatchMessage={periodMismatchMessage}
        />

        <section className="borrower-detail-tab-card borrower-detail-tab-card--flush-table borrower-triggers-tab d-none d-md-block">
          <div className="borrower-tab-panel-header borrower-triggers-tab__header">
            <div className="borrower-triggers-tab__header-text">
              <h2 className="borrower-tab-panel-header__title">Trigger analysis</h2>
              <p className="borrower-triggers-tab__subtitle">Change from previous period</p>
            </div>
            <hr className="borrower-tab-panel-header__divider" aria-hidden />
          </div>
          {isPeriodComparisonMismatched && (
            <Alert variant="warning" className="mb-16">
              {periodMismatchMessage}
            </Alert>
          )}
          <PortfolioTableShell
            flush
            className="borrower-detail-triggers-table borrower-triggers-table-shell"
          >
            <SignalTable
              embedded
              responsive={false}
              paginationTone="light"
              hasPagination={false}
              colgroup={TRIGGER_TABLE_COLGROUP}
              headers={triggerTableHeaders}
              rows={triggerTableRows}
              rowCursor="default"
            />
          </PortfolioTableShell>
        </section>
      </>
    );
  }

  return (
    <div className="py-14">
      <h5 className="text-info-100 mb-24 fw-600">
        Trigger Analysis - Change from Previous Period
      </h5>
      {isPeriodComparisonMismatched && (
        <Alert variant="warning" className="mb-16">
          <div className="fw-600">Default indicator: period mismatch detected</div>
          <div className="small mt-4">
            Comparison period appears inconsistent ({formatPeriodDate(previousFinancial?.asOfDate)} vs {formatPeriodDate(currentForm?.asOfDate)}).
            Trigger trend analysis may be unreliable.
          </div>
          <div className="small mt-4 fw-600">
            Trigger default score: 3.00
          </div>
        </Alert>
      )}
      <Row>
        <Col xs={12} md={6} className="mb-12 mb-md-0">
          <TriggerCard
            title="Change in Cash"
            previousValue={previousFinancial.cash || previousFinancial.liquidity}
            currentValue={currentForm.cash || currentForm.liquidity}
          />
        </Col>
        {ebitdaComparison.showEbitdaCard ? (
          <Col md={6}>
            {ebitdaComparison.useDscrComparison ? (
              <TriggerCard
                title="Change in Debt Service Coverage"
                previousValue={ebitdaComparison.previousDscr}
                currentValue={ebitdaComparison.currentDscr}
                isCurrency={false}
                formatValue={(value) => (value == null ? 'N/A' : Number(value).toFixed(2))}
              />
            ) : ebitdaComparison.useQuarterlySections ? (
              <EbitdaTriggerCard />
            ) : (
              <TriggerCard
                title="Change in EBITDA"
                previousValue={ebitdaComparison.reportedPrevious}
                currentValue={ebitdaComparison.reportedCurrent}
              />
            )}
          </Col>
        ) : null}
        <Col md={6}>
          <TriggerCard
            title="Change in Profit Margin"
            previousValue={normalizeRatioDecimalToPercent(previousFinancial.profitMargin)}
            currentValue={normalizeRatioDecimalToPercent(currentForm.profitMargin)}
            isCurrency={false}
            formatValue={formatRatioPercentForDisplay}
          />
        </Col>
        <Col md={6}>
          <TriggerCard
            title="Change in Inventory"
            previousValue={previousFinancial.inventory}
            currentValue={currentForm.inventory}
          />
        </Col>
        <Col md={6}>
          <TriggerCard
            title="Change in A/R"
            previousValue={previousFinancial.accountsReceivable}
            currentValue={currentForm.accountsReceivable}
          />
        </Col>
        <Col md={6}>
          <TriggerCard
            title="Change in A/P"
            previousValue={previousFinancial.accountsPayable}
            currentValue={currentForm.accountsPayable}
          />
        </Col>
      </Row>
    </div>
  );
};

export default BorrowerTriggersTab;
