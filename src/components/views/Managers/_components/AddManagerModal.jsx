import PortfolioSlideOver from '@src/components/global/PortfolioSlideOver';
import PortfolioSlideOverFooterActions from '@src/components/global/PortfolioSlideOver/PortfolioSlideOverFooterActions';
import { $relationshipManagersView, $relationshipManagersForm, $relationshipManagers } from '@src/signals';
import { handleAddManager } from '../_helpers/managers.events';
import * as helpers from '../_helpers/managers.helpers';
import ManagerSlideOverForm from './ManagerSlideOverForm';

const AddManagerModal = () => {
  const closeAdd = () => {
    $relationshipManagersView.update({ showAddModal: false });
    $relationshipManagersForm.reset();
  };

  const managers = $relationshipManagers.value?.allList?.length
    ? $relationshipManagers.value.allList
    : ($relationshipManagers.value?.list || []);
  const managerOptionsWithNone = helpers.getManagerOptionsWithNone(managers);

  return (
    <PortfolioSlideOver
      show={$relationshipManagersView.value.showAddModal}
      onHide={closeAdd}
      title="Add manager"
      footer={(
        <PortfolioSlideOverFooterActions
          onCancel={closeAdd}
          onSubmit={handleAddManager}
          submitLabel="Add manager"
        />
      )}
    >
      <ManagerSlideOverForm managerOptionsWithNone={managerOptionsWithNone} />
    </PortfolioSlideOver>
  );
};

export default AddManagerModal;