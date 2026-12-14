import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Offcanvas, Button, Badge } from 'react-bootstrap';
import { useEffectAsync } from '@fyclabs/tools-fyc-react/utils';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faBell } from '@fortawesome/free-regular-svg-icons';
import { faXmark } from '@fortawesome/free-solid-svg-icons';
import { $notifications, $notificationsView } from '@src/signals';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import NotificationListTabs from '@src/components/views/Notifications/_components/NotificationListTabs';
import NotificationsPanelBody from '@src/components/views/Notifications/_components/NotificationsPanelBody';
import * as pageEvents from '@src/components/views/Notifications/_helpers/notifications.events';
import * as pageResolvers from '@src/components/views/Notifications/_helpers/notifications.resolvers';
import '@src/components/views/Notifications/Notifications.scss';
import * as consts from './_helpers/notificationBell.consts';
import * as helpers from './_helpers/notificationBell.helpers';
import * as resolvers from './_helpers/notificationBell.resolvers';
import './NotificationBell.scss';

const NotificationBell = ({ className = '' }) => {
  const [show, setShow] = useState(false);
  const pollIntervalRef = useRef(null);

  useEffect(() => {
    resolvers.refreshBellState();

    pollIntervalRef.current = setInterval(
      resolvers.refreshBellState,
      consts.POLL_INTERVAL_MS,
    );

    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

  const notificationsState = useFycSignalValue($notifications);
  const notificationsViewState = useFycSignalValue($notificationsView);
  const filter = notificationsViewState.filter || 'all';

  useEffectAsync(async () => {
    if (!show) return;
    await pageResolvers.fetchNotifications(1, filter);
  }, [show, filter]);

  const unreadCount = notificationsState.unreadCount || 0;

  const closePanel = () => setShow(false);

  const handleMarkAllRead = async () => {
    await pageEvents.handleMarkAllAsRead();
    await resolvers.refreshBellState();
  };

  return (
    <>
      <button
        type="button"
        id="notification-dropdown"
        className={`notification-bell-toggle text-dark border-0 bg-transparent ${className}`.trim()}
        aria-label="Notifications"
        aria-expanded={show}
        onClick={() => setShow(true)}
      >
        <span className="notification-bell-icon-wrap">
          <FontAwesomeIcon icon={faBell} />
          {unreadCount > 0 && (
            <Badge
              bg="danger"
              pill
              className="notification-bell-badge"
            >
              {helpers.formatBadgeCount(unreadCount, consts.MAX_BADGE_COUNT)}
            </Badge>
          )}
        </span>
      </button>

      <Offcanvas
        show={show}
        onHide={closePanel}
        placement="end"
        scroll
        className="notification-drawer"
        backdropClassName="notification-drawer-backdrop"
      >
        <Offcanvas.Header className="notification-drawer__header">
          <Offcanvas.Title className="notification-drawer__title">
            Notifications
          </Offcanvas.Title>
          <div className="notification-drawer__header-actions">
            <Button
              type="button"
              variant="link"
              className="notification-drawer__mark-all p-0"
              disabled={unreadCount === 0}
              onClick={handleMarkAllRead}
            >
              Mark all read
            </Button>
            <Button
              type="button"
              variant="link"
              className="notification-drawer__close p-0"
              aria-label="Close notifications"
              onClick={closePanel}
            >
              <FontAwesomeIcon icon={faXmark} />
            </Button>
          </div>
        </Offcanvas.Header>

        <div className="notification-drawer__tabs borrower-list-tabs-bar">
          <div className="flex-grow-1">
            <NotificationListTabs activeFilter={filter} unreadCount={unreadCount} />
          </div>
        </div>

        <Offcanvas.Body className="notification-drawer__body p-0">
          <NotificationsPanelBody
            onNotificationNavigate={closePanel}
            showMarkRead={false}
          />
        </Offcanvas.Body>

        <div className="notification-drawer__footer">
          <Link
            to="/notifications"
            className="notification-drawer__view-all"
            onClick={closePanel}
          >
            View all notifications →
          </Link>
        </div>
      </Offcanvas>
    </>
  );
};

export default NotificationBell;