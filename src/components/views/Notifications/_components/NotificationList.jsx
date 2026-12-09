import NotificationRow from './NotificationRow';
import {
  groupNotificationsByDate,
  NOTIFICATION_DATE_GROUP_LABELS,
} from '../_helpers/notifications.helpers';

const NotificationList = ({ notifications, onNotificationNavigate, showMarkRead = true }) => {
  const groups = groupNotificationsByDate(notifications);
  const order = ['today', 'yesterday', 'earlier'];

  return (
    <div className="notifications-list">
      {order.map((key) => {
        const items = groups[key];
        if (!items?.length) return null;
        return (
          <section key={key} className="notifications-list__section">
            <h3 className="notifications-list__date-label">
              {NOTIFICATION_DATE_GROUP_LABELS[key]}
            </h3>
            {items.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onNavigate={onNotificationNavigate}
                showMarkRead={showMarkRead}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
};

export default NotificationList;