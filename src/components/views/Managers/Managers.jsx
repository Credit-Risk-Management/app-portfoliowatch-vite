import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { Container, Button } from 'react-bootstrap';
import { faPlus } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useNavigate } from 'react-router-dom';
import SignalTable from '@src/components/global/SignalTable';
import Search from '@src/components/global/Inputs/Search';
import {
  PortfolioPageHeader,
  PortfolioTableShell,
  PortfolioTableTabsBar,
} from '@src/components/global/PortfolioTableShell';
import {
  $relationshipManagers,
  $relationshipManagersFilter,
  $relationshipManagersView,
} from '@src/signals';
import ManagerListTabs from './_components/ManagerListTabs';
import ManagersMobilePageHeader from './_components/ManagersMobilePageHeader';
import ManagersMobileSearchRow from './_components/ManagersMobileSearchRow';
import ManagersMobileList from './_components/ManagersMobileList';
import AddManagerModal from './_components/AddManagerModal';
import EditManagerModal from './_components/EditManagerModal';
import * as consts from './_helpers/managers.consts';
import {
  formatManagersTableCurrency,
  formatManagersTableText,
  getManagerInitials,
} from './_helpers/managers.helpers';
import { applyManagersListView, fetchManagers } from './_helpers/managers.events';

const Managers = () => {
  const navigate = useNavigate();

  useEffectAsync(async () => {
    await fetchManagers();
  }, []);

  useEffectAsync(async () => {
    applyManagersListView();
  }, [
    $relationshipManagersFilter.value.searchTerm,
    $relationshipManagersFilter.value.statusSegment,
    $relationshipManagersFilter.value.page,
    $relationshipManagersFilter.value.limit,
    $relationshipManagersFilter.value.sortKey,
    $relationshipManagersFilter.value.sortDirection,
    $relationshipManagers.value.allList,
  ]);

  const managers = $relationshipManagers.value.pageList || [];
  const tabCounts = $relationshipManagers.value.tabCounts || {};

  const rows = managers.map((manager) => ({
    ...manager,
    name: () => (
      <div className="managers-table-name-cell">
        <span className="managers-table-avatar" aria-hidden>
          {getManagerInitials(manager.name)}
        </span>
        <div className="managers-table-name-cell__text">
          <span className="managers-table-name-cell__title">{manager.name || '—'}</span>
          <span className="managers-table-name-cell__email">
            {formatManagersTableText(manager.email)}
          </span>
        </div>
      </div>
    ),
    phone: formatManagersTableText(manager.phone),
    officeLocation: formatManagersTableText(manager.officeLocation || manager.office_location),
    portfolio_value: (
      <span className="portfolio-table-numeric d-block text-end">
        {formatManagersTableCurrency(manager.portfolioValue)}
      </span>
    ),
    loans_count: (
      <span className="portfolio-table-numeric d-block text-end">
        {manager.loansCount ?? manager.loans_count ?? '—'}
      </span>
    ),
    status: () => (
      <span
        className={`borrower-status-pill ${
          manager.isActive ? 'borrower-status-pill--success' : 'borrower-status-pill--muted'
        }`}
      >
        {manager.isActive ? 'Active' : 'Inactive'}
      </span>
    ),
    actions: () => (
      <div className="d-flex justify-content-end">
        <Button
          variant="link"
          className="p-0 portfolio-table-view-link text-nowrap"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/borrowers?relationshipManager=${manager.id}`);
          }}
        >
          View borrowers
        </Button>
      </div>
    ),
  }));

  return (
    <>
      <Container fluid className="portfolio-page managers-page px-16 px-md-24 pb-16 pb-md-24">
        <div className="d-none d-md-block">
          <PortfolioPageHeader title="Relationship Managers">
            <Button
              type="button"
              variant="primary"
              className="pw-btn pw-btn--primary"
              onClick={() => $relationshipManagersView.update({ showAddModal: true })}
            >
              <FontAwesomeIcon icon={faPlus} className="me-8" />
              Add manager
            </Button>
          </PortfolioPageHeader>
        </div>

        <ManagersMobilePageHeader />

        <section className="managers-mobile-panel d-md-none" aria-label="Relationship managers list">
          <div className="managers-mobile-shell portfolio-surface-card bg-white">
            <ManagerListTabs
              className="managers-mobile-tabs"
              activeSegment={
                $relationshipManagersFilter.value.statusSegment || consts.MANAGER_LIST_SEGMENTS.ACTIVE
              }
              counts={tabCounts}
            />
            <ManagersMobileSearchRow />
            <ManagersMobileList managers={managers} totalCount={$relationshipManagers.value.totalCount} />
          </div>
        </section>

        <PortfolioTableShell className="managers-table-shell d-none d-md-block">
          <PortfolioTableTabsBar
            leading={(
              <ManagerListTabs
                activeSegment={
                  $relationshipManagersFilter.value.statusSegment || consts.MANAGER_LIST_SEGMENTS.ACTIVE
                }
                counts={tabCounts}
              />
            )}
            trailing={(
              <div className="managers-table-toolbar-search">
                <Search
                  placeholder="Search managers..."
                  value={$relationshipManagersFilter.value.searchTerm}
                  signal={$relationshipManagersFilter}
                  name="searchTerm"
                  onChange={() => {
                    $relationshipManagersFilter.update({ page: 1 });
                    applyManagersListView();
                  }}
                />
              </div>
            )}
          />

          <SignalTable
            embedded
            syncUrl={false}
            $filter={$relationshipManagersFilter}
            $view={$relationshipManagersView}
            headers={consts.TABLE_HEADERS}
            rows={rows}
            totalCount={$relationshipManagers.value.totalCount}
            currentPage={$relationshipManagersFilter.value.page}
            currentPageItemsCount={managers.length}
            itemsPerPageAmount={consts.resolveManagersPageLimit($relationshipManagersFilter.value.limit)}
            paginationTone="light"
            paginationLayout="portfolio"
            paginationEntityLabel="managers"
            paginationIncludeEntityInRange={false}
            paginationPageLimitStorageKey="managers-list"
            onPortfolioPageLimitChange={() => applyManagersListView()}
            onRowClick={(manager) => navigate(`/relationship-managers/${manager.id}`)}
            onHeaderClick={() => applyManagersListView()}
          />
        </PortfolioTableShell>
      </Container>

      <AddManagerModal />
      <EditManagerModal />
    </>
  );
};

export default Managers;