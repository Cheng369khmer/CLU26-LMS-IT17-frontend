<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { usePermissions } from '../../composables/usePermissions';

const { matrixState, loadPermissions, updatePermissions } = usePermissions();

const selectedWorkflow = ref('all');
const saving = ref(false);
const feedback = ref('');

const draftRoles = reactive({
  librarian: {},
  student: {},
});

function syncDraftFromState() {
  const src = matrixState.value?.roles || {};
  draftRoles.librarian = { ...(src.librarian || {}) };
  draftRoles.student = { ...(src.student || {}) };
}

watch(() => matrixState.value.roles, syncDraftFromState, { immediate: true, deep: true });

onMounted(async () => {
  await loadPermissions();
  syncDraftFromState();
});

const visibleModules = computed(() => {
  const modules = matrixState.value?.modules || [];
  if (selectedWorkflow.value === 'all') return modules;
  const keys = matrixState.value?.workflows?.[selectedWorkflow.value] || [];
  return modules.filter((m) => keys.includes(m.key));
});

function toggleCell(roleKey, moduleKey, checked) {
  if (roleKey === 'admin') return;
  draftRoles[roleKey][moduleKey] = Boolean(checked);
}

async function handleSave() {
  saving.value = true;
  feedback.value = '';
  try {
    await updatePermissions({
      librarian: { ...draftRoles.librarian },
      student: { ...draftRoles.student },
    });
    feedback.value = 'Saved permission matrix.';
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <section class="permission-card">
    <div class="permission-header">
      <div>
        <h3>Permission matrix</h3>
        <p>Review what each role can access. Changes apply to all users in that role.</p>
      </div>

      <div class="permission-actions">
        <select v-model="selectedWorkflow" aria-label="Select workflow">
          <option value="all">All Workflows</option>
          <option value="admin">Admin Work Flow</option>
          <option value="librarian">Librarian Work Flow</option>
          <option value="student">Student Work Flow</option>
        </select>

        <button type="button" :disabled="saving" @click="handleSave">
          {{ saving ? 'Saving...' : 'Save Permissions' }}
        </button>
      </div>
    </div>

    <p v-if="feedback" class="permission-feedback">{{ feedback }}</p>

    <table class="matrix-table">
      <thead>
        <tr>
          <th>MODULE</th>
          <th>ADMIN</th>
          <th>LIBRARIAN</th>
          <th>STUDENTS</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="mod in visibleModules" :key="mod.key">
          <td>{{ mod.label }}</td>
          <td><input type="checkbox" checked disabled /></td>
          <td>
            <input
              type="checkbox"
              :checked="Boolean(draftRoles.librarian[mod.key])"
              @change="toggleCell('librarian', mod.key, $event.target.checked)"
            />
          </td>
          <td>
            <input
              type="checkbox"
              :checked="Boolean(draftRoles.student[mod.key])"
              @change="toggleCell('student', mod.key, $event.target.checked)"
            />
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>