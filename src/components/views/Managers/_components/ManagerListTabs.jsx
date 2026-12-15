import { Nav } from 'react-bootstrap';
import { $relationshipManagersFilter } from '@src/signals';
import { MANAGER_LIST_SEGMENTS } from '../_helpers/managers.consts';
import { applyManagersListView } from '../_helpers/managers.resolvers';

const ManagerListTabs = ({ activeSegment, counts = {}, className = '' }) => {
  const tabs = [
    { segment: MANAGER_LIST_SEGMENTS.ACTIVE, label: 'Active', count: counts.active },
    { segment: MANAGER_LIST_SEGMENTS.INACTIVE, label: 'Inactive', count: counts.inactive },
    { segment: MANAGER_LIST_SEGMENTS.ALL, label: 'All', count: counts.all },
  ];

  const applySegment = (segment) => {
    $relationshipManagersFilter.update({ statusSegment: segment, page: 1 });
    applyManagersListView();
  };

  return (
    <Nav variant="tabs" className={`borrower-list-tabs flex-nowrap border-0 ${className}`.trim()}>
      {tabs.map(({ segment, label, count }) => {
        const isActive = activeSegment === segment;
        return (
          <Nav.Item key={segment}>
            <Nav.Link
              active={isActive}
              onClick={() => applySegment(segment)}
              className="borrower-list-tabs__link"
            >
              <span>{label}</span>
              {count !== undefined && count !== null ? (
                <span className="borrower-list-tabs__count">{count}</span>
              ) : null}
            </Nav.Link>
          </Nav.Item>
        );
      })}
    </Nav>
  );
};

export default ManagerListTabs;