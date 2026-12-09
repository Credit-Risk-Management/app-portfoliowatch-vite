import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import '@src/scss/style.scss';
import NotFound from '@src/components/views/NotFound';
import Home from '@src/components/views/Home';
import Borrowers from '@src/components/views/Borrowers';
import GuarantorDetail from '@src/components/views/GuarantorDetails/GuarantorDetailContainer';
import BorrowerDetailsContainer from '@src/components/views/BorrowerDetails/BorrowerDetailsContainer';
import Loans from '@src/components/views/Loans';
import LoanDetail from '@src/components/views/Loans/LoanDetail';
import Reports from '@src/components/views/Reports';
import Managers from '@src/components/views/Managers';
import ManagerDetail from '@src/components/views/Managers/ManagerDetail';
import Notifications from '@src/components/views/Notifications';
import { Login, AcceptInvitation } from '@src/components/views/Auth';
import Account from '@src/components/views/Account';
import PublicFinancialUpload from '@src/components/views/PublicFinacialUpload/PublicFinancialUpload';
import PublicGuarantorFinancialUpload from '@src/components/views/PublicGuarantorFinancialUpload/PublicGuarantorFinancialUpload';
import PublicImpactQuestionnaire from '@src/components/views/PublicImpactQuestionnaire/PublicImpactQuestionnaire';
import PublicRoutes from '@src/components/global/PublicRoutes';
import PrivateRoutes from '@src/components/global/PrivateRoutes';
import SuperAdminRoute from '@src/components/global/SuperAdminRoute/SuperAdminRoute';
import Onboarding from '@src/components/views/Onboarding';
import OnboardingRunDetail from '@src/components/views/Onboarding/OnboardingRunDetail';
import { initAuthListener } from '@src/utils/auth.utils';
import AppWrapper from './components/global/AppWrapper';
import Alert from './components/global/Alert';

function App() {
  useEffect(() => {
    // Initialize Firebase auth listener
    const unsubscribe = initAuthListener();

    // Cleanup on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);

  return (
    <>
      <Alert />
      <Router>
        <Routes>
          <Route element={<AppWrapper />}>
            {/* Public auth routes */}
            <Route element={<PublicRoutes />}>
              <Route path="/upload-financials/:token" element={<PublicFinancialUpload />} />
              <Route path="/upload-guarantor-financials/:token" element={<PublicGuarantorFinancialUpload />} />
              <Route path="/impact-questionnaire/:token" element={<PublicImpactQuestionnaire />} />
              <Route path="/login" element={<Login />} />
              <Route path="/accept-invitation" element={<AcceptInvitation />} />
            </Route>

            {/* Redirect root to dashboard */}
            <Route path="/" element={<Navigate to="/borrowers" replace />} />
            <Route path="/dashboard" element={<Navigate to="/borrowers" replace />} />
            <Route path="/home" element={<Home />} />

            {/* Protected routes */}
            <Route element={<PrivateRoutes />}>
              <Route path="/loans" element={<Loans />} />
              <Route path="/loans/:loanId" element={<LoanDetail />} />
              <Route path="/borrowers" element={<Borrowers />} />
              <Route path="/borrowers/:borrowerId" element={<BorrowerDetailsContainer />} />
              <Route path="/guarantors/:guarantorId" element={<GuarantorDetail />} />
              {/* <Route path="/documents" element={<Documents />} /> */}
              <Route path="/reports" element={<Reports />} />
              <Route path="/relationship-managers" element={<Managers />} />
              <Route path="/relationship-managers/:managerId" element={<ManagerDetail />} />
              <Route path="/notifications" element={<Notifications />} />
              <Route path="/account" element={<Account />} />
              <Route path="/profile" element={<Navigate to="/account?tab=profile" replace />} />
              <Route path="/settings" element={<Navigate to="/account?tab=organization" replace />} />
              <Route
                path="/organization-settings"
                element={<Navigate to="/account?tab=organization" replace />}
              />
              <Route path="/users-settings" element={<Navigate to="/account?tab=users" replace />} />
              <Route element={<SuperAdminRoute />}>
                <Route path="/onboarding" element={<Onboarding />} />
                <Route path="/onboarding/:runId" element={<OnboardingRunDetail />} />
              </Route>
            </Route>

            {/* 404 catch-all */}
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
