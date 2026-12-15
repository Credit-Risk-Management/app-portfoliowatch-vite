/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';
import PortfolioSlideOver from '@src/components/global/PortfolioSlideOver';
import PortfolioSlideOverFooterActions from '@src/components/global/PortfolioSlideOver/PortfolioSlideOverFooterActions';
import {
  $borrowersView,
  $borrowersForm,
  $borrowers,
  $relationshipManagers,
} from '@src/signals';
import { handleEditBorrower } from '../_helpers/borrowers.events';
import * as helpers from '../_helpers/borrowers.helpers';
import BorrowerEditSlideOverForm from './BorrowerEditSlideOverForm';

const EditBorrowerModal = () => {
  useEffect(() => {
    if ($borrowersView.value.showEditModal && $borrowers.value.selectedClient) {
      const client = $borrowers.value.selectedClient;
      $borrowersForm.update({
        ...client,
        relationshipManagerId: client.relationshipManager?.id || '',
      });
    }
  }, [$borrowersView.value.showEditModal]);

  const closeEdit = () => {
    $borrowersView.update({ showEditModal: false });
    $borrowersForm.reset();
  };

  const managerOptions = helpers.getManagerOptions($relationshipManagers.value?.list || []);

  return (
    <PortfolioSlideOver
      show={$borrowersView.value.showEditModal}
      onHide={closeEdit}
      title="Edit borrower"
      footer={(
        <PortfolioSlideOverFooterActions
          onCancel={closeEdit}
          onSubmit={handleEditBorrower}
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

export default EditBorrowerModal;