import { useEffect } from 'react';
import PortfolioSlideOver from '@src/components/global/PortfolioSlideOver';
import PortfolioSlideOverFooterActions from '@src/components/global/PortfolioSlideOver/PortfolioSlideOverFooterActions';
import { $relationshipManagersView, $relationshipManagersForm, $relationshipManagers } from '@src/signals';
import { handleEditManager } from '../_helpers/managers.events';
import * as helpers from '../_helpers/managers.helpers';
import ManagerSlideOverForm from './ManagerSlideOverForm';

const normalizeManagerForm = (manager) => {
  if (!manager) return {};
  return {
    id: manager.id,
    userId: manager.userId || manager.user_id || '',
    name: manager.name || '',
    email: manager.email || '',
    phone: manager.phone || '',
    officeLocation: manager.officeLocation || manager.office_location || '',
    positionTitle: manager.positionTitle || manager.position_title || '',
    managerId: manager.managerId ?? manager.manager_id ?? null,
    isActive: manager.isActive ?? manager.is_active ?? true,
  };
};

const EditManagerModal = ({ onEditSuccess }) => {
  useEffect(() => {
    if ($relationshipManagersView.value.showEditModal && $relationshipManagers.value.selectedManager) {
      $relationshipManagersForm.update(
        normalizeManagerForm($relationshipManagers.value.selectedManager),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [$relationshipManagersView.value.showEditModal]);

  const closeEdit = () => {
    $relationshipManagersView.update({ showEditModal: false });
    $relationshipManagersForm.reset();
  };

  const managers = $relationshipManagers.value?.allList?.length
    ? $relationshipManagers.value.allList
    : ($relationshipManagers.value?.list || []);
  const managerOptionsWithNone = helpers.getManagerOptionsWithNone(
    managers,
    $relationshipManagersForm.value.id,
  );

  return (
    <PortfolioSlideOver
      show={$relationshipManagersView.value.showEditModal}
      onHide={closeEdit}
      title="Edit manager"
      footer={(
        <PortfolioSlideOverFooterActions
          onCancel={closeEdit}
          onSubmit={() => handleEditManager(onEditSuccess)}
          submitLabel="Save changes"
        />
      )}
    >
      <ManagerSlideOverForm managerOptionsWithNone={managerOptionsWithNone} />
    </PortfolioSlideOver>
  );
};

export default EditManagerModal;