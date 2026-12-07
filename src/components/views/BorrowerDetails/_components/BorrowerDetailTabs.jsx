import { useEffect, useMemo, useRef } from 'react';
import { Nav } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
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
  const { activeKey } = $borrowerDetailView.value;
  const [searchParams, setSearchParams] = useSearchParams();
  const isUpdatingFromUrlRef = useRef(false);
  const isUpdatingUrlRef = useRef(false);

  const urlParamValue = useMemo(
    () => searchParams.get(queryParamKey),
    [searchParams, queryParamKey],
  );

  useEffect(() => {
    if (isUpdatingUrlRef.current) {
      isUpdatingUrlRef.current = false;
      return;
    }

    const normalizedUrlTab = normalizeTabKey(urlParamValue);
    if (normalizedUrlTab && normalizedUrlTab !== activeKey) {
      const foundItem = findItemByKey(navItems, normalizedUrlTab);
      if (foundItem) {
        isUpdatingFromUrlRef.current = true;
        $borrowerDetailView.update({ activeKey: normalizedUrlTab });
      }
    }
  }, [urlParamValue, activeKey, navItems]);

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
    $borrowerDetailView.update({ activeKey: key });
  };

  return (
    <Nav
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
              onClick={() => setActiveKey(key)}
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