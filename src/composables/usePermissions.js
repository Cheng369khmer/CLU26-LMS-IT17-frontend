import { ref } from 'vue';
import { fetchPermissionMatrix, savePermissionMatrix } from '../services/adminPermissions';

const matrixState = ref({
  modules: [],
  roles: {
    admin: {},
    librarian: {},
    student: {},
  },
  workflows: {
    admin: ['user_management', 'roles_permissions', 'announcements', 'system_settings'],
    librarian: ['catalog_inventory', 'borrowing_returns', 'browse_library', 'reports_analytics'],
    student: ['browse_library'],
  },
});

export function usePermissions() {
  async function loadPermissions() {
    const res = await fetchPermissionMatrix();
    if (res?.data) {
      matrixState.value = res.data;
    }
    return matrixState.value;
  }

  async function updatePermissions(rolesPayload) {
    const res = await savePermissionMatrix({ roles: rolesPayload });
    if (res?.data) {
      matrixState.value = res.data;
    }
    return matrixState.value;
  }

  function canRoleAccess(roleKey, moduleKey) {
    if (roleKey === 'admin') return true;
    return Boolean(matrixState.value?.roles?.[roleKey]?.[moduleKey]);
  }

  return {
    matrixState,
    loadPermissions,
    updatePermissions,
    canRoleAccess,
  };
}