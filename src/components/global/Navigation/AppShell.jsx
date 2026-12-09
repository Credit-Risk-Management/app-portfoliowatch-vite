import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Dropdown } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faMoneyBillWave,
  faUserTie,
  faChartPie,
  faBell,
} from '@fortawesome/free-solid-svg-icons';
import { $global, $user, $organization, $borrowersFilter, $loansFilter } from '@src/signals';
import { logoutUser } from '@src/utils/auth.utils';
import NotificationBell from '@src/components/global/NotificationBell';
import Search from '@src/components/global/Inputs/Search';
import { syncBorrowersListUrl } from '@src/components/views/Borrowers/_helpers/borrowers.events';

const clearStoredListFilterQuery = () => {
  try {
    window.localStorage.removeItem('filterQueryString');
  } catch {
    /* ignore */
  }
};

const NAV_ITEMS = [
  { path: '/borrowers', label: 'Borrowers', icon: faUsers, reset: 'borrowers' },
  { path: '/loans', label: 'Loans', icon: faMoneyBillWave, reset: 'loans' },
  { path: '/relationship-managers', label: 'Managers', icon: faUserTie },
  { path: '/reports', label: 'Reports', icon: faChartPie },
  { path: '/notifications', label: 'Notifications', icon: faBell },
];

const userInitials = (name) => {
  const parts = String(name || 'User').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const AppShell = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  if (!$global.value.isSignedIn) {
    return null;
  }

  const handleNavClick = (item) => {
    if (item.reset === 'borrowers') {
      clearStoredListFilterQuery();
      $borrowersFilter.reset();
    } else if (item.reset === 'loans') {
      clearStoredListFilterQuery();
      $loansFilter.reset();
    }
  };

  const isActivePath = (path) => {
    if (path === '/borrowers') {
      return location.pathname === '/borrowers' || location.pathname.startsWith('/borrowers/');
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  const handleLogout = async () => {
    const result = await logoutUser();
    if (result.success) {
      navigate('/login');
    }
  };

  const isBorrowersList = location.pathname === '/borrowers';
  const initials = userInitials($user.value.name);

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <Link to="/borrowers" className="app-sidebar__brand" aria-label="Portfolio Watch home">
          <img
            src="/logo_dark.svg"
            alt="Portfolio Watch"
            className="app-sidebar__logo"
          />
        </Link>
        <nav className="app-sidebar__nav" aria-label="Main">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => handleNavClick(item)}
              className={`app-sidebar__link ${isActivePath(item.path) ? 'app-sidebar__link--active' : ''}`}
            >
              <FontAwesomeIcon icon={item.icon} className="app-sidebar__link-icon" />
              <span>{item.label}</span>
            </Link>
          ))}
          {$user.value.isSuperAdmin && (
            <Link
              to="/onboarding"
              className={`app-sidebar__link ${location.pathname.startsWith('/onboarding') ? 'app-sidebar__link--active' : ''}`}
            >
              <span>Onboarding</span>
            </Link>
          )}
        </nav>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="app-topbar__org-pill">
            <span className="app-topbar__org-dot" aria-hidden />
            <span>{$organization.value.name || 'Portfolio Watch'}</span>
          </div>
          <div className="app-topbar__actions d-flex align-items-center gap-3 flex-grow-1 justify-content-end">
            {isBorrowersList ? (
              <div className="app-topbar__search d-none d-md-block">
                <Search
                  placeholder="Search borrowers, loans…"
                  value={$borrowersFilter.value.searchTerm}
                  onChange={() => syncBorrowersListUrl(setSearchParams, { page: 1 })}
                  onClear={() => syncBorrowersListUrl(setSearchParams, { page: 1 })}
                  signal={$borrowersFilter}
                  name="searchTerm"
                />
              </div>
            ) : null}
            <NotificationBell />
            <Dropdown align="end" className="app-account-dropdown">
              <Dropdown.Toggle
                variant="link"
                id="user-dropdown"
                className="app-account-dropdown__toggle"
              >
                <span className="app-topbar__avatar" aria-hidden>
                  {initials}
                </span>
              </Dropdown.Toggle>
              <Dropdown.Menu className="app-account-dropdown__menu">
                <div className="app-account-dropdown__header">
                  <span className="app-account-dropdown__avatar" aria-hidden>
                    {initials}
                  </span>
                  <div className="app-account-dropdown__meta min-w-0">
                    <div className="app-account-dropdown__name text-truncate">
                      {$user.value.name}
                    </div>
                    <div className="app-account-dropdown__email text-truncate">
                      {$user.value.email}
                    </div>
                  </div>
                </div>
                <Dropdown.Divider className="app-account-dropdown__divider" />
                <Dropdown.Item as={Link} to="/account" className="app-account-dropdown__item">
                  Account
                </Dropdown.Item>
                <Dropdown.Divider className="app-account-dropdown__divider" />
                <Dropdown.Item
                  onClick={handleLogout}
                  className="app-account-dropdown__item app-account-dropdown__logout"
                >
                  Log out
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </div>
        </header>
        <main className="app-content">
          {children}
        </main>
      </div>
    </div>
  );
};

export default AppShell;