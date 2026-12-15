import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Container, Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEdit, faTrash, faPlus } from '@fortawesome/free-solid-svg-icons';
import SignalTable from '@src/components/global/SignalTable';
import {
  PortfolioPageHeader,
  PortfolioTableShell,
  PortfolioTableTabsBar,
} from '@src/components/global/PortfolioTableShell';
import ContextMenu from '@src/components/global/ContextMenu';
import BorrowerDocsCell from './_components/BorrowerDocsCell';
import BorrowerListTabs, { BORROWER_LIST_SEGMENTS } from './_components/BorrowerListTabs';
import { $borrowersView, $borrowersFilter, $borrowers, $relationshipManagers, $global } from '@src/signals';
import { formatCurrency } from '@src/utils/formatCurrency';
import { borrowersFilterToUrlParams } from '@src/utils/tableFilterUrlParams';
import { PAGE_LIMIT_OPTIONS } from '@src/consts/consts';
import {
  BORROWERS_DEFAULT_PAGE_LIMIT,
  resolveBorrowersPageLimit,
} from './_helpers/borrowers.consts';
import { useRef, useState } from 'react';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { borrowersSearchGetAll } from '@src/api/borrowers.api';
import * as consts from './_helpers/borrowers.consts';
import * as resolvers from './_helpers/borrowers.resolvers';
import * as helpers from './_helpers/borrowers.helpers';
import { syncBorrowersListUrl } from './_helpers/borrowers.events';
import { BORROWERS_SEARCH_DEBOUNCE_MS } from './_helpers/borrowers.consts';
import EditBorrowerModal from './_components/EditBorrowerModal';
import DeleteBorrowerModal from './_components/DeleteBorrowerModal';
import AddBorrowerModal from './_components/AddBorrowerModal';
import BorrowersFilterPopover from './_components/BorrowersFilterPopover';
import BorrowersActiveFilterChips from './_components/BorrowersActiveFilterChips';
import PortfolioOverview from './_components/PortfolioOverview';
import BorrowersMobileList from './_components/BorrowersMobileList';
import BorrowersMobileSearchRow from './_components/BorrowersMobileSearchRow';

const Borrowers = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const isInitialMount = useRef(true);
  const searchDebounceTimerRef = useRef(null);
  const [tabCounts, setTabCounts] = useState({
    all: 0,
    attention: 0,
    missingDocs: 0,
    maturing: null,
  });
  const { isSignedIn } = useFycSignalValue($global);

  useEffectAsync(async () => {
    if (!isSignedIn) return;

    const q = searchParams.toString();

    if (!q) {
      resolvers.resetBorrowersListFilters();
    } else {
      const searchTerm = searchParams.get('searchTerm') || '';
      const pageParam = searchParams.get('page');
      const parsedPage = pageParam ? Number(pageParam) : 1;
      const sortKey = searchParams.get('sortKey') || 'name';
      const sortDirection = searchParams.get('sortDirection') || 'asc';
      const borrowerTypeParam = searchParams.get('borrowerType');
      const relationshipManagerParam = searchParams.get('relationshipManager');
      const quarterlyPackageParam = searchParams.get('quarterlyPackageComplete') || '';
      const impactQuestionnaireParam = searchParams.get('impactQuestionnaireComplete') || '';
      const taxReturn2025Param = searchParams.get('taxReturn2025Complete') || '';
      const listSegmentParam = searchParams.get('listSegment') || 'all';
      const limitParam = searchParams.get('limit');
      const parsedLimit = limitParam ? Number(limitParam) : BORROWERS_DEFAULT_PAGE_LIMIT;
      const limit = PAGE_LIMIT_OPTIONS.some(option => option.value === parsedLimit)
        ? parsedLimit
        : BORROWERS_DEFAULT_PAGE_LIMIT;
      $borrowersFilter.update({
        searchTerm,
        page: parsedPage,
        limit,
        sortKey,
        sortDirection,
        borrowerType: borrowerTypeParam ? borrowerTypeParam.split(',').filter(Boolean) : [],
        relationshipManager: relationshipManagerParam
          ? relationshipManagerParam.split(',').filter(Boolean)
          : [],
        quarterlyPackageComplete: ['true', 'false'].includes(quarterlyPackageParam)
          ? quarterlyPackageParam
          : '',
        impactQuestionnaireComplete: ['true', 'false'].includes(impactQuestionnaireParam)
          ? impactQuestionnaireParam
          : '',
        taxReturn2025Complete: ['true', 'false'].includes(taxReturn2025Param) ? taxReturn2025Param : '',
        listSegment: listSegmentParam,
        riskGrade: ['pass', 'watch', 'substandard'].includes(searchParams.get('riskGrade') || '')
          ? searchParams.get('riskGrade')
          : '',
        maturityMonth: /^\d{4}-\d{2}$/.test(searchParams.get('maturityMonth') || '')
          ? searchParams.get('maturityMonth')
          : '',
      });
    }

    await resolvers.fetchAndSetBorrowerData();
    await resolvers.loadReferenceData();
    isInitialMount.current = false;
  }, [isSignedIn]);

  useEffectAsync(async () => {
    if (!isSignedIn) return;

    try {
      const [allRes, missingRes, attentionRes] = await Promise.all([
        borrowersSearchGetAll({ page: 1, limit: 1 }),
        borrowersSearchGetAll({
          page: 1,
          limit: 1,
          quarterlyPackageComplete: 'false',
          impactQuestionnaireComplete: 'false',
          taxReturn2025Complete: 'false',
        }),
        borrowersSearchGetAll({
          page: 1,
          limit: 1,
          quarterlyPackageComplete: 'false',
          impactQuestionnaireComplete: 'false',
        }),
      ]);
      setTabCounts({
        all: allRes?.count ?? $borrowers.value.totalCount ?? 0,
        missingDocs: missingRes?.count ?? 0,
        attention: attentionRes?.count ?? 0,
        maturing: null,
      });
    } catch {
      setTabCounts((prev) => ({
        ...prev,
        all: $borrowers.value.totalCount ?? 0,
      }));
    }
  }, [isSignedIn, $borrowers.value.totalCount]);

  useEffectAsync(async () => {
    if (isInitialMount.current) return;

    const borrowerTypeValue = Array.isArray($borrowersFilter.value.borrowerType)
      ? $borrowersFilter.value.borrowerType.filter(type => type !== '').join(',')
      : $borrowersFilter.value.borrowerType;

    const relationshipManagerValue = Array.isArray($borrowersFilter.value.relationshipManager)
      ? $borrowersFilter.value.relationshipManager.filter(manager => manager !== '').join(',')
      : $borrowersFilter.value.relationshipManager;

    const filters = {
      searchTerm: $borrowersFilter.value.searchTerm,
      borrowerType: borrowerTypeValue,
      relationshipManager: relationshipManagerValue,
      page: $borrowersFilter.value.page,
      limit: resolveBorrowersPageLimit($borrowersFilter.value.limit),
    };

    await resolvers.fetchAndSetBorrowerData(filters);
  }, [
    $borrowersFilter.value.borrowerType,
    $borrowersFilter.value.relationshipManager,
    $borrowersFilter.value.page,
    $borrowersFilter.value.limit,
    $borrowersFilter.value.sortKey,
    $borrowersFilter.value.sortDirection,
    $borrowersFilter.value.quarterlyPackageComplete,
    $borrowersFilter.value.impactQuestionnaireComplete,
    $borrowersFilter.value.taxReturn2025Complete,
    $borrowersFilter.value.riskGrade,
    $borrowersFilter.value.maturityMonth,
  ]);

  useEffectAsync(async () => {
    if (isInitialMount.current) return;

    if (searchDebounceTimerRef.current) {
      clearTimeout(searchDebounceTimerRef.current);
    }

    await new Promise(resolve => {
      searchDebounceTimerRef.current = setTimeout(resolve, BORROWERS_SEARCH_DEBOUNCE_MS);
    });

    const borrowerTypeValue = Array.isArray($borrowersFilter.value.borrowerType)
      ? $borrowersFilter.value.borrowerType.filter(type => type !== '').join(',')
      : $borrowersFilter.value.borrowerType;

    const relationshipManagerValue = Array.isArray($borrowersFilter.value.relationshipManager)
      ? $borrowersFilter.value.relationshipManager.filter(manager => manager !== '').join(',')
      : $borrowersFilter.value.relationshipManager;

    await resolvers.fetchAndSetBorrowerData({
      searchTerm: $borrowersFilter.value.searchTerm,
      borrowerType: borrowerTypeValue,
      relationshipManager: relationshipManagerValue,
      page: $borrowersFilter.value.page,
      limit: resolveBorrowersPageLimit($borrowersFilter.value.limit),
    });
  }, [$borrowersFilter.value.searchTerm]);

  const rows = $borrowers.value.list.map(borrower => ({
    ...borrower,
    name: () => {
      const manager = borrower.relationshipManager?.name;
      const subline = [
        borrower.borrowerType,
        manager,
        borrower.loanCount ? `${borrower.loanCount} loan${borrower.loanCount === 1 ? '' : 's'}` : null,
      ].filter(Boolean).join(' · ');
      return (
        <div className="borrowers-table-name-cell">
          <div className="borrowers-table-name-cell__title text-break">{borrower.name}</div>
          {subline ? <div className="borrowers-table-name-cell__meta">{subline}</div> : null}
        </div>
      );
    },
    clientRiskRating: () => (
      <span className="text-dark fw-semibold">{borrower.clientRiskRating ?? '—'}</span>
    ),
    docs: () => <BorrowerDocsCell borrower={borrower} />,
    totalBalance: (
      <span className="portfolio-table-numeric borrowers-table-balance">
        {formatCurrency(borrower.totalBalance)}
      </span>
    ),
    actions: () => (
      <div className="d-flex align-items-center justify-content-end gap-2">
        <Button
          variant="link"
          className="p-0 portfolio-table-view-link borrowers-table-view-link"
          onClick={(e) => {
            e.stopPropagation();
            const params = borrowersFilterToUrlParams($borrowersFilter.value);
            window.localStorage.setItem('filterQueryString', params.toString());
            navigate(`/borrowers/${borrower.id}`);
          }}
        >
          View
        </Button>
        <ContextMenu
          items={[
            { label: 'Edit', icon: faEdit, action: 'edit' },
            { label: 'Delete', icon: faTrash, action: 'delete' },
          ]}
          onItemClick={item => {
            if (item.action === 'edit') {
              $borrowers.update({ selectedClient: borrower });
              $borrowersView.update({ showEditModal: true });
            } else if (item.action === 'delete') {
              $borrowers.update({ selectedBorrower: borrower });
              $borrowersView.update({ showDeleteModal: true });
            }
          }}
        />
      </div>
    ),
  }));

  const relationshipManagersList = Array.isArray($relationshipManagers.value?.list)
    ? $relationshipManagers.value.list
    : [];
  const relationshipManagerOptions = helpers.getManagerOptions(relationshipManagersList);

  return (
    <Container fluid className="portfolio-page borrowers-page px-16 px-md-24 pb-16 pb-md-24">
      <PortfolioPageHeader title="Borrowers">
        <Button
          type="button"
          variant="primary"
          className="pw-btn pw-btn--primary borrowers-page__new-btn"
          onClick={() => $borrowersView.update({ showAddModal: true })}
        >
          <FontAwesomeIcon icon={faPlus} className="me-8" />
          <span className="borrowers-page__new-label--long">New borrower</span>
          <span className="borrowers-page__new-label--short">New</span>
        </Button>
      </PortfolioPageHeader>

      <PortfolioOverview setSearchParams={setSearchParams} />

      <AddBorrowerModal />
      <EditBorrowerModal />
      <DeleteBorrowerModal />

      <section className="borrowers-mobile-panel d-md-none" aria-label="Borrowers list">
        <BorrowerListTabs
          className="borrowers-mobile-tabs"
          compactSegments
          activeSegment={$borrowersFilter.value.listSegment || BORROWER_LIST_SEGMENTS.ALL}
          counts={tabCounts}
          setSearchParams={setSearchParams}
        />
        <BorrowersMobileSearchRow
          setSearchParams={setSearchParams}
          relationshipManagerOptions={relationshipManagerOptions}
        />
        <BorrowersMobileList
          borrowers={$borrowers.value.list}
          totalCount={$borrowers.value.totalCount}
          setSearchParams={setSearchParams}
          showAllMode={$borrowersView.value.showAllMode}
        />
      </section>

      <PortfolioTableShell className="borrowers-list-shell d-none d-md-block">
        <PortfolioTableTabsBar
          leading={(
            <BorrowerListTabs
              activeSegment={$borrowersFilter.value.listSegment || BORROWER_LIST_SEGMENTS.ALL}
              counts={tabCounts}
              setSearchParams={setSearchParams}
            />
          )}
          trailing={(
            <BorrowersFilterPopover
              setSearchParams={setSearchParams}
              relationshipManagerOptions={relationshipManagerOptions}
            />
          )}
        />
        <BorrowersActiveFilterChips
          setSearchParams={setSearchParams}
          relationshipManagersList={relationshipManagersList}
        />
        <div
          style={$borrowersView.value.showAllMode ? { maxHeight: '70vh', overflowY: 'auto' } : undefined}
        >
          <SignalTable
            embedded
            $filter={$borrowersFilter}
            $view={$borrowersView}
            headers={consts.TABLE_HEADERS}
            rows={rows}
            totalCount={$borrowers.value.totalCount}
            currentPage={$borrowersFilter.value.page}
            currentPageItemsCount={$borrowers.value.list.length}
            itemsPerPageAmount={resolveBorrowersPageLimit($borrowersFilter.value.limit)}
            hasPagination={!$borrowersView.value.showAllMode}
            paginationTone="light"
            paginationLayout="portfolio"
            paginationEntityLabel="borrowers"
            paginationIncludeEntityInRange={false}
            paginationPageLimitStorageKey="borrowers-list"
            onPortfolioPageLimitChange={(limit) => {
              syncBorrowersListUrl(setSearchParams, { limit, page: 1 });
            }}
            onRowClick={borrower => {
              const params = borrowersFilterToUrlParams($borrowersFilter.value);
              window.localStorage.setItem('filterQueryString', params.toString());
              navigate(`/borrowers/${borrower.id}`);
            }}
            filterToUrlParams={borrowersFilterToUrlParams}
          />
        </div>
      </PortfolioTableShell>
    </Container>
  );
};

export default Borrowers;
