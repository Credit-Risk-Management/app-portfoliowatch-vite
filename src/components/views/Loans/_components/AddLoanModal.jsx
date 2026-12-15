import { Form } from 'react-bootstrap';
import PortfolioSlideOver from '@src/components/global/PortfolioSlideOver';
import PortfolioSlideOverFooterActions from '@src/components/global/PortfolioSlideOver/PortfolioSlideOverFooterActions';
import {
  SLIDE_OVER_FIELD_CONTROL_CLASS,
  SLIDE_OVER_FIELD_LABEL_CLASS,
} from '@src/components/global/PortfolioSlideOver/portfolioSlideOverForm.consts';
import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import SelectInput from '@src/components/global/Inputs/SelectInput';
import AsyncSelectInput from '@src/components/global/Inputs/AsyncSelectInput';
import DatePicker from '@src/components/global/Inputs/DatePicker';
import { PW_FIELD_SELECT_CLASS } from '@src/consts/uiSurfaces';
import { $loansView, $loansForm, $relationshipManagers } from '@src/signals';
import { handleAddLoan } from '../_helpers/loans.events';
import * as consts from '../_helpers/loans.consts';
import * as helpers from '../_helpers/loans.helpers';
import { loadBorrowerPickerOptions } from '../_helpers/loans.resolvers';

const AddLoanModal = () => {
  const managers = $relationshipManagers.value?.list || [];
  const relationshipManagerOptions = helpers.getRelationshipManagerOptions(managers);

  const closeAdd = () => {
    $loansView.update({ showAddModal: false });
    $loansForm.reset();
  };

  return (
    <PortfolioSlideOver
      show={$loansView.value.showAddModal}
      onHide={closeAdd}
      title="Add loan"
      footer={(
        <PortfolioSlideOverFooterActions
          onCancel={closeAdd}
          onSubmit={handleAddLoan}
          submitLabel="Add loan"
        />
      )}
    >
      <Form className="portfolio-slide-over-form" onSubmit={(e) => e.preventDefault()}>
        <section className="portfolio-slide-over-form__section">
          <h3 className="portfolio-slide-over-form__section-label">Basic information</h3>
          <div className="portfolio-slide-over-form__fields">
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Loan number"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="text"
                name="loanNumber"
                signal={$loansForm}
                placeholder="Enter loan number"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Type of interest</Form.Label>
              <SelectInput
                name="typeOfInterest"
                signal={$loansForm}
                options={consts.INTEREST_TYPE_OPTIONS}
                value={consts.INTEREST_TYPE_OPTIONS.find(
                  (opt) => opt.value === $loansForm.value.typeOfInterest,
                )?.value}
                onChange={(option) => $loansForm.update({ typeOfInterest: option?.value })}
                className={PW_FIELD_SELECT_CLASS}
                isPortal
                menuPlacement="auto"
                menuMaxHeight={240}
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Borrower</Form.Label>
              <AsyncSelectInput
                inputId="loan-form-borrower"
                classNamePrefix="borrower-picker"
                className={PW_FIELD_SELECT_CLASS}
                loadOptions={(inputValue) => loadBorrowerPickerOptions(inputValue || '')}
                value={helpers.borrowerPickerValueFromForm(
                  $loansForm.value.borrowerId,
                  $loansForm.value.borrowerName,
                )}
                onChange={(opt) => helpers.handleBorrowerSelectChange(opt, $loansForm.update)}
                isPortal
                menuPlacement="auto"
                placeholder="Search by name or ID"
                noOptionsMessage={({ inputValue }) => (
                  inputValue?.trim()
                    ? 'No borrowers match — try another search or add one on the Borrowers page.'
                    : 'No borrowers found — add one on the Borrowers page first.'
                )}
              />
            </div>
          </div>
        </section>

        <section className="portfolio-slide-over-form__section">
          <h3 className="portfolio-slide-over-form__section-label">Loan details</h3>
          <div className="portfolio-slide-over-form__fields">
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Principal amount"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="principalAmount"
                signal={$loansForm}
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Payment amount"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="paymentAmount"
                signal={$loansForm}
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Current interest rate"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="currentInterestRate"
                signal={$loansForm}
                step="0.001"
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Loan origination date</Form.Label>
              <DatePicker name="loanOriginationDate" signal={$loansForm} />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Loan maturity date</Form.Label>
              <DatePicker name="loanMaturityDate" signal={$loansForm} />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Next rate adjustment date</Form.Label>
              <DatePicker name="nextRateAdjustmentDate" signal={$loansForm} />
            </div>
          </div>
        </section>

        <section className="portfolio-slide-over-form__section">
          <h3 className="portfolio-slide-over-form__section-label">Payment information</h3>
          <div className="portfolio-slide-over-form__fields">
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Next payment due date</Form.Label>
              <DatePicker name="nextPaymentDueDate" signal={$loansForm} />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Last payment received date</Form.Label>
              <DatePicker name="lastPaymentReceivedDate" signal={$loansForm} />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Last annual review</Form.Label>
              <DatePicker name="lastAnnualReview" signal={$loansForm} />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Last financial statement</Form.Label>
              <DatePicker name="lastFinancialStatement" signal={$loansForm} />
            </div>
          </div>
        </section>

        <section className="portfolio-slide-over-form__section">
          <h3 className="portfolio-slide-over-form__section-label">Financial metrics</h3>
          <div className="portfolio-slide-over-form__fields">
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Gross revenue"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="grossRevenue"
                signal={$loansForm}
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Net income"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="netIncome"
                signal={$loansForm}
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="EBITDA"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="ebitda"
                signal={$loansForm}
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Debt service"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="debtService"
                signal={$loansForm}
                step="0.01"
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Current ratio"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="currentRatio"
                signal={$loansForm}
                step="0.01"
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Liquidity"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="liquidity"
                signal={$loansForm}
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Retained earnings"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="number"
                name="retainedEarnings"
                signal={$loansForm}
                placeholder="0.00"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Override notes"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="text"
                name="financialMetricsOverrideNotes"
                signal={$loansForm}
                placeholder="Reason for manual entry or override"
              />
            </div>
          </div>
        </section>

        <section className="portfolio-slide-over-form__section">
          <h3 className="portfolio-slide-over-form__section-label">Additional information</h3>
          <div className="portfolio-slide-over-form__fields">
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Risk rating</Form.Label>
              <SelectInput
                name="currentRiskRating"
                signal={$loansForm}
                options={consts.LOAN_RISK_RATING_OPTIONS}
                value={consts.LOAN_RISK_RATING_OPTIONS.find(
                  (opt) => opt.value === $loansForm.value.currentRiskRating,
                )?.value}
                onChange={(option) => $loansForm.update({ currentRiskRating: option?.value })}
                className={PW_FIELD_SELECT_CLASS}
                isPortal
                menuPlacement="auto"
                menuMaxHeight={240}
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <Form.Label className={SLIDE_OVER_FIELD_LABEL_CLASS}>Relationship manager</Form.Label>
              <SelectInput
                name="relationshipManagerId"
                signal={$loansForm}
                options={relationshipManagerOptions}
                value={relationshipManagerOptions.find(
                  (opt) => opt.value === $loansForm.value.relationshipManagerId,
                )?.value}
                onChange={(option) => $loansForm.update({ relationshipManagerId: option?.value })}
                className={PW_FIELD_SELECT_CLASS}
                isPortal
                menuPlacement="auto"
                menuMaxHeight={240}
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="NAICS code"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="text"
                name="naics"
                signal={$loansForm}
                placeholder="Enter NAICS code"
              />
            </div>
            <div className="portfolio-slide-over-form__field">
              <UniversalInput
                label="Industry"
                labelClassName={SLIDE_OVER_FIELD_LABEL_CLASS}
                controlClassName={SLIDE_OVER_FIELD_CONTROL_CLASS}
                type="text"
                name="industry"
                signal={$loansForm}
                placeholder="Enter industry"
              />
            </div>
          </div>
        </section>
      </Form>
    </PortfolioSlideOver>
  );
};

export default AddLoanModal;