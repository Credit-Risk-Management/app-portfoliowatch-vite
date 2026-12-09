import { formatDashboardRelativeTime, formatTimeAgo } from '@src/utils/formatRelativeTime';
import { getNotificationLink } from '@src/utils/notifications.utils';
import {
  faAt,
  faBell,
  faFileLines,
  faCommentDots,
} from '@fortawesome/free-solid-svg-icons';

export { formatTimeAgo, getNotificationLink };

const stripMentionMarkup = (text) => {
  if (!text) return '';
  return String(text)
    .replace(/@\[([^\]]+)\]\([^)]*\)/g, '@$1')
    .replace(/\s+/g, ' ')
    .trim();
};

/** Borrower name + link when notification is tied to a borrower. */
export const resolveBorrowerFromNotification = (notification) => {
  if (!notification) return null;

  const extractionMatch = (notification.message || '').match(/Extraction finished for ([^.]+)\./i);
  if (notification.resourceType === 'BORROWER' && notification.resourceId) {
    const name = extractionMatch?.[1]?.trim() || 'Borrower';
    return { name, to: `/borrowers/${notification.resourceId}` };
  }

  return null;
};

/** Muted subline: borrower link preferred, else plain message excerpt. */
export const getNotificationSubline = (notification) => {
  const borrower = resolveBorrowerFromNotification(notification);
  if (borrower) {
    return { kind: 'borrower', ...borrower };
  }

  const plain = stripMentionMarkup(notification.message);
  if (plain) {
    return { kind: 'text', text: plain };
  }

  return null;
};

export const getNotificationIcon = (notification) => {
  const type = notification?.type || '';
  if (type === 'MENTION') return faAt;
  if (type === 'FINANCIAL_EXTRACTION_COMPLETE') return faFileLines;
  if (type === 'COMMENT') return faCommentDots;
  return faBell;
};

export const formatNotificationListTime = (createdAt) => formatDashboardRelativeTime(createdAt);

const startOfLocalDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const groupNotificationsByDate = (notifications = []) => {
  const now = new Date();
  const todayStart = startOfLocalDay(now);
  const yesterdayStart = new Date(todayStart);
  yesterdayStart.setDate(yesterdayStart.getDate() - 1);

  const groups = {
    today: [],
    yesterday: [],
    earlier: [],
  };

  notifications.forEach((n) => {
    const created = new Date(n.createdAt);
    if (Number.isNaN(created.getTime())) {
      groups.earlier.push(n);
      return;
    }
    const day = startOfLocalDay(created);
    if (day.getTime() >= todayStart.getTime()) {
      groups.today.push(n);
    } else if (day.getTime() >= yesterdayStart.getTime()) {
      groups.yesterday.push(n);
    } else {
      groups.earlier.push(n);
    }
  });

  return groups;
};

export const NOTIFICATION_DATE_GROUP_LABELS = {
  today: 'Today',
  yesterday: 'Yesterday',
  earlier: 'Earlier this week',
};