/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';
import PortfolioSlideOver from '@src/components/global/PortfolioSlideOver';
import PortfolioSlideOverFooterActions from '@src/components/global/PortfolioSlideOver/PortfolioSlideOverFooterActions';
import { $borrower } from '@src/consts/consts';
import { $borrowersForm, $relationshipManagers } from '@src/signals';
import { $borrowerDetailView } from '../_helpers/borrowerDetail.consts';
import { handleEditBorrowerDetail } from '../_helpers/borrowerDetail.events';
import { getManagerOptions } from '../_helpers/borrowerDetail.helpers';
import BorrowerEditSlideOverForm from '../../Borrowers/_components/BorrowerEditSlideOverForm';

const EditBorrowerDetailModal = () => {
  useEffect(() => {
    if ($borrowerDetailView.value.showEditBorrowerModal && $borrower.value?.borrower) {
      const { borrower } = $borrower.value;

      $borrowersForm.update({
        id: borrower.id || '',
        name: borrower.name || '',
        primaryContact: borrower.primaryContact || '',
        email: borrower.email || '',
        phoneNumber: borrower.phoneNumber || '',
        streetAddress: borrower.streetAddress || '',
        city: borrower.city || '',
        state: borrower.state || '',
        zipCode: borrower.zipCode || '',
        borrowerType: borrower.borrowerType || '',
        relationshipManagerId: borrower.relationshipManager?.id || '',
        notes: borrower.notes || '',
      });
    }
  }, [$borrowerDetailView.value.showEditBorrowerModal]);

  const handleClose = () => {
    $borrowerDetailView.update({ showEditBorrowerModal: false });
    $borrowersForm.reset();
  };

  const managerOptions = getManagerOptions($relationshipManagers.value?.list || []);

  return (
    <PortfolioSlideOver
      show={$borrowerDetailView.value.showEditBorrowerModal}
      onHide={handleClose}
      title="Edit borrower"
      footer={(
        <PortfolioSlideOverFooterActions
          onCancel={handleClose}
          onSubmit={handleEditBorrowerDetail}
          submitLabel="Save changes"
        />
      )}
    >
      <BorrowerEditSlideOverForm
        managerOptions={managerOptions}
        showAssignmentFields
        showNotes
      />
    </PortfolioSlideOver>
  );
};

export default EditBorrowerDetailModal;