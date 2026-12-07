import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useRef } from 'react';
import { Container, Button } from 'react-bootstrap';
import { faSave, faCalculator, faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import SignalTable from '@src/components/global/SignalTable';
import Search from '@src/components/global/Inputs/Search';
import {
  PortfolioPageHeader,
  PortfolioTableShell,
  PortfolioTableToolbar,
} from '@src/components/global/PortfolioTableShell';
import {
  $loansView,
  $loansFilter,
  $loans,
} from '@src/signals';
import { AddLoanModal, DeleteLoanModal, EditLoanModal, SaveReportModal } from '@src/components/views/Loans/_components';
import SelectInput from '@src/components/global/Inputs/SelectInput';
import { PAGE_LIMIT_OPTIONS } from '@src/consts/consts';
import { handleSaveToReports, handleComputeWatchScores } from './_helpers/loans.events';
import { loadReferenceData, fetchAndSetLoans } from './_helpers/loans.resolvers';
import {
  formatLoansTableCurrency,
  formatLoansTableDate,
  getLoansTableWatchScoreClassName,
  getWatchScoreTableCellParts,
} from './_helpers/loans.helpers';
import * as loansConsts from './_helpers/loans.consts';
import BorrowerDocsCell from '@src/components/views/Borrowers/_components/BorrowerDocsCell';
import LoansFilterPopover from './_components/LoansFilterPopover';

const Loans = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isInitialMount = useRef(true);

  useEffectAsync(async () => {
    const queryString = searchParams.toString();

    if (queryString) {
      const filterUpdates = { page: 1 };
      const watchScoreParam = searchParams.get('watchScore');

      if (watchScoreParam !== null && watchScoreParam !== '') {
        const watchScore = Number(watchScoreParam);
        if (!Number.isNaN(watchScore) && watchScore >= 0) {
          filterUpdates.watchScore = watchScore;
        }
      }

      const relationshipManagerParam = searchParams.get('relationshipManager');
      if (relationshipManagerParam) {
        filterUpdates.relationshipManager = relationshipManagerParam;
      }

      if (filterUpdates.watchScore !== undefined || filterUpdates.relationshipManager) {
        $loansFilter.update(filterUpdates);
      }

      setSearchParams({}, { replace: true });
    } else {
      $loansFilter.reset();
    }

    await loadReferenceData();
    await fetchAndSetLoans({ isShowLoader: true });
    isInitialMount.current = false;
  }, []);

  useEffectAsync(async () => {
    if (isInitialMount.current) return;
    await fetchAndSetLoans({ isShowLoader: false });
  }, [
    $loansFilter.value.searchTerm,
    $loansFilter.value.interestType,
    $loansFilter.value.watchScore,
    $loansFilter.value.relationshipManager,
    $loansFilter.value.page,
    $loansFilter.value.limit,
    $loansFilter.value.sortKey,
    $loansFilter.value.sortDirection,
    $loansFilter.value.quarterlyPackageComplete,
    $loansFilter.value.impactQuestionnaireComplete,
    $loansFilter.value.taxReturn2025Complete,
  ]);

  const rows = ($loans.value?.list || []).map((loan) => {
    const loanIdDisplay = loan.loanId || loan.loanNumber || loan.id || '—';
    const rmLine = (loan.relationshipManager?.name || '').trim();

    return {
      ...loan,
      loanId: () => (
        <Button
          variant="link"
          className="p-0 portfolio-table-loan-id-link text-truncate"
          title={String(loanIdDisplay)}
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/loans/${loan.id}`);
          }}
        >
          {loanIdDisplay}
        </Button>
      ),
      watchScore: () => {
        const parts = getWatchScoreTableCellParts(loan.watchScore);
        if (!parts) {
          return (
            <span className={`${getLoansTableWatchScoreClassName(loan.watchScore)} text-nowrap`}>
              —
            </span>
          );
        }
        return (
          <span className={`${getLoansTableWatchScoreClassName(loan.watchScore)} text-nowrap`}>
            <span className="loans-table-watch-score__num">{parts.score}</span>
            <span className="loans-table-watch-score__label">{parts.label}</span>
          </span>
        );
      },
      borrowerName: () => (
        <div className="portfolio-table-borrower-cell portfolio-table-borrower-cell--loans">
          <span className="portfolio-table-borrower-cell__name text-dark">
            {loan.borrowerName || loan.borrower?.name || '—'}
          </span>
          <span className="portfolio-table-borrower-cell__meta">
            {rmLine || '—'}
          </span>
        </div>
      ),
      docs: () => <BorrowerDocsCell borrower={loan} />,
      principalAmount: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatLoansTableCurrency(loan.principalAmount)}
        </span>
      ),
      paymentAmount: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatLoansTableCurrency(loan.paymentAmount)}
        </span>
      ),
      nextPaymentDueDate: (
        <span className="d-block text-end">{formatLoansTableDate(loan.nextPaymentDueDate)}</span>
      ),
      liquidity: (
        <span className="portfolio-table-numeric d-block text-end">
          {formatLoansTableCurrency(loan.liquidity)}
        </span>
      ),
      actions: () => (
        <div className="d-flex justify-content-end">
          <Button
            variant="link"
            className="p-0 portfolio-table-view-link"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/loans/${loan.id}`);
            }}
          >
            View
          </Button>
        </div>
      ),
    };
  });

  return (
    <>
      <Container fluid className="portfolio-page px-16 px-md-24 pb-16 pb-md-24">
        <PortfolioPageHeader title="Loans">
          <Button
            type="button"
            variant="outline-secondary"
            className="pw-btn pw-btn--secondary"
            onClick={handleSaveToReports}
          >
            <FontAwesomeIcon icon={faSave} className="me-8" />
            Save to Reports
          </Button>
          <Button
            type="button"
            variant="outline-secondary"
            className="pw-btn pw-btn--secondary"
            onClick={handleComputeWatchScores}
          >
            <FontAwesomeIcon icon={faCalculator} className="me-8" />
            Compute scores
          </Button>
          <Button
            type="button"
            variant="primary"
            className="pw-btn pw-btn--primary"
            onClick={() => $loansView.update({ showAddModal: true })}
          >
            <FontAwesomeIcon icon={faPlus} className="me-8" />
            Add loan
          </Button>
        </PortfolioPageHeader>

        <PortfolioTableShell className="loans-list-shell">
          <PortfolioTableToolbar>
            <div className="portfolio-table-toolbar__search flex-grow-1 min-w-0">
              <Search
                placeholder="Search loans..."
                value={$loansFilter.value.searchTerm}
                signal={$loansFilter}
                name="searchTerm"
              />
            </div>
            <div className="ms-auto flex-shrink-0">
              <LoansFilterPopover />
            </div>
          </PortfolioTableToolbar>

          <SignalTable
            embedded
            $filter={$loansFilter}
            $view={$loansView}
            headers={loansConsts.TABLE_HEADERS}
            rows={rows}
            totalCount={$loans.value?.totalCount || 0}
            currentPage={$loansFilter.value.page}
            currentPageItemsCount={($loans.value?.list || []).length}
            itemsPerPageAmount={loansConsts.resolveLoansPageLimit($loansFilter.value.limit)}
            paginationTone="light"
            paginationEntityName="loans"
            paginationPageLabelFormat="ofTotal"
            pageLimitControl={(
              <div className="d-flex align-items-center gap-8">
                <span className="text-muted text-nowrap small">Rows per page</span>
                <div style={{ width: 88 }}>
                  <SelectInput
                    options={PAGE_LIMIT_OPTIONS}
                    value={$loansFilter.value.limit}
                    onChange={(selectedOption) => {
                      const limit = loansConsts.resolveLoansPageLimit(selectedOption?.value);
                      $loansFilter.update({ limit, page: 1 });
                    }}
                    placeholder="25"
                    signal={$loansFilter}
                    name="limit"
                    isMulti={false}
                    isSearchable={false}
                    notClearable
                  />
                </div>
              </div>
            )}
            onRowClick={(loan) => navigate(`/loans/${loan.id}`)}
          />
        </PortfolioTableShell>
      </Container>

      <SaveReportModal />
      <AddLoanModal />
      <EditLoanModal />
      <DeleteLoanModal />
    </>
  );
};

export default Loans;