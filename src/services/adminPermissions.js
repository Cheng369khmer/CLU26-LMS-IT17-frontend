// src/services/adminPermissions.js
import api from './api';

// Always return the JSON body: { success, data: { modules, roles, workflows } }
function unwrap(res) {
  if (res && typeof res === 'object' && 'success' in res) return res;
  if (res?.data && typeof res.data === 'object' && 'success' in res.data) return res.data;
  return res;
}

export async function fetchPermissionMatrix() {
  return unwrap(await api.get('/admin/permissions'));
}

export async function savePermissionMatrix(payload) {
  return unwrap(await api.put('/admin/permissions', payload));
}