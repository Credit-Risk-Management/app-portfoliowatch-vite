import { useEffect, useMemo, useRef } from 'react';
import { Nav } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $loanDetailView } from '../_helpers/loans.consts';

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

const LoanDetailTabs = ({ navItems, queryParamKey = 'tab' }) => {
  const { activeKey } = useFycSignalValue($loanDetailView);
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
    if (!urlParamValue) return;

    const foundItem = findItemByKey(navItems, urlParamValue);
    if (foundItem && urlParamValue !== $loanDetailView.value.activeKey) {
      isUpdatingFromUrlRef.current = true;
      $loanDetailView.update({ activeKey: urlParamValue });
    }
  }, [urlParamValue, navItems]);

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
    $loanDetailView.update({ activeKey: key });
    isUpdatingUrlRef.current = true;
    const next = new URLSearchParams(searchParams);
    next.set(queryParamKey, key);
    setSearchParams(next, { replace: true });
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
              id={`loan-detail-tab-${key}`}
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

export default LoanDetailTabs;