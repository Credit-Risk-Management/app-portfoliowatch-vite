import { useState } from 'react';
import Select from 'react-select';
import FilterOutlineIcon from '@src/components/global/icons/FilterOutlineIcon';
import { Button, Form, OverlayTrigger, Popover } from 'react-bootstrap';
import { $loansFilter, $relationshipManagers } from '@src/signals';
import { reactSelectStyles } from '@src/components/global/Inputs/_helpers/reactSelectStyles';
import { PW_FIELD_SELECT_CLASS } from '@src/consts/uiSurfaces';
import { COMPLIANCE_FILTER_GROUPS } from '@src/components/views/Borrowers/_helpers/borrowers.consts';
import { getRelationshipManagerOptions } from '../_helpers/loans.helpers';
import {
  countLoansFacetFilters,
  draftFromLoansFilter,
} from '../_helpers/loansFilterUi.helpers';
import * as loansConsts from '../_helpers/loans.consts';
import {
  filterSelectMenuPosition,
  useFilterSelectMenuPortalTarget,
} from '@src/components/global/Inputs/_helpers/filterSelectMenuPortal';

const toggleDraftCompliance = (draft, filterKey, value) => {
  const current = draft?.[filterKey];
  return { ...draft, [filterKey]: current === value ? '' : value };
};

const LoansFilterPopover = () => {
  const [show, setShow] = useState(false);
  const [draft, setDraft] = useState(() => draftFromLoansFilter($loansFilter.value));
  const selectMenuPortalTarget = useFilterSelectMenuPortalTarget();
  const selectMenuPosition = filterSelectMenuPosition(selectMenuPortalTarget);

  const activeCount = countLoansFacetFilters($loansFilter.value);
  const managerOptions = getRelationshipManagerOptions(
    $relationshipManagers.value?.list || [],
  ).filter((o) => o.value !== '');

  const interestOptions = [
    { value: '', label: 'All types' },
    ...loansConsts.INTEREST_TYPE_OPTIONS,
  ];
  const watchOptions = [
    { value: '', label: 'All scores' },
    ...loansConsts.LOAN_RISK_RATING_OPTIONS.map((o) => ({
      value: o.value,
      label: o.label,
    })),
  ];

  const openPopover = () => {
    setDraft(draftFromLoansFilter($loansFilter.value));
    setShow(true);
  };

  const handleApply = () => {
    $loansFilter.update({
      ...draft,
      page: 1,
    });
    setShow(false);
  };

  const handleClearDraft = () => {
    setDraft(draftFromLoansFilter({}));
  };

  const popover = (
    <Popover
      id="loans-filter-popover"
      className="borrowers-filter-popover shadow-sm"
      onMouseDown={(event) => event.stopPropagation()}
    >
      <Popover.Body className="p-16">
        <div className="mb-12">
          <div className="small fw-semibold text-dark mb-6">Interest type</div>
          <Select
            options={interestOptions}
            value={interestOptions.find((o) => o.value === draft.interestType) || interestOptions[0]}
            onChange={(selected) => setDraft((prev) => ({
              ...prev,
              interestType: selected?.value || '',
            }))}
            styles={reactSelectStyles}
            className={PW_FIELD_SELECT_CLASS}
            isSearchable={false}
            menuPortalTarget={selectMenuPortalTarget}
            menuPosition={selectMenuPosition}
          />
        </div>
        <div className="mb-12">
          <div className="small fw-semibold text-dark mb-6">WATCH score</div>
          <Select
            options={watchOptions}
            value={watchOptions.find((o) => String(o.value) === String(draft.watchScore))
              || watchOptions[0]}
            onChange={(selected) => setDraft((prev) => ({
              ...prev,
              watchScore: selected?.value === '' ? '' : selected?.value,
            }))}
            styles={reactSelectStyles}
            className={PW_FIELD_SELECT_CLASS}
            isSearchable={false}
            menuPortalTarget={selectMenuPortalTarget}
            menuPosition={selectMenuPosition}
          />
        </div>
        <div className="mb-12">
          <div className="small fw-semibold text-dark mb-6">Relationship manager</div>
          <Select
            options={[{ value: '', label: 'All managers' }, ...managerOptions]}
            value={[{ value: '', label: 'All managers' }, ...managerOptions]
              .find((o) => o.value === draft.relationshipManager)
              || { value: '', label: 'All managers' }}
            onChange={(selected) => setDraft((prev) => ({
              ...prev,
              relationshipManager: selected?.value || '',
            }))}
            styles={reactSelectStyles}
            className={PW_FIELD_SELECT_CLASS}
            isSearchable
            menuPortalTarget={selectMenuPortalTarget}
            menuPosition={selectMenuPosition}
          />
        </div>
        <div className="mb-16">
          <div className="small fw-semibold text-dark mb-8">Compliance status</div>
          {COMPLIANCE_FILTER_GROUPS.map((group) => (
            <div key={group.key} className="mb-10">
              <div className="text-muted small mb-4">{group.label}</div>
              <div className="d-flex flex-wrap gap-8">
                {group.options.map((option) => (
                  <Form.Check
                    key={`${group.key}-${option.value}`}
                    type="checkbox"
                    id={`loans-filter-${group.key}-${option.value}`}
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
      rootClose={false}
      overlay={popover}
    >
      <Button
        type="button"
        variant="outline-secondary"
        className="portfolio-table-filter-btn pw-btn pw-btn--secondary d-inline-flex align-items-center gap-8"
        aria-label={activeCount > 0 ? `Filter (${activeCount} active)` : 'Filter'}
      >
        <FilterOutlineIcon />
        <span>Filter</span>
        {activeCount > 0 ? (
          <span className="portfolio-table-filter-btn__count" aria-hidden>
            {activeCount}
          </span>
        ) : null}
      </Button>
    </OverlayTrigger>
  );
};

export default LoansFilterPopover;