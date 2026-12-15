import { Form } from 'react-bootstrap';
import PortfolioSlideOver from '@src/components/global/PortfolioSlideOver';
import PortfolioSlideOverFooterActions from '@src/components/global/PortfolioSlideOver/PortfolioSlideOverFooterActions';
import {
  SLIDE_OVER_FIELD_CONTROL_CLASS,
  SLIDE_OVER_FIELD_LABEL_CLASS,
} from '@src/components/global/PortfolioSlideOver/portfolioSlideOverForm.consts';
import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import SelectInput from '@src/components/global/Inputs/SelectInput';
import { PW_FIELD_SELECT_CLASS } from '@src/consts/uiSurfaces';
import { $borrowersView, $borrowersForm, $relationshipManagers } from '@src/signals';
import { handleAddBorrower } from '../_helpers/borrowers.events';
import * as consts from '../_helpers/borrowers.consts';
import * as helpers from '../_helpers/borrowers.helpers';

const closeAddBorrower = () => {
  $borrowersView.update({ showAddModal: false });
  $borrowersForm.reset();
};

const managerOptions = () => helpers.getManagerOptions($relationshipManagers.value?.list || [])
  .filter((opt) => opt.value !== '');

const AddBorrowerModal = () => {
  const show = $borrowersView.value.showAddModal;
  const managerOpts = managerOptions();

  return (
    <PortfolioSlideOver
      show={show}
      onHide={closeAddBorrower}
      title="New borrower"
      subtitle="Fields marked * are required."
      footer={(
        <PortfolioSlideOverFooterActions
          onCancel={closeAddBorrower}
          onSubmit={handleAddBorrower}
          submitLabel="Add borrower"
        />
      )}
    >
      <Form className="portfolio-slide-over-form" onSubmit={(e) => e.preventDefault()}>
        <section className="portfolio-slide-over-form__section">
          <h3 className="portfolio-slide-over-form__section-label">Borrower</h3>
          <div className="portfolio-slide-over-form__fields">
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Borrower name *"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="text"
                name="name"
                signal={$borrowersForm}
                placeholder="SunVale Landscaping"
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
                notClearable
              />
            </div>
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
                placeholder="Leah McCormick"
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
                  placeholder="Round Rock"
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

        <section className="portfolio-slide-over-form__section">
          <h3 className="portfolio-slide-over-form__section-label">Assignment</h3>
          <div className="portfolio-slide-over-form__fields">
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Relationship manager</Form.Label>
              <SelectInput
                name="relationshipManagerId"
                signal={$borrowersForm}
                placeholder="Select a manager"
                options={managerOpts}
                value={managerOpts.find(
                  (opt) => opt.value === $borrowersForm.value.relationshipManagerId,
                )?.value}
                onChange={(option) => $borrowersForm.update({ relationshipManagerId: option?.value })}
                className={PW_FIELD_SELECT_CLASS}
                isPortal
                menuPlacement="auto"
                menuMaxHeight={240}
              />
            </div>
          </div>
        </section>
      </Form>
    </PortfolioSlideOver>
  );
};

export default AddBorrowerModal;