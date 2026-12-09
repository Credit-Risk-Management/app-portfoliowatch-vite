import { Link } from 'react-router-dom';
import { Button } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import * as events from '../_helpers/notifications.events';
import {
  formatNotificationListTime,
  getNotificationIcon,
  getNotificationLink,
  getNotificationSubline,
} from '../_helpers/notifications.helpers';

const NotificationRow = ({ notification, onNavigate, showMarkRead = true }) => {
  const isUnread = !notification.isRead;
  const subline = getNotificationSubline(notification);
  const to = getNotificationLink(notification);

  return (
    <div
      className={`notifications-row${isUnread ? ' notifications-row--unread' : ''}`}
    >
      <div className="notifications-row__leading">
        {isUnread ? (
          <span className="notifications-row__dot" aria-hidden />
        ) : (
          <span className="notifications-row__dot notifications-row__dot--placeholder" aria-hidden />
        )}
        <span className="notifications-row__icon-tile" aria-hidden>
          <FontAwesomeIcon icon={getNotificationIcon(notification)} />
        </span>
      </div>

      <div className="notifications-row__main min-w-0 flex-grow-1">
        <Link
          to={to}
          className="notifications-row__title-link text-decoration-none"
          onClick={() => events.handleNotificationClick(notification, onNavigate)}
        >
          <div className={`notifications-row__title${isUnread ? ' notifications-row__title--unread' : ''}`}>
            {notification.title}
          </div>
        </Link>
        {subline ? (
          <div className="notifications-row__subline">
            {subline.kind === 'borrower' ? (
              <Link
                to={subline.to}
                className="notifications-row__borrower-link"
                onClick={() => events.handleNotificationClick(notification, onNavigate)}
              >
                {subline.name}
              </Link>
            ) : (
              <span>{subline.text}</span>
            )}
          </div>
        ) : null}
      </div>

      <div className="notifications-row__trailing text-end flex-shrink-0">
        {isUnread && showMarkRead ? (
          <Button
            type="button"
            variant="link"
            className="notifications-row__mark-read p-0"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              events.handleMarkAsRead(notification.id);
            }}
          >
            Mark as read
          </Button>
        ) : null}
        <div className="notifications-row__time">
          {formatNotificationListTime(notification.createdAt)}
        </div>
      </div>
    </div>
  );
};

export default NotificationRow;