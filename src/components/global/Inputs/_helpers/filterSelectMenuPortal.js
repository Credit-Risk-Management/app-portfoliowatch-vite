import useWindowSize from '@src/utils/windowSize';

/** Matches Bootstrap `md` and mobile table comps. */
const MOBILE_TAB_BAR_BREAKPOINTS = new Set(['xs', 'sm']);

/**
 * React-select menus portaled to `document.body` close Bootstrap popovers (rootClose)
 * on touch devices before Apply. Keep the menu inside the popover on mobile.
 */
export const useFilterSelectMenuPortalTarget = () => {
  const { breakPoint } = useWindowSize();
  const isMobile = !breakPoint || MOBILE_TAB_BAR_BREAKPOINTS.has(breakPoint);
  return isMobile ? null : document.body;
};

export const filterSelectMenuPosition = (menuPortalTarget) => (
  menuPortalTarget ? 'fixed' : 'absolute'
);