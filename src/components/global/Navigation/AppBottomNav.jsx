import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faUsers,
  faMoneyBillWave,
  faUserTie,
  faChartPie,
  faBell,
} from '@fortawesome/free-solid-svg-icons';

const NAV_ITEMS = [
  { path: '/borrowers', label: 'Borrowers', icon: faUsers, match: (pathname) => pathname === '/borrowers' || pathname.startsWith('/borrowers/') },
  { path: '/loans', label: 'Loans', icon: faMoneyBillWave, match: (pathname) => pathname === '/loans' || pathname.startsWith('/loans/') },
  { path: '/relationship-managers', label: 'Managers', icon: faUserTie, match: (pathname) => pathname.startsWith('/relationship-managers') },
  { path: '/reports', label: 'Reports', icon: faChartPie, match: (pathname) => pathname.startsWith('/reports') },
  { path: '/notifications', label: 'Alerts', icon: faBell, match: (pathname) => pathname.startsWith('/notifications') },
];

const AppBottomNav = () => {
  const location = useLocation();

  return (
    <nav className="app-bottom-nav" aria-label="Primary">
      {NAV_ITEMS.map((item) => {
        const active = item.match(location.pathname);
        return (
          <Link
            key={item.path}
            to={item.path}
            className={`app-bottom-nav__link${active ? ' app-bottom-nav__link--active' : ''}`}
          >
            <FontAwesomeIcon icon={item.icon} className="app-bottom-nav__icon" />
            <span className="app-bottom-nav__label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default AppBottomNav;