<script setup>
import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

const { locale } = useI18n()
const km = computed(() => locale.value === 'km')

const TEXT = {
  en: {
    overview: 'Library overview for today', issue: 'Issue Book', ret: 'Return Book', add: '+ Add Book',
    total: 'Total books', borrowed: 'Borrowed today', returned: 'Returned today', overdue: 'Overdue', members: 'New members',
    month: 'this month', vs: 'vs yesterday', over14: 'over 14 days', week: 'This week',
    chart: 'Borrowing & Returns', cB: 'Borrowed', cR: 'Returned', quick: 'Quick Actions', addT: 'Add Book',
    issueD: 'Scan and lend a book', retD: 'Scan and receive a book', addD: 'Register a new title',
    recent: 'Recent Circulation', latest: 'Latest', member: 'Member', book: 'Book', type: 'Type', date: 'Time', renewed: 'Renewed',
    issued: 'Issued', back: 'Returned', alerts: 'Overdue Alerts', all: 'total', days: 'days', viewAll: 'View borrowing report →',
    noRecent: 'No borrowing records yet.', noAlerts: 'No overdue books.', fail: 'Could not load the dashboard.', retry: 'Try again',
  },
  km: {
    overview: 'ទិដ្ឋភាពបណ្ណាល័យថ្ងៃនេះ', issue: 'ឱ្យខ្ចី', ret: 'ទទួលសង', add: '+ បន្ថែមសៀវភៅ',
    total: 'ចំណងជើងសរុប', borrowed: 'ខ្ចីថ្ងៃនេះ', returned: 'សងថ្ងៃនេះ', overdue: 'ហួសកំណត់', members: 'សមាជិកថ្មី',
    month: 'ក្នុងខែនេះ', vs: 'ធៀបម្សិលមិញ', over14: 'ហួស ១៤ ថ្ងៃ', week: 'សប្ដាហ៍នេះ',
    chart: 'ការខ្ចី និងសង', cB: 'ខ្ចី', cR: 'សង', quick: 'ប្រតិបត្តិការរហ័ស', addT: 'បន្ថែមសៀវភៅ',
    issueD: 'ស្កេន និងឱ្យខ្ចីសៀវភៅ', retD: 'ស្កេន និងទទួលសៀវភៅ', addD: 'ចុះបញ្ជីចំណងជើងថ្មី',
    recent: 'ការខ្ចី-សងថ្មីៗ', latest: 'ចុងក្រោយ', member: 'សមាជិក', book: 'សៀវភៅ', type: 'ប្រភេទ', date: 'ម៉ោង', renewed: 'បន្តខ្ចី',
    issued: 'ខ្ចី', back: 'សង', alerts: 'សៀវភៅហួសកំណត់', all: 'សរុប', days: 'ថ្ងៃ', viewAll: 'មើលរបាយការណ៍ខ្ចី →',
    noRecent: 'មិនទាន់មានកំណត់ត្រាខ្ចីទេ។', noAlerts: 'គ្មានសៀវភៅហួសកំណត់។', fail: 'មិនអាចផ្ទុកផ្ទាំងបានទេ។', retry: 'ព្យាយាមម្ដងទៀត',
  },
}
const tx = computed(() => TEXT[km.value ? 'km' : 'en'])

const data = ref(null)
const failed = ref(false)

async function load() {
  failed.value = false
  try {
    data.value = await api.get('/staff/librarian-dashboard')
  } catch {
    failed.value = true
  }
}
onMounted(load)

const signed = (n) => (n > 0 ? `+${n}` : `${n}`)
const cards = computed(() => {
  const s = data.value?.stats
  const t = tx.value
  return [
    { label: t.total, value: s?.total_books, note: s && `+${s.new_books} ${t.month}` },
    { label: t.borrowed, value: s?.borrowed_today, note: s && `${signed(s.borrowed_today - s.borrowed_yesterday)} ${t.vs}` },
    { label: t.returned, value: s?.returned_today, note: s && `${signed(s.returned_today - s.returned_yesterday)} ${t.vs}` },
    { label: t.overdue, value: s?.overdue, note: s && `${s.overdue_14} ${t.over14}` },
    { label: t.members, value: s?.new_members, note: t.week },
  ]
})

const week = computed(() => data.value?.week || [])
const max = computed(() => Math.max(4, ...week.value.flatMap((d) => [d.borrowed || 0, d.returned || 0])))
const x = (i) => 20 + i * 110
const points = (key) => week.value.flatMap((d, i) => (d[key] == null ? [] : [{ x: x(i), y: 170 - (d[key] / max.value) * 150 }]))
const line = (key) => points(key).map((p) => `${p.x},${p.y}`).join(' ')
// Time for today's activity; the date for older records or records saved without a time.
const when = (r) => (r.time ? (r.date === data.value.today ? r.time : `${shortDate(r.date)} ${r.time}`) : shortDate(r.date))
const typeLabel = (type) => ({ returned: tx.value.back, renewed: tx.value.renewed })[type] || tx.value.issued
const day = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(km.value ? 'km-KH' : 'en-GB', { weekday: 'short' })
const shortDate = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(km.value ? 'km-KH' : 'en-GB', { day: 'numeric', month: 'short' })
const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

const actions = computed(() => [
  { to: '/librarian/circulation', title: tx.value.issue, desc: tx.value.issueD },
  { to: '/librarian/circulation?tab=return', title: tx.value.ret, desc: tx.value.retD },
  { to: '/librarian/books', title: tx.value.addT, desc: tx.value.addD },
])
</script>

<template>
  <main class="adm-content ld">
    <div class="ld-head">
      <p>{{ tx.overview }}</p>
      <nav>
        <RouterLink to="/librarian/circulation" class="ld-btn ld-btn--dark">{{ tx.issue }}</RouterLink>
        <RouterLink to="/librarian/circulation?tab=return" class="ld-btn">{{ tx.ret }}</RouterLink>
        <RouterLink to="/librarian/books" class="ld-btn ld-btn--dark">{{ tx.add }}</RouterLink>
      </nav>
    </div>

    <p v-if="failed" class="ld-error" role="alert">{{ tx.fail }} <button type="button" @click="load">{{ tx.retry }}</button></p>

    <section class="ld-kpis">
      <article v-for="c in cards" :key="c.label">
        <h3>{{ c.label }}</h3>
        <strong>{{ c.value ?? '–' }}</strong>
        <small>{{ c.note }}</small>
      </article>
    </section>

    <div class="ld-row">
      <section class="ld-card">
        <header>
          <h2>{{ tx.chart }}</h2>
          <span>● {{ tx.cB }} &nbsp; ○ {{ tx.cR }}</span>
        </header>
        <svg viewBox="0 0 700 180" role="img" :aria-label="tx.chart">
          <line v-for="y in [20, 57.5, 95, 132.5, 170]" :key="y" x1="20" x2="680" :y1="y" :y2="y" stroke="#e5e7eb" />
          <polyline :points="line('returned')" fill="none" stroke="#c3ccda" stroke-width="2" />
          <polyline :points="line('borrowed')" fill="none" stroke="#15263f" stroke-width="2" />
          <circle v-for="p in points('returned')" :key="`r${p.x}`" :cx="p.x" :cy="p.y" r="3" fill="#c3ccda" />
          <circle v-for="p in points('borrowed')" :key="`b${p.x}`" :cx="p.x" :cy="p.y" r="3" fill="#15263f" />
        </svg>
        <div class="ld-days">
          <span v-for="d in week" :key="d.date" :title="d.borrowed == null ? undefined : `${d.borrowed} / ${d.returned}`">{{ day(d.date) }}</span>
        </div>
      </section>

      <section class="ld-card">
        <header><h2>{{ tx.quick }}</h2></header>
        <RouterLink v-for="a in actions" :key="a.title" :to="a.to" class="ld-action">
          <i aria-hidden="true"></i>
          <span><b>{{ a.title }}</b><small>{{ a.desc }}</small></span>
          <em aria-hidden="true">→</em>
        </RouterLink>
      </section>
    </div>

    <div class="ld-row">
      <section class="ld-card">
        <header><h2>{{ tx.recent }}</h2><span>{{ tx.latest }}</span></header>
        <div class="ld-scroll">
          <table>
            <thead><tr><th>{{ tx.member }}</th><th>{{ tx.book }}</th><th>{{ tx.type }}</th><th>{{ tx.date }}</th></tr></thead>
            <tbody>
              <tr v-if="data && !data.recent.length"><td colspan="4" class="ld-muted">{{ tx.noRecent }}</td></tr>
              <tr v-for="r in data?.recent" :key="r.id">
                <td>
                  <div class="ld-member">
                    <i>{{ initials(r.member) }}</i>
                    <span><b>{{ r.member }}</b><small>{{ r.card }}</small></span>
                  </div>
                </td>
                <td>{{ r.book }}</td>
                <td><span class="ld-tag">{{ typeLabel(r.type) }}</span></td>
                <td>{{ when(r) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section class="ld-card">
        <header><h2>{{ tx.alerts }}</h2><span>{{ data?.stats.overdue ?? 0 }} {{ tx.all }}</span></header>
        <p v-if="data && !data.alerts.length" class="ld-muted">{{ tx.noAlerts }}</p>
        <div v-for="a in data?.alerts" :key="a.id" class="ld-alert">
          <span><b>{{ a.book }}</b><small>{{ a.member }}<template v-if="a.card"> · {{ a.card }}</template></small></span>
          <span class="ld-tag">{{ a.days }} {{ tx.days }}</span>
        </div>
        <RouterLink to="/librarian/reports/borrowing" class="ld-more">{{ tx.viewAll }}</RouterLink>
      </section>
    </div>
  </main>
</template>

<style scoped>
.ld { display: flex; flex-direction: column; gap: 24px; color: #15263f; }
h2, h3, p { margin: 0; }
small { display: block; font-size: 12px; color: #4a5568; }
.ld-head, header { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
.ld-head p, header span { font-size: 13px; color: #4a5568; }
.ld-head nav { display: flex; flex-wrap: wrap; gap: 12px; }
.ld-btn { padding: 11px 20px; border: 1px solid #d5dbe5; border-radius: 6px; background: #fff; color: #15263f; font-size: 14px; font-weight: 500; text-decoration: none; }
.ld-btn--dark { background: #15263f; border-color: #15263f; color: #fff; }
.ld-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 16px; }
.ld-kpis article { display: flex; flex-direction: column; gap: 10px; padding: 24px; border-radius: 12px; background: #8a1538; color: #fff; }
.ld-kpis h3 { font-size: 14px; }
.ld-kpis strong { font-size: 32px; line-height: 1.2; }
.ld-kpis small { color: #fff; }
.ld-row { display: grid; grid-template-columns: minmax(0, 1fr) 360px; gap: 24px; }
.ld-card { display: flex; flex-direction: column; gap: 16px; min-width: 0; padding: 20px; background: #fff; border: 1px solid #e4e8ee; border-radius: 8px; }
.ld-card h2 { font-size: 16px; }
svg { width: 100%; height: auto; }
.ld-days { display: flex; justify-content: space-between; font-size: 11px; color: #4a5568; }
.ld-action { display: flex; align-items: center; gap: 12px; padding: 14px; border-radius: 8px; background: #f5f7fa; color: inherit; text-decoration: none; }
.ld-action i { width: 36px; height: 36px; border: 1px solid #d5dbe5; border-radius: 8px; background: #fff; }
.ld-action span { flex: 1; font-size: 14px; }
.ld-action em { font-style: normal; font-weight: 600; }
.ld-scroll { overflow-x: auto; border: 1px solid #e4e8ee; border-radius: 8px; }
table { width: 100%; border-collapse: collapse; font-size: 13px; }
th { padding: 10px 16px; background: #f5f7fa; color: #4a5568; font-size: 11px; text-align: left; text-transform: uppercase; }
td { padding: 12px 16px; border-bottom: 1px solid #e4e8ee; }
.ld-member { display: flex; align-items: center; gap: 10px; }
.ld-member i { display: grid; place-items: center; flex: none; width: 36px; height: 36px; border-radius: 50%; background: #8a1538; color: #fff; font-style: normal; font-weight: 700; }
.ld-tag { padding: 4px 10px; border-radius: 99px; background: #e5e9f0; color: #4a5568; font-size: 12px; white-space: nowrap; }
.ld-alert { display: flex; justify-content: space-between; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #e4e8ee; font-size: 13px; }
.ld-more { color: #15263f; font-size: 13px; font-weight: 600; text-decoration: none; }
.ld-muted { color: #6b7280; font-size: 13px; }
.ld-error { padding: 12px 16px; border-radius: 8px; background: #fee2e2; color: #b91c1c; }
@media (max-width: 1100px) { .ld-row { grid-template-columns: minmax(0, 1fr); } }
</style>
