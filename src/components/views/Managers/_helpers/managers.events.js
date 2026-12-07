import {
  $relationshipManagers,
  $relationshipManagersView,
  $relationshipManagersForm,
  $user,
} from '@src/signals';
import relationshipManagersApi from '@src/api/relationshipManagers.api';
import { fetchManagers as fetchManagersFromApi } from './managers.resolvers';

export { applyManagersListView, fetchManagers } from './managers.resolvers';

export const refreshManagersList = async () => {
  await fetchManagersFromApi({ isShowLoader: false });
};

// Fetch single manager by ID (for detail page)
export const fetchManagerById = async (managerId) => {
  try {
    const managerResponse = await relationshipManagersApi.getById(managerId);
    return managerResponse.data || managerResponse;
  } catch (error) {
    console.error('Error fetching manager:', error);
    return null;
  }
};

// Handle add manager
export const handleAddManager = async () => {
  try {
    const formData = $relationshipManagersForm.value;

    const newManager = {
      ...formData,
      managerId: formData.managerId || null, // Convert empty string to null
    };

    await relationshipManagersApi.create({
      ...newManager,
      organizationId: $user.value?.organizationId,
    });

    await refreshManagersList();

    $relationshipManagersView.update({ showAddModal: false });
    $relationshipManagersForm.reset();
  } catch (error) {
    // Error is already handled by the API client
  }
};

// Handle edit manager
export const handleEditManager = async (onSuccess) => {
  try {
    const formData = $relationshipManagersForm.value;

    const updatedManagerResponse = await relationshipManagersApi.update(formData.id, formData);
    const updatedManager = updatedManagerResponse.data || updatedManagerResponse;

    $relationshipManagers.update({ selectedManager: null });
    await refreshManagersList();
    $relationshipManagersView.update({ showEditModal: false });
    $relationshipManagersForm.reset();

    // Call success callback if provided (for detail page refresh)
    if (onSuccess) {
      onSuccess(updatedManager);
    }
  } catch (error) {
    // Error is already handled by the API client
  }
};
