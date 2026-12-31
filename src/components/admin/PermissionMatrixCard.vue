<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue';
import api from '../../services/api';
import { usePermissions } from '../../composables/usePermissions';

const { matrixState, loadPermissions, updatePermissions } = usePermissions();

const selected = ref('librarian');
const counts = ref({});
const finePerDay = ref(null);
const roles = [
  { key: 'admin', id: 1, label: 'Admin', note: 'Daily administration' },
  { key: 'librarian', id: 2, label: 'Librarian', note: 'Library operations' },
  { key: 'student', id: 3, label: 'Students', note: 'Browse and borrow' },
];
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
  try {
    counts.value = (await api.get('/admin/permissions')).data.counts || {};
    const settings = (await api.get('/admin/settings')).data;
    finePerDay.value = settings.find((x) => x.setting_key === 'fine_per_day')?.setting_value ?? null;
  } catch {
    // The matrix still works without the summary numbers.
  }
});

const modules = computed(() => matrixState.value?.modules || []);

function cancel() {
  syncDraftFromState();
  feedback.value = '';
}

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
  } catch (e) {
    feedback.value = e.message;
  } finally {
    saving.value = false;
  }
}
</script>

<template>
  <div class="rp">
    <header><h2>Roles &amp; Permissions</h2><p>Manage access across your library administration team.</p></header>

    <div class="cards">
      <button v-for="r in roles" :key="r.key" type="button" :aria-pressed="selected === r.key" @click="selected = r.key">
        <span>{{ r.label }}</span><b>{{ (counts[r.id] || 0).toLocaleString() }}</b><small>{{ r.note }}</small>
      </button>
    </div>

    <section class="card">
      <h3>Permission matrix</h3>
      <p>Review what each role can access. Changes apply to all users in that role.</p>
      <div class="scroll">
        <table>
          <thead><tr><th>Module</th><th v-for="r in roles" :key="r.key" :class="{ on: selected === r.key }">{{ r.label }}</th></tr></thead>
          <tbody>
            <tr v-for="mod in modules" :key="mod.key">
              <td>{{ mod.label }}</td>
              <td v-for="r in roles" :key="r.key" :class="{ on: selected === r.key }">
                <input
                  type="checkbox"
                  :aria-label="`${r.label}: ${mod.label}`"
                  :disabled="r.key === 'admin'"
                  :checked="r.key === 'admin' || Boolean(draftRoles[r.key][mod.key])"
                  @change="toggleCell(r.key, mod.key, $event.target.checked)"
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <section class="card">
      <h3>Student late-return fines</h3>
      <p>Daily late fee: <b>{{ finePerDay === null ? '—' : `${Number(finePerDay).toLocaleString()}៛ / day` }}</b></p>
      <p class="info">Students can still return books when they have unpaid fines. <RouterLink to="/admin/settings">Change the fee in System Settings</RouterLink></p>
    </section>

    <div class="actions">
      <span role="status">{{ feedback }}</span>
      <button type="button" @click="cancel">Cancel</button>
      <button type="button" class="dark" :disabled="saving" @click="handleSave">{{ saving ? 'Saving...' : 'Save permissions' }}</button>
    </div>
  </div>
</template>

<style scoped>
.rp { display: flex; flex-direction: column; gap: 16px; color: #15263f; }
h2, h3, p { margin: 0; }
p, small { color: #64748b; font-size: 14px; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; }
.cards button { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 16px; background: #fff; border: 2px solid #e4e8ee; border-radius: 8px; cursor: pointer; font: inherit; color: inherit; }
.cards button[aria-pressed='true'] { border-color: #8b1538; }
.cards b { font-size: 28px; }
.card { background: #fff; border: 1px solid #e4e8ee; border-radius: 8px; padding: 18px; display: flex; flex-direction: column; gap: 10px; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th, td { text-align: left; padding: 13px 12px; border-bottom: 1px solid #eef1f5; }
th { background: #f5f7fa; font-size: 12px; text-transform: uppercase; color: #64748b; }
td.on { background: #fdf2f5; }
input[type='checkbox'] { width: 17px; height: 17px; accent-color: #8b1538; cursor: pointer; }
input:disabled { cursor: not-allowed; }
.info { background: #f5f7fa; padding: 12px; border-radius: 6px; }
.actions { display: flex; justify-content: flex-end; align-items: center; gap: 10px; }
.actions button { font: inherit; padding: 10px 18px; border: 1px solid #d5dbe5; border-radius: 6px; background: #fff; color: inherit; cursor: pointer; }
.actions .dark { background: #15263f; color: #fff; }
</style>
