import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Dropdown } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faMoneyBillWave,
  faUserTie,
  faChartPie,
  faBell,
  faBars,
  faXmark,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons';
import { $global, $user, $organization, $borrowersFilter, $loansFilter } from '@src/signals';
import { logoutUser } from '@src/utils/auth.utils';
import NotificationBell from '@src/components/global/NotificationBell';
import AppBottomNav from '@src/components/global/Navigation/AppBottomNav';
import Search from '@src/components/global/Inputs/Search';
import { syncBorrowersListUrl } from '@src/components/views/Borrowers/_helpers/borrowers.events';
import {
  BORROWERS_LIST_FILTER_QUERY_KEY,
  LOANS_LIST_FILTER_QUERY_KEY,
} from '@src/utils/tableFilterUrlParams';

const clearStoredListFilterQuery = (key) => {
  try {
    window.localStorage.removeItem(key);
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileNavOpen]);

  if (!$global.value.isSignedIn) {
    return null;
  }

  const handleNavClick = (item) => {
    setMobileNavOpen(false);
    if (item.reset === 'borrowers') {
      clearStoredListFilterQuery(BORROWERS_LIST_FILTER_QUERY_KEY);
      $borrowersFilter.reset();
    } else if (item.reset === 'loans') {
      clearStoredListFilterQuery(LOANS_LIST_FILTER_QUERY_KEY);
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
  const isBorrowerDetailRoute = /^\/borrowers\/[^/]+/.test(location.pathname);
  const isLoanDetailRoute = /^\/loans\/[^/]+/.test(location.pathname);
  const isManagerDetailRoute = /^\/relationship-managers\/[^/]+/.test(location.pathname);
  const hideMobileDetailTopbar = isBorrowerDetailRoute || isLoanDetailRoute || isManagerDetailRoute;
  const initials = userInitials($user.value.name);

  const focusBorrowersMobileSearch = () => {
    const anchor = document.getElementById('borrowers-mobile-search');
    anchor?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    const input = anchor?.querySelector('input');
    input?.focus();
  };

  return (
    <div className={`app-shell${mobileNavOpen ? ' app-shell--nav-open' : ''}`}>
      <button
        type="button"
        className="app-sidebar-backdrop"
        aria-label="Close navigation menu"
        tabIndex={mobileNavOpen ? 0 : -1}
        onClick={() => setMobileNavOpen(false)}
      />
      <aside
        id="app-sidebar"
        className={`app-sidebar${mobileNavOpen ? ' app-sidebar--open' : ''}`}
      >
        <Link
          to="/borrowers"
          className="app-sidebar__brand"
          aria-label="Portfolio Watch home"
          onClick={() => setMobileNavOpen(false)}
        >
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
              onClick={() => setMobileNavOpen(false)}
              className={`app-sidebar__link ${location.pathname.startsWith('/onboarding') ? 'app-sidebar__link--active' : ''}`}
            >
              <span>Onboarding</span>
            </Link>
          )}
        </nav>
      </aside>

      <div className="app-main">
        <header
          className={`app-topbar${hideMobileDetailTopbar ? ' app-topbar--detail-mobile-hidden' : ''}`}
        >
          <div className="app-topbar__start d-flex align-items-center gap-8 min-w-0">
            <button
              type="button"
              className="app-topbar__menu-toggle"
              aria-expanded={mobileNavOpen}
              aria-controls="app-sidebar"
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              <FontAwesomeIcon icon={mobileNavOpen ? faXmark : faBars} />
              <span className="visually-hidden">
                {mobileNavOpen ? 'Close menu' : 'Open menu'}
              </span>
            </button>
            <Link to="/borrowers" className="app-topbar__brand-mobile" aria-label="Portfolio Watch home">
              <img src="/logo_dark.svg" alt="" className="app-topbar__brand-mobile-logo" />
            </Link>
          <div className="app-topbar__org-pill">
            <span className="app-topbar__org-dot" aria-hidden />
            <span className="app-topbar__org-name">{$organization.value.name || 'Portfolio Watch'}</span>
          </div>
          </div>
          <div className="app-topbar__actions d-flex align-items-center gap-2 flex-grow-1 justify-content-end">
            {isBorrowersList ? (
              <button
                type="button"
                className="app-topbar__icon-btn d-md-none"
                aria-label="Search borrowers"
                onClick={focusBorrowersMobileSearch}
              >
                <FontAwesomeIcon icon={faMagnifyingGlass} />
              </button>
            ) : null}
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
            <div className="app-topbar__utility-cluster d-flex align-items-center">
              <NotificationBell className="app-topbar__notification-bell" />
              <Dropdown align="end" className="app-account-dropdown app-topbar__account">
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
          </div>
        </header>
        <main className="app-content app-content--with-bottom-nav">
          {children}
        </main>
        <AppBottomNav />
      </div>
    </div>
  );
};

export default AppShell;