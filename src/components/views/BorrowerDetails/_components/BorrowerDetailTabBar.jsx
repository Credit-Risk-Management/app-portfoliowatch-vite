import useWindowSize from '@src/utils/windowSize';
import ScrollFadeOverflow from '@src/components/global/ScrollFadeOverflow';

/** Bootstrap `md` — matches `d-md-*` and `(max-width: 767.98px)` mobile comps. */
const MOBILE_TAB_BAR_BREAKPOINTS = new Set(['xs', 'sm']);

const BorrowerDetailTabBar = ({ children }) => {
  const { breakPoint } = useWindowSize();
  const isMobileTabBar = !breakPoint || MOBILE_TAB_BAR_BREAKPOINTS.has(breakPoint);

  if (isMobileTabBar) {
    return (
      <ScrollFadeOverflow className="borrower-detail-tabs-bar borrower-detail-tabs-bar--mobile-scroll scroll-fade-overflow--detail-tabs">
        {children}
      </ScrollFadeOverflow>
    );
  }

  return (
    <div className="borrower-detail-tabs-bar">
      {children}
    </div>
  );
};

export default BorrowerDetailTabBar;