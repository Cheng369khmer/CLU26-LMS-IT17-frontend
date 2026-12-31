<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuth } from '../stores/auth'

const route = useRoute()
const { user } = useAuth()
const { t, locale } = useI18n()
const tab = computed(() => route.name)
const loans = ref([])
const reservations = ref([])
const fines = ref([])
const error = ref('')
const note = ref('')
const form = reactive({ current_password: '', password: '', password_confirmation: '' })
const date = (v) => (v ? String(v).slice(0, 10) : '—')
const current = computed(() => loans.value.filter((l) => !l.return_date))
const unpaid = computed(() => fines.value.filter((f) => f.status === 'unpaid').reduce((s, f) => s + Number(f.amount), 0))
const loanTab = ref('current')
const returning = ref([])
async function askReturn(l) {
  const km = locale.value === 'km'
  if (!window.confirm(km ? `ស្នើសុំសង «${l.title}»? សូមយកសៀវភៅទៅបណ្ណាល័យ។` : `Ask to return "${l.title}"? Please bring the book to the library.`)) return
  try {
    await api.post(`/student/loans/${l.id}/return-request`)
    returning.value.push(l.id)
  } catch (e) {
    error.value = e.message
  }
}
const news = ref([])
const arrivals = ref([])
// ថ្ងៃតាមម៉ោងភ្នំពេញ ទម្រង់ YYYY-MM-DD
const day = (offset = 0) => new Date(Date.now() + offset * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' })
const isOverdue = (l) => !l.return_date && date(l.due_date) < day()
const isDueSoon = (l) => !l.return_date && !isOverdue(l) && date(l.due_date) <= day(3)
const overdue = computed(() => current.value.filter(isOverdue))
const dueSoon = computed(() => current.value.filter(isDueSoon))
const history = computed(() => loans.value.filter((l) => l.return_date))
const tabs = computed(() => ({ current: current.value, overdue: overdue.value, returnedTab: history.value }))
const rows = computed(() => {
  // History page lists every loan ever made
  return tab.value === 'my-reports' ? loans.value : tabs.value[loanTab.value]
})
const byDue = computed(() => [...current.value].sort((a, b) => date(a.due_date).localeCompare(date(b.due_date))))
const state = (l) => (l.return_date ? 'isReturned' : isOverdue(l) ? 'overdue' : isDueSoon(l) ? 'dueSoon' : 'onTime')
const stats = computed(() => [
  ['onLoan', current.value.length, 'current'],
  ['dueSoon', dueSoon.value.length, 'within'],
  ['fines', `${unpaid.value.toLocaleString()}៛`, 'unpaid'],
  ['news', news.value.length, 'latest'],
])

async function loadExtras() {
  const [n, b] = await Promise.allSettled([api.get('/notifications'), api.get('/public/books', { params: { sort: 'newest' } })])
  news.value = n.value?.data || []
  arrivals.value = (b.value?.books || b.value?.data || []).slice(0, 3)
}
loadExtras()

async function load() {
  error.value = ''
  note.value = ''
  try {
    const [a, b, c] = await Promise.all(['my-loans', 'reservations', 'fines'].map((p) => api.get(`/student/${p}`)))
    loans.value = a.data
    returning.value = (await api.get('/student/return-requests')).data
    reservations.value = b.data
    fines.value = c.data
  } catch (e) {
    error.value = e.message
  }
}
async function cancel(id) {
  try {
    await api.delete(`/student/reservations/${id}`)
    await load()
  } catch (e) {
    error.value = e.message
  }
}
async function changePassword() {
  error.value = ''
  note.value = ''
  try {
    await api.put('/student/password', { ...form })
    Object.keys(form).forEach((k) => (form[k] = ''))
    note.value = t('studentPortal.changed')
  } catch (e) {
    error.value = e.message
  }
}
watch(tab, load, { immediate: true })
</script>

<template>
  <main class="sp-content">
    <p v-if="error" class="sp-alert" role="alert">{{ error }}</p>
    <p v-if="note" role="status">{{ note }}</p>

    <template v-if="tab === 'student-dashboard'">
      <section class="sp-card">
        <h2>{{ t('studentPortal.hello', { name: user?.full_name || user?.name }) }}</h2>
        <p class="sp-muted">{{ t('studentPortal.welcome') }}</p>
      </section>
      <div class="sp-stats">
        <div v-for="s in stats" :key="s[0]">
          <b>{{ t(`studentPortal.${s[0]}`) }}</b><strong>{{ s[1] }}</strong><small>{{ t(`studentPortal.${s[2]}`) }}</small>
        </div>
      </div>
      <h3 class="sp-head">{{ t('studentPortal.dueList') }}</h3>
      <section class="sp-card sp-table">
        <table>
          <thead><tr><th>{{ t('studentPortal.book') }}</th><th>{{ t('studentPortal.due') }}</th><th>{{ t('studentPortal.status') }}</th></tr></thead>
          <tbody>
            <tr v-if="!byDue.length"><td colspan="3" class="sp-muted">{{ t('studentPortal.empty') }}</td></tr>
            <tr v-for="l in byDue" :key="l.id">
              <td>{{ l.title }}</td><td>{{ date(l.due_date) }}</td>
              <td><span class="sp-tag" :class="{ late: isOverdue(l) }">{{ t(`studentPortal.${state(l)}`) }}</span></td>
            </tr>
          </tbody>
        </table>
      </section>
      <div class="sp-cols">
        <section class="sp-card">
          <h3>{{ t('studentPortal.arrivals') }}</h3>
          <p v-if="!arrivals.length" class="sp-muted">{{ t('studentPortal.empty') }}</p>
          <RouterLink v-for="b in arrivals" :key="b.id" class="sp-item" :to="`/home/books/${b.id}`">
            <b>{{ b.title }}</b><small>{{ b.author || (b.created_at ? date(b.created_at) : '') }}</small>
          </RouterLink>
        </section>
        <section class="sp-card">
          <h3>{{ t('studentPortal.news') }}</h3>
          <p v-if="!news.length" class="sp-muted">{{ t('studentPortal.empty') }}</p>
          <div v-for="n in news" :key="n.id" class="sp-item"><b>{{ n.title }}</b><small>{{ n.body }}</small></div>
        </section>
      </div>
    </template>

    <template v-if="tab === 'my-books'">
      <div class="sp-tabs">
        <button v-for="(list, key) in tabs" :key="key" type="button" :class="{ on: loanTab === key }" @click="loanTab = key">
          {{ t(`studentPortal.${key}`) }} ({{ list.length }})
        </button>
      </div>
      <p class="sp-muted">{{ $i18n.locale === 'km' ? 'ដើម្បីសង សូមយកសៀវភៅទៅបណ្ណាល័យ។ ថ្ងៃសងនឹងបង្ហាញ ក្រោយបណ្ណារក្សកត់ការសង។' : 'To return a book, take it to the library. The return date appears after staff record it.' }}</p>
      <p v-if="overdue.length" class="sp-alert">{{ t('studentPortal.paused') }}</p>
    </template>

    <!-- Personal reading summary -->
    <div v-if="tab === 'my-reports'" class="sp-summary">
      <div><strong>{{ loans.length }}</strong>{{ t('studentPortal.totalBorrowed') }}</div>
      <div><strong>{{ history.length }}</strong>{{ t('studentPortal.totalReturned') }}</div>
      <div><strong>{{ current.length }}</strong>{{ t('studentPortal.onLoan') }}</div>
    </div>

    <section v-if="['my-books', 'my-reports'].includes(tab)" class="sp-card sp-table">
      <table>
        <thead><tr><th v-for="h in ['book', 'loanDate', 'due', 'returned', 'status']" :key="h">{{ t(`studentPortal.${h}`) }}</th><th v-if="tab === 'my-books'"></th></tr></thead>
        <tbody>
          <tr v-if="!rows.length"><td colspan="5">{{ t('studentPortal.empty') }}</td></tr>
          <tr v-for="l in rows" :key="l.id">
            <td>{{ l.title }}</td><td>{{ date(l.loan_date) }}</td><td>{{ date(l.due_date) }}</td><td>{{ date(l.return_date) }}</td>
            <td><span class="sp-tag" :class="{ late: isOverdue(l) }">{{ t(`studentPortal.${state(l)}`) }}</span></td>
            <td v-if="tab === 'my-books'">
              <span v-if="!l.return_date && returning.includes(l.id)" class="sp-tag">{{ locale === 'km' ? 'រង់ចាំបណ្ណារក្សទទួល' : 'Waiting for the library' }}</span>
              <button v-else-if="!l.return_date" type="button" class="sp-btn" @click="askReturn(l)">{{ locale === 'km' ? 'ស្នើសុំសង' : 'Return' }}</button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>

    <section v-if="tab === 'my-reports'" class="sp-card sp-table">
      <table>
        <thead><tr><th v-for="h in ['reason', 'amount', 'status']" :key="h">{{ t(`studentPortal.${h}`) }}</th></tr></thead>
        <tbody>
          <tr v-if="!fines.length"><td colspan="3">{{ t('studentPortal.empty') }}</td></tr>
          <tr v-for="f in fines" :key="f.id"><td>{{ f.reason }}</td><td>{{ Number(f.amount).toLocaleString() }}៛</td><td>{{ f.status }}</td></tr>
        </tbody>
      </table>
    </section>

    <section v-if="tab === 'reservations'" class="sp-card sp-table">
      <p><RouterLink to="/physical-books">{{ t('studentPortal.find') }} →</RouterLink></p>
      <table>
        <thead><tr><th>{{ t('studentPortal.book') }}</th><th>{{ t('studentPortal.status') }}</th><th></th></tr></thead>
        <tbody>
          <tr v-if="!reservations.length"><td colspan="3">{{ t('studentPortal.empty') }}</td></tr>
          <tr v-for="r in reservations" :key="r.id">
            <td>{{ r.title }}</td><td>{{ r.status }}<small v-if="r.reject_reason"><br />{{ r.reject_reason }}</small></td>
            <td><button v-if="['waiting', 'ready'].includes(r.status)" type="button" class="sp-btn" @click="cancel(r.id)">{{ t('studentPortal.cancel') }}</button></td>
          </tr>
        </tbody>
      </table>
    </section>

    <section v-if="tab === 'account'" class="sp-card sp-form">
      <p>{{ user?.full_name || user?.name }} · {{ user?.email }}</p>
      <input v-model="form.current_password" type="password" autocomplete="current-password" :placeholder="t('studentPortal.oldPw')" />
      <input v-model="form.password" type="password" autocomplete="new-password" :placeholder="t('studentPortal.newPw')" />
      <input v-model="form.password_confirmation" type="password" autocomplete="new-password" :placeholder="t('studentPortal.confirm')" />
      <button type="button" class="sp-btn" @click="changePassword">{{ t('studentPortal.changePw') }}</button>
    </section>
  </main>
</template>
