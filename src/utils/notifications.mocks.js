const hoursAgo = (h) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const daysAgo = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000).toISOString();

/** Sample notifications for local UI when VITE_USE_STATIC_MOCKS=true and the API list is empty */
export const MOCK_NOTIFICATIONS = [
  {
    id: 'mock-n-1',
    type: 'FINANCIAL_EXTRACTION_COMPLETE',
    title: 'Financial documents processed',
    message: 'Extraction finished for Falcon Ridge Group. Review metrics on the Financials tab.',
    isRead: false,
    createdAt: hoursAgo(2),
    resourceType: 'BORROWER',
    resourceId: '278d394d-587e-44eb-b58c-6f94353b2c6a',
  },
  {
    id: 'mock-n-2',
    type: 'MENTION',
    title: 'justin@fyclabs.com mentioned you',
    message: '@[Pat Thompson](mock-user) please review the Falcon Ridge covenant package.',
    isRead: false,
    createdAt: hoursAgo(5),
    resourceType: 'LOAN',
    resourceId: '779c2a86-2cc9-47fe-938c-045b2db20b7c',
  },
  {
    id: 'mock-n-3',
    type: 'COMMENT',
    title: 'New activity on LN-0134',
    message: 'Meet with Steve. Growth is strong.',
    isRead: true,
    createdAt: daysAgo(1),
    resourceType: 'LOAN',
    resourceId: '779c2a86-2cc9-47fe-938c-045b2db20b7c',
  },
  {
    id: 'mock-n-4',
    type: 'FINANCIAL_EXTRACTION_COMPLETE',
    title: 'Financial documents processed',
    message: 'Extraction finished for Harborview LLC. Review metrics on the Financials tab.',
    isRead: true,
    createdAt: daysAgo(4),
    resourceType: 'BORROWER',
    resourceId: 'mock-borrower-harborview',
  },
];

export const filterMockNotifications = (filter = 'all') => {
  if (filter === 'unread') {
    return MOCK_NOTIFICATIONS.filter((n) => !n.isRead);
  }
  if (filter === 'read') {
    return MOCK_NOTIFICATIONS.filter((n) => n.isRead);
  }
  return [...MOCK_NOTIFICATIONS];
};

export const mockUnreadCount = () => MOCK_NOTIFICATIONS.filter((n) => !n.isRead).length;

export const useStaticNotificationMocks = () => import.meta.env.VITE_USE_STATIC_MOCKS === 'true';