import { useEffect, useMemo, useRef } from 'react';
import { Nav } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $borrowerDetailView } from '../_helpers/borrowerDetail.consts';

const TAB_QUERY_ALIASES = {
  details: 'overview',
};

const normalizeTabKey = (key) => TAB_QUERY_ALIASES[key] || key;

const findItemByKey = (items, key) => {
  for (const item of items) {
    if (item.key === key) return item;
    if (item.children) {
      const found = findItemByKey(item.children, key);
      if (found) return found;
    }
  }
  return null;
};

const BorrowerDetailTabs = ({
  navItems,
  queryParamKey = 'tab',
}) => {
  const { activeKey } = useFycSignalValue($borrowerDetailView);
  const [searchParams, setSearchParams] = useSearchParams();
  const isUpdatingFromUrlRef = useRef(false);
  const isUpdatingUrlRef = useRef(false);

  const urlParamValue = useMemo(
    () => searchParams.get(queryParamKey),
    [searchParams, queryParamKey],
  );

  // URL → signal only when the query changes (back/forward, deep link). Do not depend on
  // `activeKey` or a tab click is overwritten by the stale `?tab=` value before Effect 2 runs.
  useEffect(() => {
    if (isUpdatingUrlRef.current) {
      isUpdatingUrlRef.current = false;
      return;
    }

    const normalizedUrlTab = normalizeTabKey(urlParamValue);
    if (!normalizedUrlTab) return;

    const foundItem = findItemByKey(navItems, normalizedUrlTab);
    if (foundItem && normalizedUrlTab !== $borrowerDetailView.value.activeKey) {
      isUpdatingFromUrlRef.current = true;
      $borrowerDetailView.update({ activeKey: normalizedUrlTab });
    }
  }, [urlParamValue, navItems]);

  const navRef = useRef(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && !window.matchMedia('(max-width: 767.98px)').matches) {
      return;
    }
    const tabEl = document.getElementById(`borrower-detail-tab-${activeKey}`);
    const scrollEl = navRef.current?.closest('.scroll-fade-overflow__scroll');
    if (!tabEl || !scrollEl) return;

    const scrollRect = scrollEl.getBoundingClientRect();
    const tabRect = tabEl.getBoundingClientRect();
    const outOfView = tabRect.left < scrollRect.left + 8 || tabRect.right > scrollRect.right - 8;
    if (outOfView) {
      tabEl.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
    }
  }, [activeKey]);

  useEffect(() => {
    if (isUpdatingFromUrlRef.current) {
      isUpdatingFromUrlRef.current = false;
      return;
    }

    if (urlParamValue !== activeKey) {
      isUpdatingUrlRef.current = true;
      const next = new URLSearchParams(searchParams);
      next.set(queryParamKey, activeKey);
      setSearchParams(next, { replace: true });
    }
  }, [activeKey, urlParamValue, queryParamKey, searchParams, setSearchParams]);

  const setActiveKey = (key) => {
    if (key === activeKey) return;
    $borrowerDetailView.update({ activeKey: key });
    isUpdatingUrlRef.current = true;
    const next = new URLSearchParams(searchParams);
    next.set(queryParamKey, key);
    setSearchParams(next, { replace: true });
  };

  return (
    <Nav
      ref={navRef}
      variant="tabs"
      className="borrower-detail-tabs borrower-list-tabs flex-nowrap border-0"
      role="tablist"
    >
      {navItems.map(({ key, title }) => {
        const isActive = activeKey === key;
        return (
          <Nav.Item key={key}>
            <Nav.Link
              id={`borrower-detail-tab-${key}`}
              role="tab"
              aria-selected={isActive}
              active={isActive}
              onClick={(event) => {
                event.preventDefault();
                setActiveKey(key);
              }}
              className="borrower-detail-tabs__link"
            >
              {title}
            </Nav.Link>
          </Nav.Item>
        );
      })}
    </Nav>
  );
};

export default BorrowerDetailTabs;