/* eslint-disable react/no-danger */
import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Container, Breadcrumb } from 'react-bootstrap';
import { $loan } from '@src/consts/consts';
import Loadable from '@src/components/global/Loadable';
import SignalSideNavContent from '@src/components/global/SignalSideNav/SignalSideNavContent';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import LoanDetailPageHeader from './_components/LoanDetailPageHeader';
import LoanSnapshotPanel from './_components/LoanSnapshotPanel';
import LoanDetailTabs from './_components/LoanDetailTabs';
import SubmitCollateralModal from './_components/SubmitCollateralModal';
import AddCreditMemoModal from './_components/AddCreditMemoModal';
import EditLoanModal from './_components/EditLoanModal';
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

  if (!$loan.value?.loan && !$loan.value?.isLoading) {
    return (
      <Container fluid className="portfolio-page portfolio-page--detail px-16 px-md-24 pb-16 pb-md-24">
        <Breadcrumb className="borrower-detail-breadcrumb mb-16">
          <Breadcrumb.Item linkAs={Link} linkProps={{ to: '/loans' }}>
            Loans
          </Breadcrumb.Item>
          <Breadcrumb.Item active>Not found</Breadcrumb.Item>
        </Breadcrumb>
        <h1 className="borrower-detail-header__name text-dark">Loan not found</h1>
      </Container>
    );
  }

  return (
    <Loadable signal={$loan} template="fullscreen">
      <Container fluid className="portfolio-page portfolio-page--detail px-16 px-md-24 pb-16 pb-md-24">
        <LoanDetailPageHeader />
        <LoanSnapshotPanel />

        <div className="borrower-detail-workspace borrower-detail-workspace--overview">
          <div className="borrower-detail-tabs-bar">
            <LoanDetailTabs navItems={tabs} />
          </div>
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

        <SubmitCollateralModal />
        <AddCreditMemoModal />
        <EditLoanModal />
      </Container>
    </Loadable>
  );
};

export default LoanDetail;