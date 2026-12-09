import { useMemo } from 'react';
import { Container, Nav, Button } from 'react-bootstrap';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { $user } from '@src/signals';
import { logoutUser } from '@src/utils/auth.utils';
import OrganizationInfoTab from '@src/components/views/Settings/_components/OrganizationInfoTab';
import UsersInvitationsTab from '@src/components/views/Settings/_components/UsersInvitationsTab';
import InviteUserModal from '@src/components/views/Settings/_components/InviteUserModal';
import AccountProfileTab from './_components/AccountProfileTab';
import { ACCOUNT_TABS, ACCOUNT_TAB_LABELS, resolveAccountTab } from './_helpers/account.consts';
import './Account.scss';

const Account = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const isAdmin = $user.value.role === 'ADMIN';

  const handleLogout = async () => {
    const result = await logoutUser();
    if (result?.success !== false) {
      navigate('/login');
    }
  };
  const activeTab = useMemo(
    () => resolveAccountTab(searchParams.get('tab'), isAdmin),
    [searchParams, isAdmin],
  );

  const setTab = (tab) => {
    setSearchParams({ tab }, { replace: true });
  };

  const tabs = [ACCOUNT_TABS.PROFILE];
  if (isAdmin) {
    tabs.push(ACCOUNT_TABS.ORGANIZATION, ACCOUNT_TABS.USERS);
  }

  return (
    <>
      <Container fluid className="portfolio-page account-page px-16 px-md-24 py-16 py-md-24">
        <div className="borrower-detail-workspace borrower-detail-workspace--overview account-workspace">
          <div className="account-page__top-row">
            <div className="borrower-detail-tabs-bar account-page__tabs-bar">
              <Nav
                variant="tabs"
                className="borrower-detail-tabs borrower-list-tabs flex-nowrap border-0"
                role="tablist"
              >
                {tabs.map((tab) => {
                  const isActive = activeTab === tab;
                  return (
                    <Nav.Item key={tab}>
                      <Nav.Link
                        id={`account-tab-${tab}`}
                        role="tab"
                        aria-selected={isActive}
                        active={isActive}
                        onClick={() => setTab(tab)}
                        className="borrower-detail-tabs__link"
                      >
                        {ACCOUNT_TAB_LABELS[tab]}
                      </Nav.Link>
                    </Nav.Item>
                  );
                })}
              </Nav>
            </div>
            <Button
              type="button"
              variant="light"
              className="pw-btn pw-btn--secondary account-page__logout-btn"
              onClick={handleLogout}
            >
              Log out
            </Button>
          </div>

          <div className="borrower-detail-tabs__content borrower-detail-tabs__content--overview account-workspace__content">
            {activeTab === ACCOUNT_TABS.PROFILE && <AccountProfileTab />}
            {activeTab === ACCOUNT_TABS.ORGANIZATION && isAdmin && <OrganizationInfoTab />}
            {activeTab === ACCOUNT_TABS.USERS && isAdmin && <UsersInvitationsTab />}
          </div>
        </div>
      </Container>
      <InviteUserModal />
    </>
  );
};

export default Account;