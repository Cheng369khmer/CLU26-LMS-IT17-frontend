<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

const route = useRoute()
const { locale } = useI18n()
const t = (en, km) => (locale.value === 'km' ? km : en)
const page = computed(() => route.name.replace('admin-', ''))
const rows = ref([])
const error = ref('')
const note = ref('')
const q = ref('')
const filter = ref('')
const pageNo = ref(1)
const form = reactive({ id: null, title: '', body: '', audience: 'all', status: 'published' })
const open = ref(false)
const restoring = ref('')
const password = ref('')
const endpoint = { backup: 'backups' }
const titles = {
  'audit-logs': ['Audit Log', 'Track administrative actions across the system.'],
  'login-history': ['Login History', 'Monitor sign-ins and failed attempts.'],
  settings: ['System Settings', 'Configure borrowing rules and fines.'],
  backup: ['Backup', 'Export library data and keep a copy somewhere safe.'],
  announcements: ['Announcements', 'Publish updates and keep your library community informed.'],
}
const columns = {
  'audit-logs': [['created_at', 'Time'], ['user_name', 'User'], ['action', 'Event'], ['entity', 'Item'], ['ip_address', 'IP address']],
  'login-history': [['created_at', 'Time'], ['user_name', 'User'], ['email_attempted', 'Email'], ['ip_address', 'IP address'], ['status', 'Result']],
}

const filtered = computed(() => rows.value.filter((r) => {
  const hit = !q.value || Object.values(r).join(' ').toLowerCase().includes(q.value.toLowerCase())
  const key = page.value === 'login-history' ? r.status : page.value === 'announcements' ? r.status : ''
  return hit && (!filter.value || key === filter.value)
}))
const pages = computed(() => Math.max(1, Math.ceil(filtered.value.length / 10)))
const shown = computed(() => filtered.value.slice((pageNo.value - 1) * 10, pageNo.value * 10))
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' })
const stats = computed(() => {
  const list = rows.value.filter((r) => String(r.created_at).startsWith(today()))
  const ok = list.filter((r) => r.status === 'success').length
  return [['Sign-ins today', list.length], ['Successful', ok], ['Failed attempts', list.length - ok]]
})

async function load() {
  error.value = ''
  note.value = ''
  rows.value = []
  const name = page.value
  try {
    const res = await api.get(`/admin/${endpoint[name] || name}`)
    if (name === page.value) rows.value = res.data
  } catch (e) {
    error.value = e.message
  }
}
async function run(action, done = '') {
  error.value = note.value = ''
  try {
    await action()
    await load()
    note.value = done
    return true
  } catch (e) {
    error.value = e.message
    return false
  }
}
const saveSettings = () => run(() => api.put('/admin/settings', { settings: Object.fromEntries(rows.value.map((r) => [r.setting_key, r.setting_value])) }), t('Saved.', 'បានរក្សាទុក។'))
const createBackup = () => run(() => api.post('/admin/backups'), t('Backup created.', 'បានបង្កើត backup។'))
function askRestore(name) {
  restoring.value = name
  password.value = ''
}
async function restore() {
  const name = restoring.value
  const ok = await run(() => api.post(`/admin/backups/${name}/restore`, { password: password.value }), t('Data restored.', 'បាន restore ទិន្នន័យ។'))
  if (ok) restoring.value = ''
  password.value = ''
}
function edit(row) {
  Object.assign(form, row || { id: null, title: '', body: '', audience: 'all', status: 'published' })
  open.value = true
}
async function saveAnnouncement() {
  const { id, ...body } = form
  if (await run(() => (id ? api.put(`/admin/announcements/${id}`, body) : api.post('/admin/announcements', body)))) open.value = false
}
function remove(row) {
  if (window.confirm(t('Delete this announcement?', 'លុបសេចក្ដីប្រកាសនេះ?'))) run(() => api.delete(`/admin/announcements/${row.id}`))
}
function save(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
function exportCsv() {
  const cols = columns[page.value]
  const cell = (v) => `"${String(v ?? '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
  const lines = [cols.map((c) => cell(c[1])), ...filtered.value.map((r) => cols.map((c) => cell(r[c[0]])))]
  save(new Blob(['\ufeff' + lines.map((l) => l.join(',')).join('\n')], { type: 'text/csv' }), `${page.value}.csv`)
}
async function download(name) {
  const base = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token')
  const res = await fetch(`${base}/admin/backups/${name}`, { headers: { Authorization: `Bearer ${token}` } })
  if (!res.ok) return (error.value = 'Download failed.')
  save(await res.blob(), name)
}
watch(page, () => { q.value = filter.value = ''; pageNo.value = 1; open.value = false; restoring.value = ''; load() }, { immediate: true })
watch([q, filter], () => (pageNo.value = 1))
</script>

<template>
  <main class="adm-content px">
    <header>
      <div><h2>{{ titles[page]?.[0] }}</h2><p>{{ titles[page]?.[1] }}</p></div>
      <button v-if="columns[page]" type="button" @click="exportCsv">{{ t('Export', 'ទាញចេញ') }} CSV</button>
      <button v-else-if="page === 'backup'" type="button" class="dark" @click="createBackup">{{ t('Create backup', 'បង្កើត backup') }}</button>
      <button v-else-if="page === 'announcements'" type="button" class="dark" @click="edit()">+ {{ t('New announcement', 'ប្រកាសថ្មី') }}</button>
    </header>
    <p v-if="error" class="msg bad" role="alert">{{ error }}</p>
    <p v-if="note" class="msg" role="status">{{ note }}</p>

    <div v-if="page === 'login-history'" class="stats">
      <div v-for="s in stats" :key="s[0]"><span>{{ s[0] }}</span><b>{{ s[1] }}</b></div>
    </div>

    <div v-if="columns[page] || page === 'announcements'" class="bar">
      <input v-model="q" type="search" :placeholder="t('Search…', 'ស្វែងរក…')" />
      <select v-if="page !== 'audit-logs'" v-model="filter">
        <option value="">{{ t('All', 'ទាំងអស់') }}</option>
        <option v-for="o in page === 'login-history' ? ['success', 'failed'] : ['published', 'draft']" :key="o">{{ o }}</option>
      </select>
    </div>

    <form v-if="open" class="card grid" @submit.prevent="saveAnnouncement">
      <input v-model="form.title" required maxlength="200" :placeholder="t('Title', 'ចំណងជើង')" />
      <textarea v-model="form.body" required rows="4" maxlength="5000" :placeholder="t('Message', 'ខ្លឹមសារ')"></textarea>
      <select v-model="form.audience"><option value="all">All users</option><option value="student">Students</option><option value="librarian">Librarians</option></select>
      <select v-model="form.status"><option value="published">Published</option><option value="draft">Draft</option></select>
      <div class="bar"><button type="submit" class="dark">{{ t('Save', 'រក្សាទុក') }}</button><button type="button" @click="open = false">{{ t('Cancel', 'បោះបង់') }}</button></div>
    </form>

    <section v-if="page === 'settings'" class="card">
      <h3>{{ t('Borrowing rules', 'ច្បាប់ខ្ចីសៀវភៅ') }}</h3>
      <label v-for="r in rows" :key="r.setting_key">{{ r.description || r.setting_key }}<input v-model="r.setting_value" type="number" min="0" /></label>
      <div class="bar end"><button type="button" @click="load">{{ t('Discard changes', 'បោះបង់ការកែ') }}</button><button type="button" class="dark" :disabled="!rows.length" @click="saveSettings">{{ t('Save changes', 'រក្សាទុក') }}</button></div>
    </section>

    <template v-else>
      <p v-if="page === 'backup'" class="msg warn">{{ t('Backup files hold user information. Keep them safe.', 'File backup មានព័ត៌មានអ្នកប្រើ សូមរក្សាទុកឱ្យមានសុវត្ថិភាព។') }}</p>
      <form v-if="page === 'backup' && restoring" class="card grid" @submit.prevent="restore">
        <b>Restore: {{ restoring }}</b>
        <p class="msg bad">{{ t('Current data will be replaced with this backup. A safety copy is saved first.', 'ទិន្នន័យបច្ចុប្បន្ននឹងត្រូវជំនួសដោយ backup នេះ។ System នឹងរក្សាច្បាប់ចម្លងមួយទុកមុន។') }}</p>
        <input v-model="password" type="password" required autocomplete="current-password" :placeholder="t('Your admin password', 'ពាក្យសម្ងាត់ Admin របស់អ្នក')" />
        <div class="bar"><button type="submit" class="dark">{{ t('Restore now', 'Restore ឥឡូវ') }}</button><button type="button" @click="restoring = ''">{{ t('Cancel', 'បោះបង់') }}</button></div>
      </form>
      <section class="card scroll">
        <table>
          <thead>
            <tr v-if="columns[page]"><th v-for="c in columns[page]" :key="c[0]">{{ c[1] }}</th></tr>
            <tr v-else-if="page === 'backup'"><th>Backup</th><th>Size</th><th>Actions</th></tr>
            <tr v-else><th>Title</th><th>Audience</th><th>Status</th><th>Actions</th></tr>
          </thead>
          <tbody>
            <tr v-if="!shown.length"><td colspan="5">{{ t('No records.', 'គ្មានទិន្នន័យ។') }}</td></tr>
            <tr v-for="(r, i) in shown" :key="r.id ?? r.name ?? i">
              <template v-if="columns[page]">
                <td v-for="c in columns[page]" :key="c[0]"><span v-if="c[0] === 'status'" class="pill" :class="r.status">{{ r.status }}</span><template v-else>{{ r[c[0]] ?? '—' }}</template></td>
              </template>
              <template v-else-if="page === 'backup'">
                <td>{{ r.name }}</td><td>{{ (r.size / 1024).toFixed(1) }} KB</td><td><button type="button" @click="download(r.name)">Download</button> <button type="button" @click="askRestore(r.name)">Restore</button></td>
              </template>
              <template v-else>
                <td><b>{{ r.title }}</b><br /><small>{{ r.body }}</small></td><td>{{ r.audience }}</td><td><span class="pill" :class="r.status">{{ r.status }}</span></td>
                <td><button type="button" @click="edit(r)">Edit</button> <button type="button" @click="remove(r)">Delete</button></td>
              </template>
            </tr>
          </tbody>
        </table>
      </section>
      <div class="bar end">
        <button type="button" :disabled="pageNo === 1" @click="pageNo--">‹</button><span>{{ pageNo }} / {{ pages }}</span><button type="button" :disabled="pageNo >= pages" @click="pageNo++">›</button>
      </div>
    </template>
  </main>
</template>

<style scoped>
.px { display: flex; flex-direction: column; gap: 14px; color: #15263f; }
header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
h2, h3, p { margin: 0; }
header p, small { color: #64748b; font-size: 13px; }
button, input, select, textarea { font: inherit; padding: 9px 14px; border: 1px solid #d5dbe5; border-radius: 6px; background: #fff; color: inherit; }
button { cursor: pointer; }
button:disabled { opacity: 0.5; cursor: default; }
.dark { background: #15263f; color: #fff; }
.bar { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
.bar > input { flex: 1; min-width: 200px; }
.end { justify-content: flex-end; }
.card { background: #fff; border: 1px solid #e4e8ee; border-radius: 8px; padding: 16px; }
.grid, section.card:not(.scroll) { display: flex; flex-direction: column; gap: 12px; }
label { display: flex; flex-direction: column; gap: 4px; max-width: 420px; font-size: 14px; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; font-size: 14px; }
th, td { text-align: left; padding: 12px 10px; border-bottom: 1px solid #eef1f5; }
th { background: #f5f7fa; font-size: 12px; text-transform: uppercase; color: #64748b; }
.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; }
.stats div { display: flex; flex-direction: column; background: #8b1538; color: #fff; border-radius: 8px; padding: 16px; }
.stats b { font-size: 28px; }
.pill { padding: 3px 10px; border-radius: 99px; font-size: 12px; font-weight: 600; background: #e2e8f0; }
.success, .published { background: #dcfce7; color: #166534; }
.failed { background: #fee2e2; color: #b91c1c; }
.msg { padding: 10px 14px; border-radius: 8px; background: #dcfce7; }
.bad { background: #fee2e2; color: #b91c1c; }
.warn { background: #ffedd5; color: #9a3412; }
</style>
