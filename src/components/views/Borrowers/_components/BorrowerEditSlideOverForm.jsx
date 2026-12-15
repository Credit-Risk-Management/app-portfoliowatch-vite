import { Form } from 'react-bootstrap';
import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import SelectInput from '@src/components/global/Inputs/SelectInput';
import { PW_FIELD_SELECT_CLASS } from '@src/consts/uiSurfaces';
import {
  SLIDE_OVER_FIELD_CONTROL_CLASS,
  SLIDE_OVER_FIELD_LABEL_CLASS,
} from '@src/components/global/PortfolioSlideOver/portfolioSlideOverForm.consts';
import { useFycSignalValue } from '@src/utils/useFycSignalValue';
import { $borrowersForm } from '@src/signals';
import * as consts from '../_helpers/borrowers.consts';

const BorrowerEditSlideOverForm = ({
  managerOptions,
  showAssignmentFields = true,
  showNotes = false,
}) => {
  const form = useFycSignalValue($borrowersForm);

  return (
  <Form className="portfolio-slide-over-form" onSubmit={(e) => e.preventDefault()}>
    <section className="portfolio-slide-over-form__section">
      <h3 className="portfolio-slide-over-form__section-label">Borrower</h3>
      <div className="portfolio-slide-over-form__static-field">
        <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Borrower name</Form.Label>
        <p className="portfolio-slide-over-form__static-value mb-0">
          {form.name || '—'}
        </p>
      </div>
    </section>

    <section className="portfolio-slide-over-form__section">
      <h3 className="portfolio-slide-over-form__section-label">Primary contact</h3>
      <div className="portfolio-slide-over-form__fields">
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Contact name"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="primarycontact"
            name="primaryContact"
            signal={$borrowersForm}
            placeholder="Abacus Capital Group Owner"
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Email"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="email"
            name="email"
            signal={$borrowersForm}
            placeholder="name@company.com"
          />
        </div>
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Phone"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="text"
            name="phoneNumber"
            signal={$borrowersForm}
            placeholder="(555) 123-4567"
          />
        </div>
      </div>
    </section>

    <section className="portfolio-slide-over-form__section">
      <h3 className="portfolio-slide-over-form__section-label">Address</h3>
      <div className="portfolio-slide-over-form__fields">
        <div className="portfolio-slide-over-form__field">
          <UniversalInput
            label="Street address"
            labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
            controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
            type="text"
            name="streetAddress"
            signal={$borrowersForm}
            placeholder="123 Main St"
          />
        </div>
        <div className="portfolio-slide-over-form__row portfolio-slide-over-form__row--city">
          <div className="portfolio-slide-over-form__field">
            <UniversalInput
              label="City"
              labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
              controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
              type="text"
              name="city"
              signal={$borrowersForm}
              placeholder="Dallas"
            />
          </div>
          <div className="portfolio-slide-over-form__field">
            <UniversalInput
              label="State"
              labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
              controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
              type="text"
              name="state"
              signal={$borrowersForm}
              placeholder="TX"
            />
          </div>
          <div className="portfolio-slide-over-form__field">
            <UniversalInput
              label="ZIP"
              labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
              controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
              type="text"
              name="zipCode"
              signal={$borrowersForm}
              placeholder="78664"
            />
          </div>
        </div>
      </div>
    </section>

    {showAssignmentFields ? (
      <section className="portfolio-slide-over-form__section">
        <h3 className="portfolio-slide-over-form__section-label">Assignment</h3>
        <div className="portfolio-slide-over-form__fields">
          <div className="portfolio-slide-over-form__field">
            <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Relationship manager</Form.Label>
            <SelectInput
              name="relationshipManagerId"
              signal={$borrowersForm}
              placeholder="Select a manager"
              options={managerOptions}
              value={managerOptions.find(
                (opt) => opt.value === $borrowersForm.value.relationshipManagerId,
              )?.value}
              onChange={(option) => $borrowersForm.update({ relationshipManagerId: option?.value })}
              className={PW_FIELD_SELECT_CLASS}
              isPortal
              menuPlacement="auto"
              menuMaxHeight={240}
            />
          </div>
          <div className="portfolio-slide-over-form__field">
            <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Borrower type</Form.Label>
            <SelectInput
              name="borrowerType"
              signal={$borrowersForm}
              options={consts.CLIENT_TYPE_OPTIONS}
              value={consts.CLIENT_TYPE_OPTIONS.find(
                (opt) => opt.value === $borrowersForm.value.borrowerType,
              )?.value}
              onChange={(option) => $borrowersForm.update({ borrowerType: option?.value })}
              className={PW_FIELD_SELECT_CLASS}
              isPortal
              menuPlacement="auto"
              menuMaxHeight={240}
            />
          </div>
        </div>
      </section>
    ) : null}

    {showNotes ? (
      <section className="portfolio-slide-over-form__section">
        <h3 className="portfolio-slide-over-form__section-label">Notes</h3>
        <div className="portfolio-slide-over-form__field">
          <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Internal notes</Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            className={SLIDE_OVER_FIELD_CONTROL_CLASS}
            value={form.notes || ''}
            onChange={(e) => $borrowersForm.update({ notes: e.target.value })}
            placeholder="Optional notes"
          />
        </div>
      </section>
    ) : null}
  </Form>
  );
};

export default BorrowerEditSlideOverForm;