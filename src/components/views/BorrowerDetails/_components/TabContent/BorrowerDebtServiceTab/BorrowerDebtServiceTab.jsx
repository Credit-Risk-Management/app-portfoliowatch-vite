/* eslint-disable react-hooks/exhaustive-deps */
import { useMemo } from 'react';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import SignalTable from '@src/components/global/SignalTable';
import { PortfolioTableShell } from '@src/components/global/PortfolioTableShell';
import { $debtServiceHistory, $debtServiceHistoryView, $borrowerFinancials } from '@src/signals';
import { $borrower } from '@src/consts/consts';
import { formatCurrency } from '@src/utils/formatCurrency';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { fetchDebtServiceHistory, fetchLatestDebtService, fetchFinancialHistory } from './_helpers/debtService.resolvers';
import { $debtServiceContainerDetails, $debtServiceContainerView } from './_helpers/debtService.consts';
import { handleAddNew, handleViewDetails, handleCloseModal } from './_helpers/debtService.events';
import DebtServiceModalUpsert from './_components/DebtServiceModalUpsert';
import DebtServiceModalView from './_components/DebtServiceModalView';
import DebtServiceModalDelete from './_components/DebtServiceModalDelete';
import DebtServiceQuarterlySummary from './_components/DebtServiceQuarterlySummary';
import BorrowerDebtServiceMobile from './_components/BorrowerDebtServiceMobile';
import BorrowerTabPanelHeader from '../../BorrowerTabPanelHeader';
import { BorrowerDetailCardHeaderAction } from '../../BorrowerDetailCard/BorrowerDetailCard';
import { buildQuarterlyDebtServiceSummary } from './_helpers/debtService.helpers';

export function BorrowerDebtServiceTab() {
  // Fetch debt service history and financials when tab loads
  useEffectAsync(async () => {
    await fetchDebtServiceHistory();
    await fetchLatestDebtService();
    await fetchFinancialHistory();
  }, [$debtServiceHistoryView.value.refreshTrigger]);

  const quarterlySummary = useMemo(() => {
    const financialsList = $debtServiceContainerDetails.value?.financialsList?.length
      ? $debtServiceContainerDetails.value.financialsList
      : ($borrowerFinancials.value?.list || []);

    const debtServiceHistoryList = $debtServiceHistory.value?.list || [];
    const totalMonthlyPayment = debtServiceHistoryList[0]?.totalMonthlyPayment ?? null;

    return buildQuarterlyDebtServiceSummary({
      financialsList,
      totalMonthlyPayment,
      loans: $borrower.value?.borrower?.loans || [],
    });
  }, [
    $debtServiceContainerDetails.value?.financialsList,
    $borrowerFinancials.value?.list,
    $debtServiceHistory.value?.list,
    $borrower.value?.borrower?.loans,
  ]);

  const debtHistoryTableColgroup = (
    <colgroup>
      <col className="borrower-debt-col borrower-debt-col--date" />
      <col className="borrower-debt-col borrower-debt-col--amount" />
      <col className="borrower-debt-col borrower-debt-col--amount" />
      <col className="borrower-debt-col borrower-debt-col--debts" />
      <col className="borrower-debt-col borrower-debt-col--submitted" />
      <col className="borrower-debt-col borrower-debt-col--actions" />
    </colgroup>
  );

  // Table headers
  const tableHeaders = [
    { key: 'asOfDate', value: 'As of', sortKey: 'asOfDate' },
    { key: 'totalCurrentBalance', value: 'Total balance', sortKey: 'totalCurrentBalance' },
    { key: 'totalMonthlyPayment', value: 'Annual payment', sortKey: 'totalMonthlyPayment' },
    { key: 'debtCount', value: 'Debts' },
    { key: 'submittedBy', value: 'Submitted by', sortKey: 'submittedBy' },
    { key: 'actions', value: '' },
  ];

  // Transform data into table rows
  const tableRows = useMemo(
    () => {
      const list = $debtServiceHistory.value?.list || [];
      return list.map((record) => {
        const monthlyPayment = record.totalMonthlyPayment != null ? Number(record.totalMonthlyPayment) : null;
        const annualPayment = monthlyPayment != null ? Math.floor(Number(monthlyPayment)) * 12 : null;

        return {
          ...record,
          asOfDate: new Date(record.asOfDate).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          }),
          totalCurrentBalance: (
            <span className="portfolio-table-numeric">
              {formatCurrency(record.totalCurrentBalance)}
            </span>
          ),
          totalMonthlyPayment: (
            <span className="portfolio-table-numeric">
              {formatCurrency(annualPayment)}
            </span>
          ),
          debtCount: (
            <Button
              variant="link"
              className="p-0 portfolio-table-view-link"
              onClick={() => handleViewDetails(record)}
            >
              {record.debtLineItems?.length || 0}
            </Button>
          ),
          submittedBy: (
            <span className="borrower-debt-history-table__submitted-by">
              {record.submittedBy || '—'}
            </span>
          ),
          actions: (
            <div className="borrower-debt-history-table__actions">
              <BorrowerDetailCardHeaderAction onClick={() => handleViewDetails(record)}>
                View
              </BorrowerDetailCardHeaderAction>
            </div>
          ),
        };
      });
    },
    [$debtServiceHistory.value?.list],
  );

  const isLoading = $debtServiceContainerView.value?.isLoading;
  const historyRecords = $debtServiceHistory.value?.list || [];

  return (
    <div className="borrower-debt-service-tab">
      <BorrowerDebtServiceMobile
        sections={quarterlySummary.sections}
        historyRecords={historyRecords}
        isLoading={isLoading}
      />

      <div className="borrower-debt-service-tab__desktop d-none d-md-block">
      {isLoading ? (
        <div className="borrower-tab-empty text-muted">Loading debt service history…</div>
      ) : null}
      {!isLoading ? (
        <>
      <section className="borrower-detail-tab-card borrower-detail-tab-card--flush-table">
        <DebtServiceQuarterlySummary sections={quarterlySummary.sections} />
      </section>

      <section className="borrower-detail-tab-card borrower-detail-tab-card--flush-table">
        <BorrowerTabPanelHeader
          title="Debt service history"
          action={(
            <Button
              type="button"
              variant="primary"
              className="pw-btn pw-btn--primary"
              size="sm"
              onClick={handleAddNew}
            >
              <FontAwesomeIcon icon={faPlus} className="me-8" />
              Add debt service
            </Button>
          )}
        />

        {tableRows.length === 0 ? (
          <div className="borrower-tab-empty text-muted borrower-detail-tab-card__empty">
            No debt service records. Add a debt service record to track borrower obligations.
          </div>
        ) : (
          <PortfolioTableShell
            flush
            className="borrower-detail-debt-history-table borrower-debt-table-shell"
          >
            <SignalTable
              embedded
              responsive={false}
              paginationTone="light"
              colgroup={debtHistoryTableColgroup}
              headers={tableHeaders}
              rows={tableRows}
              rowCursor="default"
              totalCount={$debtServiceHistory.value?.totalCount || 0}
              currentPage={1}
              itemsPerPageAmount={10}
              hasPagination={false}
            />
          </PortfolioTableShell>
        )}
      </section>
        </>
      ) : null}
      </div>

      {/* Add/Edit Modal */}
      <DebtServiceModalUpsert
        show={$debtServiceContainerView.value.activeModalKey === 'add' || $debtServiceContainerView.value.activeModalKey === 'edit'}
        onHide={handleCloseModal}
      />

      {/* Delete Modal */}
      <DebtServiceModalDelete show={$debtServiceContainerView.value.activeModalKey === 'delete'} onHide={handleCloseModal} />

      {/* View Details Modal */}
      <DebtServiceModalView
        show={$debtServiceContainerView.value.activeModalKey === 'details'}
        onHide={handleCloseModal}
        record={$debtServiceContainerView.value.selectedRecordForDetails}
      />
    </div>
  );
}
export default BorrowerDebtServiceTab;
