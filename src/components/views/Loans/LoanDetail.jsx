/* eslint-disable react/no-danger */
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { $loan } from '@src/consts/consts';
import SignalSideNavContent from '@src/components/global/SignalSideNav/SignalSideNavContent';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import BorrowerDetailTabBar from '@src/components/views/BorrowerDetails/_components/BorrowerDetailTabBar';
import LoanDetailPageHeader from './_components/LoanDetailPageHeader';
import LoanSnapshotPanel from './_components/LoanSnapshotPanel';
import LoanDetailTabs from './_components/LoanDetailTabs';
import SubmitCollateralModal from './_components/SubmitCollateralModal';
import AddCreditMemoModal from './_components/AddCreditMemoModal';
import EditLoanModal from './_components/EditLoanModal';
import Loader from '@src/components/global/Loader';
import {
  LoanOverviewTab,
  LoanCovenantsTab,
  LoanCashFlowTab,
  LoanGuarantorsTab,
  LoanCollateralTab,
  LoanIndustryTab,
  LoanCommentsTab,
} from './_components/LoanDetailTabs/index';
import { $loanDetailView } from './_helpers/loans.consts';
import { fetchLoanDetail, resetLoanRouteState } from './_helpers/loans.resolvers';
import './_components/LoanDetailOverview.scss';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';

const LoanDetail = () => {
  const { loanId } = useParams();
  const { loan, isLoading } = useFycSignalValue($loan);
  const loanDetailView = useFycSignalValue($loanDetailView);
  const loanDetailRefreshKey = loanDetailView.refreshKey;
  const isOverview = loanDetailView?.activeKey === 'overview';
  const tabs = [
    { key: 'overview', title: 'Overview', component: <LoanOverviewTab /> },
    { key: 'covenants', title: 'Covenants', component: <LoanCovenantsTab /> },
    { key: 'cashFlow', title: 'Cash flow', component: <LoanCashFlowTab /> },
    { key: 'guarantors', title: 'Guarantors', component: <LoanGuarantorsTab /> },
    { key: 'collateral', title: 'Collateral', component: <LoanCollateralTab /> },
    { key: 'industry', title: 'Industry', component: <LoanIndustryTab /> },
    { key: 'comments', title: 'Comments', component: <LoanCommentsTab loanId={loanId} /> },
  ];

  useEffect(() => () => {
    resetLoanRouteState();
  }, [loanId]);

  useEffectAsync(async () => {
    if (loanId) {
      const { fetchOptions } = $loanDetailView.value;
      await fetchLoanDetail(loanId, fetchOptions);
      if (fetchOptions && Object.keys(fetchOptions).length > 0) {
        $loanDetailView.update({ fetchOptions: {} });
      }
    }
  }, [loanId, loanDetailRefreshKey]);

  if (!loan && !isLoading) {
    return (
      <Container fluid className="portfolio-page portfolio-page--detail px-16 px-md-24 pb-16 pb-md-24">
        <LoanDetailPageHeader loanId={loanId} />
        <h1 className="borrower-detail-header__name text-dark mt-16">Loan not found</h1>
      </Container>
    );
  }

  return (
    <Container fluid className="portfolio-page portfolio-page--detail loan-detail-page px-16 px-md-24 pb-16 pb-md-24">
      <LoanDetailPageHeader loanId={loanId} />

      {isLoading && !loan ? (
        <Loader message="Loading loan…" className="py-32 text-center" />
      ) : null}

      {loan ? (
        <>
          <LoanSnapshotPanel />

          <div className="borrower-detail-workspace borrower-detail-workspace--overview borrower-detail-workspace--mobile-tabs">
            <BorrowerDetailTabBar>
              <LoanDetailTabs navItems={tabs} />
            </BorrowerDetailTabBar>
            {isOverview ? (
              <div className="borrower-detail-tabs__content borrower-detail-tabs__content--overview">
                <SignalSideNavContent $view={$loanDetailView} navItems={tabs} />
              </div>
            ) : (
              <div className="borrower-detail-tabs__content borrower-detail-tabs__content--canvas">
                <SignalSideNavContent $view={$loanDetailView} navItems={tabs} />
              </div>
            )}
          </div>
        </>
      ) : null}

      <SubmitCollateralModal />
      <AddCreditMemoModal />
      <EditLoanModal />
    </Container>
  );
};

export default LoanDetail;