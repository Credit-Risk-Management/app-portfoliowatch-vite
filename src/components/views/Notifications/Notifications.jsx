import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { Container, Button } from 'react-bootstrap';
import { $notifications, $notificationsView } from '@src/signals';
import {
  PortfolioTableShell,
  PortfolioTableTabsBar,
} from '@src/components/global/PortfolioTableShell';
import NotificationListTabs from './_components/NotificationListTabs';
import NotificationList from './_components/NotificationList';
import NotificationsEmptyState from './_components/NotificationsEmptyState';
import * as resolvers from './_helpers/notifications.resolvers';
import * as events from './_helpers/notifications.events';
import './Notifications.scss';

const Notifications = () => {
  const filter = $notificationsView.value.filter || 'all';
  const notifications = $notifications.value.list || [];
  const unreadCount = $notifications.value.unreadCount || 0;
  const isLoading = $notifications.value.isLoading || false;

  useEffectAsync(async () => {
    await resolvers.fetchNotifications(1, $notificationsView.value.filter || 'all');
  }, [$notificationsView.value.filter]);

  return (
    <Container fluid className="portfolio-page notifications-page px-16 px-md-24 pb-16 pb-md-24">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-8 mb-12">
        <h4 className="text-dark mb-0">Notifications</h4>
        <Button
          type="button"
          variant="outline-secondary"
          className="pw-btn pw-btn--secondary"
          disabled={unreadCount === 0}
          onClick={events.handleMarkAllAsRead}
        >
          Mark all as read
        </Button>
      </div>

      <PortfolioTableShell className="notifications-card">
        <PortfolioTableTabsBar
          className="notifications-card__tabs-bar"
          leading={(
            <NotificationListTabs activeFilter={filter} unreadCount={unreadCount} />
          )}
        />

        <div className="notifications-card__body">
          {isLoading ? (
            <div className="notifications-loading py-48 text-center text-muted">
              Loading notifications…
            </div>
          ) : notifications.length === 0 ? (
            <NotificationsEmptyState filter={filter} />
          ) : (
            <NotificationList notifications={notifications} />
          )}
        </div>
      </PortfolioTableShell>
    </Container>
  );
};

export default Notifications;