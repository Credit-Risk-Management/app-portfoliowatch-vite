import { $notifications, $notificationsView } from '@src/signals';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import NotificationList from './NotificationList';
import NotificationsEmptyState from './NotificationsEmptyState';

const NotificationsPanelBody = ({ onNotificationNavigate, showMarkRead = true }) => {
  const notificationsState = useFycSignalValue($notifications);
  const notificationsViewState = useFycSignalValue($notificationsView);
  const notifications = notificationsState.list || [];
  const isLoading = notificationsState.isLoading || false;
  const filter = notificationsViewState.filter || 'all';

  if (isLoading) {
    return (
      <div className="notifications-loading py-48 text-center text-muted">
        Loading notifications…
      </div>
    );
  }

  if (notifications.length === 0) {
    return <NotificationsEmptyState filter={filter} />;
  }

  return (
    <NotificationList
      notifications={notifications}
      onNotificationNavigate={onNotificationNavigate}
      showMarkRead={showMarkRead}
    />
  );
};

export default NotificationsPanelBody;