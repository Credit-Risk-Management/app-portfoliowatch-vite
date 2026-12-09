export const ACCOUNT_TABS = {
  PROFILE: 'profile',
  ORGANIZATION: 'organization',
  USERS: 'users',
};

export const ACCOUNT_TAB_LABELS = {
  [ACCOUNT_TABS.PROFILE]: 'Profile',
  [ACCOUNT_TABS.ORGANIZATION]: 'Organization',
  [ACCOUNT_TABS.USERS]: 'Users',
};

export const resolveAccountTab = (tabParam, isAdmin) => {
  const tab = tabParam || ACCOUNT_TABS.PROFILE;
  if (tab === ACCOUNT_TABS.ORGANIZATION || tab === ACCOUNT_TABS.USERS) {
    return isAdmin ? tab : ACCOUNT_TABS.PROFILE;
  }
  return ACCOUNT_TABS.PROFILE;
};