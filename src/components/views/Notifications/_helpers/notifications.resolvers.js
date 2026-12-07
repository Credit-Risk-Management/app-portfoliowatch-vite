import { $notifications } from '@src/signals';
import notificationsApi from '@src/api/notifications.api';
import { dangerAlert } from '@src/components/global/Alert/_helpers/alert.events';
import { PAGINATION_LIMIT } from './notifications.consts';
import {
  filterMockNotifications,
  mockUnreadCount,
  useStaticNotificationMocks,
} from '@src/utils/notifications.mocks';

let notificationsListFetchGeneration = 0;

const parseNotificationsList = (response) => {
  if (Array.isArray(response?.data)) {
    return response.data;
  }
  if (Array.isArray(response?.notifications)) {
    return response.notifications;
  }
  return [];
};

export const fetchNotifications = async (page = 1, filter = 'all') => {
  const generation = ++notificationsListFetchGeneration;
  $notifications.update({ isLoading: true });

  try {
    const isRead = filter === 'all' ? undefined : filter === 'read';
    const [listResponse, countResponse] = await Promise.all([
      notificationsApi.getAll({
        page,
        limit: PAGINATION_LIMIT,
        isRead,
      }),
      notificationsApi.getUnreadCount(),
    ]);

    if (generation !== notificationsListFetchGeneration) {
      return;
    }

    let list = parseNotificationsList(listResponse);
    let unreadCount = countResponse?.data?.count ?? $notifications.value.unreadCount ?? 0;
    let totalCount = listResponse.pagination?.total ?? list.length;

    if (list.length === 0 && useStaticNotificationMocks()) {
      list = filterMockNotifications(filter);
      unreadCount = mockUnreadCount();
      totalCount = list.length;
    }

    $notifications.update({
      list,
      totalCount,
      unreadCount,
      isLoading: false,
    });
  } catch (error) {
    if (generation !== notificationsListFetchGeneration) {
      return;
    }
    dangerAlert(error.message || 'Failed to fetch notifications');
    $notifications.update({ isLoading: false });
  }
};

export const markNotificationAsRead = async (notificationId) => {
  try {
    await notificationsApi.markAsRead(notificationId);

    // Update local state
    const patchRead = (items) => (items || []).map((n) => (n.id === notificationId ? { ...n, isRead: true } : n));
    $notifications.update({
      list: patchRead($notifications.value.list),
      bellPreview: patchRead($notifications.value.bellPreview),
      unreadCount: Math.max(0, $notifications.value.unreadCount - 1),
    });
  } catch (error) {
    dangerAlert(error.message || 'Failed to mark notification as read');
  }
};

export const markAllNotificationsAsRead = async () => {
  try {
    await notificationsApi.markAllAsRead();

    // Update local state
    $notifications.update({
      list: $notifications.value.list.map((n) => ({ ...n, isRead: true })),
      bellPreview: ($notifications.value.bellPreview || []).map((n) => ({ ...n, isRead: true })),
      unreadCount: 0,
    });
  } catch (error) {
    dangerAlert(error.message || 'Failed to mark all as read');
  }
};
