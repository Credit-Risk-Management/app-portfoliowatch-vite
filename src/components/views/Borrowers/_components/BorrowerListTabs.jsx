import { Nav } from 'react-bootstrap';
import { syncBorrowersListUrl } from '../_helpers/borrowers.events';

export const BORROWER_LIST_SEGMENTS = {
  ALL: 'all',
  ATTENTION: 'attention',
  MATURING: 'maturing',
  MISSING_DOCS: 'missing_docs',
};

const segmentTabId = (segment) => `borrower-segment-${segment}`;

const BorrowerListTabs = ({
  activeSegment,
  counts = {},
  setSearchParams,
  onSegmentChange,
  compactSegments = false,
  className = '',
}) => {
  const tabs = [
    { segment: BORROWER_LIST_SEGMENTS.ALL, label: 'All', count: counts.all },
    { segment: BORROWER_LIST_SEGMENTS.ATTENTION, label: 'Needs attention', count: counts.attention },
    { segment: BORROWER_LIST_SEGMENTS.MATURING, label: 'Maturing soon', count: counts.maturing, disabled: true },
    { segment: BORROWER_LIST_SEGMENTS.MISSING_DOCS, label: 'Missing docs', count: counts.missingDocs },
  ].filter((tab) => !(compactSegments && tab.segment === BORROWER_LIST_SEGMENTS.MISSING_DOCS));

  const applySegment = (segment) => {
    if (segment === BORROWER_LIST_SEGMENTS.MATURING) return;

    const patch = { listSegment: segment, page: 1 };

    if (segment === BORROWER_LIST_SEGMENTS.ALL) {
      patch.quarterlyPackageComplete = '';
      patch.impactQuestionnaireComplete = '';
      patch.taxReturn2025Complete = '';
    } else if (segment === BORROWER_LIST_SEGMENTS.MISSING_DOCS) {
      patch.quarterlyPackageComplete = 'false';
      patch.impactQuestionnaireComplete = 'false';
      patch.taxReturn2025Complete = 'false';
    } else if (segment === BORROWER_LIST_SEGMENTS.ATTENTION) {
      patch.quarterlyPackageComplete = 'false';
      patch.impactQuestionnaireComplete = 'false';
      patch.taxReturn2025Complete = '';
    }

    syncBorrowersListUrl(setSearchParams, patch);
    onSegmentChange?.(segment);
  };

  return (
    <Nav variant="tabs" className={`borrower-list-tabs flex-nowrap border-0 ${className}`.trim()}>
      {tabs.map(({ segment, label, count, disabled }) => {
        const isActive = activeSegment === segment;
        return (
          <Nav.Item key={segment}>
            <Nav.Link
              id={segmentTabId(segment)}
              active={isActive}
              disabled={disabled}
              onClick={() => applySegment(segment)}
              className="borrower-list-tabs__link"
            >
              <span>{label}</span>
              {count !== undefined && count !== null && (
                <span className="borrower-list-tabs__count">{count}</span>
              )}
            </Nav.Link>
          </Nav.Item>
        );
      })}
    </Nav>
  );
};

export default BorrowerListTabs;