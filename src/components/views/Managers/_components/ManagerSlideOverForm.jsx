import { Form } from 'react-bootstrap';
import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import SelectInput from '@src/components/global/Inputs/SelectInput';
import { PW_FIELD_SELECT_CLASS } from '@src/consts/uiSurfaces';
import {
  SLIDE_OVER_FIELD_CONTROL_CLASS,
  SLIDE_OVER_FIELD_LABEL_CLASS,
} from '@src/components/global/PortfolioSlideOver/portfolioSlideOverForm.consts';
import { $relationshipManagersForm } from '@src/signals';
import * as consts from '../_helpers/managers.consts';

const ManagerSlideOverForm = ({ managerOptionsWithNone }) => (
  <Form className="portfolio-slide-over-form" onSubmit={(e) => e.preventDefault()}>
    <section className="portfolio-slide-over-form__section">
      <div className="portfolio-slide-over-form__fields">
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Name"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="text"
            name="name"
            signal={$relationshipManagersForm}
            placeholder="Enter manager name"
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Email"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="email"
            name="email"
            signal={$relationshipManagersForm}
            placeholder="manager@lendingbank.com"
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Phone"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="phone"
            name="phone"
            signal={$relationshipManagersForm}
            placeholder="555-100-0000"
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Position title"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="text"
            name="positionTitle"
            signal={$relationshipManagersForm}
            placeholder="e.g., Senior Relationship Manager"
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Office location"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="text"
            name="officeLocation"
            signal={$relationshipManagersForm}
            placeholder="e.g., New York Office"
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Reports to</Form.Label>
          <SelectInput
            name="managerId"
            signal={$relationshipManagersForm}
            options={managerOptionsWithNone}
            value={(managerOptionsWithNone.find(
              (opt) => opt.value === ($relationshipManagersForm.value.managerId || ''),
            ) || managerOptionsWithNone[0])?.value}
            onChange={(option) => $relationshipManagersForm.update({
              managerId: option?.value || null,
            })}
            className={PW_FIELD_SELECT_CLASS}
            isPortal
            menuPlacement="auto"
            menuMaxHeight={240}
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Status</Form.Label>
          <SelectInput
            name="isActive"
            signal={$relationshipManagersForm}
            options={consts.STATUS_OPTIONS}
            value={(consts.STATUS_OPTIONS.find(
              (opt) => opt.value === $relationshipManagersForm.value.isActive,
            ) || consts.STATUS_OPTIONS[0])?.value}
            onChange={(option) => $relationshipManagersForm.update({
              isActive: option?.value !== undefined ? option.value : true,
            })}
            className={PW_FIELD_SELECT_CLASS}
            isPortal
            menuPlacement="auto"
            menuMaxHeight={240}
          />
        </div>
      </div>
    </section>
  </Form>
);

export default ManagerSlideOverForm;