import { Col, Container, Form, Row } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { faFolderOpen, faPlus } from '@fortawesome/free-solid-svg-icons';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import PageHeader from '@src/components/global/PageHeader';
import SignalTable from '@src/components/global/SignalTable';
import ContextMenu from '@src/components/global/ContextMenu';
import SelectInput from '@src/components/global/Inputs/SelectInput';
import {
  $onboardingRuns,
  $onboardingSelectedTenant,
  $onboardingTenants,
  $onboardingTenantPick,
  $onboardingView,
  RUN_STATUS_BADGE,
  RUN_TABLE_HEADERS,
} from './_helpers/onboarding.consts';
import { loadOnboardingRunsPage } from './_helpers/onboarding.resolvers';
import { handleOnboardingRunListAction, handleTenantChange, openCreateModal, openOnboardingRun } from './_helpers/onboarding.events';
import CreateOnboardingRunModal from './_components/CreateOnboardingRunModal';
import OnboardingStatusBadge from './_components/OnboardingStatusBadge';

const Onboarding = () => {
  const navigate = useNavigate();

  useEffectAsync(async () => {
    await loadOnboardingRunsPage();
  }, []);

  const tenantOptions = [
    { value: '', label: 'Select tenant…' },
    ...($onboardingTenants.value || []).map(t => ({
      value: t.orgDb,
      label: t.displayName,
    })),
  ];

  const rows = ($onboardingRuns.value.list || []).map(run => ({
    name: run.name,
    status: () => (
      <OnboardingStatusBadge badgeMap={RUN_STATUS_BADGE} statusKey={run.status} />
    ),
    totalItems: run.totalItems,
    matchedItems: run.matchedItems,
    importedItems: run.importedItems,
    exceptionsCount: run.exceptionsCount ?? 0,
    actions: () => (
      <ContextMenu
        items={[
          { label: 'Open', icon: faFolderOpen, action: 'open' },
        ]}
        onItemClick={item => handleOnboardingRunListAction(navigate, run, item.action)}
      />
    ),
  }));

  return (
    <Container className="py-16 py-md-24">
      <PageHeader
        title="Borrower onboarding"
        actionButton
        actionButtonText="New run"
        actionButtonIcon={faPlus}
        onActionClick={openCreateModal}
      />
      <Row className="mb-16 align-items-end">
        <Col xs={12} md={6} lg={4}>
          <Form.Label className="text-light mb-8">Tenant</Form.Label>
          <SelectInput
            name="orgDb"
            signal={$onboardingTenantPick}
            options={tenantOptions}
            value={$onboardingTenantPick.value.orgDb}
            notClearable
            onChange={handleTenantChange}
          />
        </Col>
      </Row>
      {!$onboardingSelectedTenant.value.orgDb && (
        <p className="text-muted small mb-16">
          Choose a tenant to load runs and create imports.
        </p>
      )}
      <SignalTable
        embedded
        paginationTone="light"
        $view={$onboardingView}
        headers={RUN_TABLE_HEADERS}
        rows={rows}
        hasPagination={false}
        onRowClick={row => {
          const run = ($onboardingRuns.value.list || []).find(r => r.name === row.name);
          if (run) openOnboardingRun(navigate, run.id);
        }}
      />
      <CreateOnboardingRunModal />
    </Container>
  );
};

export default Onboarding;
