import { Nav } from 'react-bootstrap';
import * as events from '../_helpers/notifications.events';

const NotificationListTabs = ({ activeFilter, unreadCount }) => {
  const tabs = [
    { key: 'all', label: 'All' },
    { key: 'unread', label: 'Unread', count: unreadCount },
    { key: 'read', label: 'Read' },
  ];

  return (
    <Nav variant="tabs" className="borrower-list-tabs flex-nowrap border-0">
      {tabs.map(({ key, label, count }) => (
        <Nav.Item key={key}>
          <Nav.Link
            active={activeFilter === key}
            onClick={() => events.handleFilterChange(key)}
            className="borrower-list-tabs__link"
          >
            <span>{label}</span>
            {key === 'unread' ? (
              <span className="borrower-list-tabs__count">{count ?? 0}</span>
            ) : null}
          </Nav.Link>
        </Nav.Item>
      ))}
    </Nav>
  );
};

export default NotificationListTabs;