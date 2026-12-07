import { useState } from 'react';
import Select from 'react-select';
import FilterOutlineIcon from '@src/components/global/icons/FilterOutlineIcon';
import { Button, Form, OverlayTrigger, Popover } from 'react-bootstrap';
import { $borrowersFilter } from '@src/signals';
import { reactSelectStyles } from '@src/components/global/Inputs/_helpers/reactSelectStyles';
import * as consts from '../_helpers/borrowers.consts';
import {
  countBorrowerFacetFilters,
  draftFromBorrowersFilter,
} from '../_helpers/borrowersFilterUi.helpers';
import { syncBorrowersListUrl } from '../_helpers/borrowers.events';
import { PW_FIELD_SELECT_CLASS } from '@src/consts/uiSurfaces';

const toggleDraftCompliance = (draft, filterKey, value) => {
  const current = draft?.[filterKey];
  return { ...draft, [filterKey]: current === value ? '' : value };
};

const BorrowersFilterPopover = ({ setSearchParams, relationshipManagerOptions }) => {
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState(() => draftFromBorrowersFilter($borrowersFilter.value));

  const activeCount = countBorrowerFacetFilters($borrowersFilter.value);
  const typeOptions = consts.CLIENT_TYPE_OPTIONS;
  const managerOptions = relationshipManagerOptions.filter((o) => o.value !== '');

  const openPopover = () => {
    setDraft(draftFromBorrowersFilter($borrowersFilter.value));
    setShow(true);
  };

  const handleApply = () => {
    syncBorrowersListUrl(setSearchParams, {
      borrowerType: draft.borrowerType,
      relationshipManager: draft.relationshipManager,
      quarterlyPackageComplete: draft.quarterlyPackageComplete,
      impactQuestionnaireComplete: draft.impactQuestionnaireComplete,
      taxReturn2025Complete: draft.taxReturn2025Complete,
      page: 1,
    });
    setShow(false);
  };

  const handleClearDraft = () => {
    setDraft({
      borrowerType: [],
      relationshipManager: [],
      quarterlyPackageComplete: '',
      impactQuestionnaireComplete: '',
      taxReturn2025Complete: '',
    });
  };

  const popover = (
    <Popover id="borrowers-filter-popover" className="borrowers-filter-popover shadow-sm">
      <Popover.Body className="p-16">
        <div className="mb-12">
          <div className="small fw-semibold text-dark mb-6">Borrower type</div>
          <Select
            isMulti
            options={typeOptions}
            value={typeOptions.filter((option) => draft.borrowerType.includes(option.value))}
            onChange={(selected) => setDraft((prev) => ({
              ...prev,
              borrowerType: selected?.map((option) => option.value) || [],
            }))}
            styles={reactSelectStyles}
            className={PW_FIELD_SELECT_CLASS}
            placeholder="All types"
            menuPortalTarget={document.body}
            menuPosition="fixed"
          />
        </div>
        <div className="mb-12">
          <div className="small fw-semibold text-dark mb-6">Relationship manager</div>
          <Select
            isMulti
            options={managerOptions}
            value={managerOptions.filter((option) => draft.relationshipManager.includes(option.value))}
            onChange={(selected) => setDraft((prev) => ({
              ...prev,
              relationshipManager: selected?.map((option) => option.value) || [],
            }))}
            styles={reactSelectStyles}
            className={PW_FIELD_SELECT_CLASS}
            placeholder="All managers"
            menuPortalTarget={document.body}
            menuPosition="fixed"
          />
        </div>
        <div className="mb-16">
          <div className="small fw-semibold text-dark mb-8">Compliance status</div>
          {consts.COMPLIANCE_FILTER_GROUPS.map((group) => (
            <div key={group.key} className="mb-10">
              <div className="text-muted small mb-4">{group.label}</div>
              <div className="d-flex flex-wrap gap-8">
                {group.options.map((option) => (
                  <Form.Check
                    key={`${group.key}-${option.value}`}
                    type="checkbox"
                    id={`borrowers-filter-${group.key}-${option.value}`}
                    label={option.label}
                    className="borrowers-filter-popover__check"
                    checked={draft?.[group.key] === option.value}
                    onChange={() => setDraft((prev) => toggleDraftCompliance(prev, group.key, option.value))}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="d-flex justify-content-between align-items-center gap-8">
          <Button variant="link" className="p-0 text-muted" onClick={handleClearDraft}>
            Clear all
          </Button>
          <Button type="button" variant="primary" className="pw-btn pw-btn--primary" onClick={handleApply}>
            Apply
          </Button>
        </div>
      </Popover.Body>
    </Popover>
  );

  return (
    <OverlayTrigger
      trigger="click"
      placement="bottom-end"
      show={show}
      onToggle={(next) => {
        if (next) openPopover();
        else setShow(false);
      }}
      rootClose
      overlay={popover}
    >
      <Button
        type="button"
        variant="link"
        className="borrower-list-toolbar-btn borrowers-filter-trigger"
        aria-label={activeCount > 0 ? `Filter (${activeCount} active)` : 'Filter'}
      >
        <FilterOutlineIcon />
        {activeCount > 0 ? (
          <span className="borrowers-filter-trigger__count" aria-hidden>
            {activeCount}
          </span>
        ) : null}
      </Button>
    </OverlayTrigger>
  );
};

export default BorrowersFilterPopover;