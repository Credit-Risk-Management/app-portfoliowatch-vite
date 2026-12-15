import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { Container } from 'react-bootstrap';
import SignalSideNavContent from '@src/components/global/SignalSideNav/SignalSideNavContent';
import BorrowerDetailTabs from './_components/BorrowerDetailTabs';
import BorrowerDetailPageHeader from './_components/BorrowerDetailPageHeader';
import { $borrower } from '@src/consts/consts';
import { $global } from '@src/signals';
import SubmitFinancialsModal from '@src/components/views/BorrowerDetails/_components/SubmitFinancialsModal';
import ImpactQuestionnaireModal from '@src/components/views/BorrowerDetails/_components/ImpactQuestionnaireModal/ImpactQuestionnaireModal';
import DeleteBorrowerDocumentModal from '@src/components/views/Borrowers/_components/DeleteBorrowerDocumentModal';
import DeleteBorrowerFinancialModal from '@src/components/views/BorrowerDetails/_components/DeleteBorrowerFinancialModal';
import ExtractFinancialsModal from '@src/components/views/BorrowerDetails/_components/ExtractFinancialsModal';
import RerunCalculationsModal from '@src/components/views/BorrowerDetails/_components/RerunCalculationsModal';
import NoPriorExtractionModal from '@src/components/views/BorrowerDetails/_components/NoPriorExtractionModal';
import CreatePublicUploadLinkModal from '@src/components/views/BorrowerDetails/_components/CreatePublicUploadLinkModal/CreatePublicUploadLinkModal';
import CreateQuarterlyPublicUploadLinkModal from '@src/components/views/BorrowerDetails/_components/CreateQuarterlyPublicUploadLinkModal/CreateQuarterlyPublicUploadLinkModal';
import DeleteGuarantorConfirmModal from '@src/components/views/GuarantorDetails/_components/DeleteGuarantorConfirmModal';
import { $borrowerDetailView } from './_helpers/borrowerDetail.consts';
import {
  BorrowerOverviewTab,
  BorrowerTriggersTab,
  BorrowerLoansTab,
  BorrowerFinancialsTab,
  BorrowerDocumentsTab,
  BorrowerDebtServiceTab,
  BorrowerGuarantorsTab,
} from './_components/TabContent';
import { fetchBorrowerDetail, resetBorrowerRouteState } from './_helpers/borrowerDetail.resolvers';
import EditBorrowerDetailModal from './_components/EditBorrowerDetailModal';
import AddEditGuarantorModal from './_components/TabContent/BorrowerGuarantorsTab/_components/AddEditGuarantorModal';
import BorrowerSnapshotPanel from './_components/BorrowerSnapshotPanel';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import BorrowerDetailTabBar from './_components/BorrowerDetailTabBar';
import Loader from '@src/components/global/Loader';

const tabs = [
  {
    key: 'overview',
    title: 'Overview',
    component: <BorrowerOverviewTab />,
  },
  {
    key: 'loans',
    title: 'Loans',
    component: <BorrowerLoansTab />,
  },
  {
    key: 'triggers',
    title: 'Triggers',
    component: <BorrowerTriggersTab />,
  },
  {
    key: 'financials',
    title: 'Financials',
    component: <BorrowerFinancialsTab />,
  },
  {
    key: 'debtService',
    title: 'Debt service',
    component: <BorrowerDebtServiceTab />,
  },
  {
    key: 'guarantors',
    title: 'Guarantors',
    component: <BorrowerGuarantorsTab />,
  },
  {
    key: 'documents',
    title: 'Documents',
    component: <BorrowerDocumentsTab />,
  },
];

export function BorrowerDetailsContainer() {
  const { borrowerId } = useParams();
  const { borrower, isLoading } = useFycSignalValue($borrower);

  useEffect(() => () => {
    resetBorrowerRouteState();
  }, [borrowerId]);

  const { isSignedIn } = useFycSignalValue($global);

  useEffectAsync(async () => {
    if (borrowerId && isSignedIn) {
      await fetchBorrowerDetail(borrowerId);
    }
  }, [borrowerId, isSignedIn]);

  const { activeKey } = useFycSignalValue($borrowerDetailView);
  const isOverview = activeKey === 'overview';

  return (
    <Container fluid className="portfolio-page portfolio-page--detail borrower-detail-page px-16 px-md-24 pb-16 pb-md-24">
      <BorrowerDetailPageHeader borrowerId={borrowerId} />

      {isLoading && !borrower ? (
        <Loader message="Loading borrower…" className="py-32 text-center" />
      ) : null}

      {borrower ? (
        <>
          <BorrowerSnapshotPanel />

          <div
            className="borrower-detail-workspace borrower-detail-workspace--overview borrower-detail-workspace--mobile-tabs"
          >
            <BorrowerDetailTabBar>
              <BorrowerDetailTabs navItems={tabs} />
            </BorrowerDetailTabBar>
            {isOverview ? (
              <div className="borrower-detail-tabs__content borrower-detail-tabs__content--overview">
                <SignalSideNavContent
                  $view={$borrowerDetailView}
                  navItems={tabs}
                />
              </div>
            ) : (
              <div className="borrower-detail-tabs__content borrower-detail-tabs__content--canvas">
                <SignalSideNavContent
                  $view={$borrowerDetailView}
                  navItems={tabs}
                />
              </div>
            )}
          </div>
        </>
      ) : null}

      {!borrower && !isLoading ? (
        <h1 className="borrower-detail-header__name text-dark mt-16">Borrower not found</h1>
      ) : null}

      <SubmitFinancialsModal />
      <ImpactQuestionnaireModal />
      <DeleteBorrowerFinancialModal />
      <ExtractFinancialsModal />
      <RerunCalculationsModal />
      <NoPriorExtractionModal />
      <CreatePublicUploadLinkModal />
      <CreateQuarterlyPublicUploadLinkModal />

      <EditBorrowerDetailModal />

      <AddEditGuarantorModal />
      <DeleteGuarantorConfirmModal />

      <DeleteBorrowerDocumentModal />
    </Container>
  );
}

export default BorrowerDetailsContainer;