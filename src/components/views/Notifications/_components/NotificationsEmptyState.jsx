import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-solid-svg-icons';

const NotificationsEmptyState = ({ filter }) => {
  const isFiltered = filter === 'unread' || filter === 'read';

  return (
    <div className="notifications-empty text-center">
      <FontAwesomeIcon icon={faBell} className="notifications-empty__icon" aria-hidden />
      <p className="notifications-empty__title mb-8">
        {isFiltered ? 'Nothing here' : "You're all caught up"}
      </p>
      <p className="notifications-empty__body mb-0">
        {filter === 'unread'
          ? 'You have no unread notifications.'
          : filter === 'read'
            ? 'You have no read notifications yet.'
            : 'New alerts about your borrowers will show up here.'}
      </p>
    </div>
  );
};

export default NotificationsEmptyState;