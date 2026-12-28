<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../../services/api'

const stats = ref(null)
const events = ref([])
const loading = ref(true)
const eventsError = ref('')

async function load() {
  loading.value = true
  eventsError.value = ''
  const [dash, logs] = await Promise.allSettled([api.get('/staff/dashboard'), api.get('/admin/audit-logs')])
  stats.value = dash.status === 'fulfilled' ? dash.value?.data ?? null : null
  if (logs.status === 'fulfilled') {
    const body = logs.value
    const list = [body?.data?.data, body?.data?.logs, body?.data, body].find(Array.isArray) ?? []
    events.value = list.slice(0, 5)
  } else {
    events.value = []
    eventsError.value = logs.reason?.message || 'Request failed'
  }
  loading.value = false
}
onMounted(load)

const num = (v) => (v === undefined || v === null ? '—' : Number(v).toLocaleString('en-US'))
const cards = computed(() => [
  { label: 'Total users', value: num(stats.value?.total_users), note: 'All accounts' },
  { label: 'Logins today', value: '—', note: 'No API yet' },
  { label: 'Failed logins', value: '—', note: 'No API yet' },
  { label: 'System status', value: '—', note: 'No health check API yet' },
])
const health = computed(() => [
  ['API server', stats.value ? 'Operational' : '—'],
  ['Database', stats.value ? 'Operational' : '—'],
  ['Email service', '—'],
  ['Last backup', '—'],
  ['Storage used', '—'],
])
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

const time = (e) => (e.created_at ? new Date(e.created_at).toLocaleString() : '—')
const who = (e) => e.user?.full_name ?? e.user?.name ?? e.user_name ?? 'Unknown user'
const LABELS = {
  'auth.login.success': 'Signed in',
  'auth.login.failed': 'Failed login: wrong password',
  'auth.login.blocked': 'Blocked account tried to sign in',
  'permissions.matrix.updated': 'Updated role permissions',
}
const what = (e) => LABELS[e.action] ?? e.description ?? e.action ?? '—'
function status(e) {
  const a = String(e.action ?? '')
  if (/blocked|locked/.test(a)) return 'Blocked'
  if (/failed/.test(a)) return 'Failed'
  if (/pending|reset\.requested/.test(a)) return 'Pending'
  if (/success/.test(a)) return 'Success'
  return 'Logged'
}
</script>

<template>
  <main class="db">
    <p v-if="loading">Loading…</p>

    <section class="cards">
      <div v-for="c in cards" :key="c.label" class="card">{{ c.label }}<b>{{ c.value }}</b><small>{{ c.note }}</small></div>
    </section>

    <section class="two">
      <div class="box">
        <h2>Login activity</h2>
        <p class="muted">Successful sign-ins, last 7 days</p>
        <div class="chart"><p>No login data yet</p></div>
        <div class="days"><span v-for="d in days" :key="d">{{ d }}</span></div>
      </div>
      <div class="box">
        <h2>System health</h2>
        <div v-for="[name, state] in health" :key="name" class="line">{{ name }}<span class="pill">{{ state }}</span></div>
      </div>
    </section>

    <section class="box scroll">
      <div class="head">
        <div>
          <h2>Recent security events</h2>
          <p class="muted">Latest sign-ins and permission changes</p>
        </div>
        <router-link to="/admin/audit-logs">Open audit log →</router-link>
      </div>
      <p v-if="eventsError" role="alert">Could not load events: {{ eventsError }} <button @click="load">Try again</button></p>
      <p v-else-if="!loading && !events.length">No events to show.</p>
      <table v-else-if="events.length">
        <thead><tr><th>Time</th><th>User</th><th>Event</th><th>IP address</th><th>Status</th></tr></thead>
        <tbody>
          <tr v-for="(e, i) in events" :key="e.id ?? i">
            <td>{{ time(e) }}</td><td>{{ who(e) }}</td><td>{{ what(e) }}</td>
            <td>{{ e.ip_address ?? '—' }}</td><td><span class="pill" :class="status(e).toLowerCase()">● {{ status(e) }}</span></td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<style scoped>
.db { padding: 24px; display: flex; flex-direction: column; gap: 16px; color: #16243f; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; }
.card { background: #8a1538; color: #fff; border-radius: 8px; padding: 18px; display: flex; flex-direction: column; gap: 6px; }
.card b { font-size: 30px; } .card small { opacity: .8; }
.two { display: grid; grid-template-columns: 2fr 1fr; gap: 16px; }
@media (max-width: 900px) { .two { grid-template-columns: 1fr; } }
.box { background: #fff; border: 1px solid #e5e7ee; border-radius: 8px; padding: 18px; }
h2 { margin: 0; font-size: 16px; } .muted { margin: 4px 0 12px; color: #6b7280; font-size: 13px; }
.chart { height: 140px; display: grid; place-items: center; background: #f5f6f9; color: #6b7280; border-radius: 6px; }
.days { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: 12px; margin-top: 8px; color: #6b7280; }
.line { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #eef0f4; }
.pill { background: #eef0f6; border-radius: 99px; padding: 2px 10px; font-size: 12px; }
.success { background: #e3f5e9; color: #1d7a46; }
.failed, .blocked { background: #fde4e4; color: #b42318; }
.logged { background: #dfeafd; color: #1d4ed8; }
.pending { background: #fdf0d5; color: #9a6700; }
.head { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.head a { color: #8a1538; font-weight: 600; text-decoration: none; }
.scroll { overflow-x: auto; }
table { width: 100%; border-collapse: collapse; } th, td { text-align: left; padding: 12px; border-bottom: 1px solid #eef0f4; }
</style>