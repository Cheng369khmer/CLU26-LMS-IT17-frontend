<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'

const staff = /^\/(admin|librarian)\//.test(useRoute().path)
const base = staff ? '/staff/borrow-requests' : '/student/borrow-requests'
const { t } = useI18n()
const requests = ref([])
const books = ref([])
const reservations = ref([])
const students = ref([])
const returns = ref([])
const limit = ref(0)
const { locale } = useI18n()
const tx = (en, km) => (locale.value === 'km' ? km : en)
// Every approval, rejection and suspension is confirmed in this dialog.
const ask = ref(null)
const reason = ref('')
const checked = ref(false)
function confirmAction(title, detail, url, needsReason = false) {
  reason.value = ''
  checked.value = false
  ask.value = { title, detail, url, needsReason }
}
function confirmReturn(r) {
  confirmAction(tx('Received this book back?', 'បានទទួលសៀវភៅនេះវិញហើយ?'), `${r.member} · ${r.title}`, '/staff/circulation/return')
  ask.value.body = { loan_id: r.id }
}
const ready = () => (ask.value.needsReason ? reason.value.trim() : checked.value)
async function ok() {
  const { url, needsReason, body } = ask.value
  ask.value = null
  await run(() => api.post(url, needsReason ? { reason: reason.value.trim() } : body || {}))
}
const search = ref('')
// Staff tabs: one list at a time
const tab = ref('pending')
const tabs = computed(() => [
  ['pending', tx('Approvals', 'រង់ចាំអនុម័ត'), requests.value.length],
  ['reservations', tx('Reservations', 'ការកក់'), reservations.value.length],
  ['returns', tx('Returns', 'សំណើសង'), returns.value.length],
  ['rights', tx('Borrowing rights', 'សិទ្ធិខ្ចី'), students.value.length],
])
const error = ref('')
const busy = ref(false)

async function load() {
  requests.value = (await api.get(base)).data
  if (staff) {
    reservations.value = (await api.get('/staff/reservations')).data
    const res = await api.get('/staff/borrow-standing')
    students.value = res.data
    returns.value = (await api.get('/staff/return-requests')).data
    limit.value = res.limit
  }
}
async function find() {
  const res = await api.get('/public/books', { params: { search: search.value } })
  books.value = res.books || res.data || []
}
async function run(action) {
  error.value = ''
  busy.value = true
  try {
    await action()
    await load()
  } catch (e) {
    error.value = e.message
  } finally {
    busy.value = false
  }
}
run(async () => {
  if (!staff) await find()
  // run() reloads the request list afterwards
})
</script>

<template>
  <main class="br">
    <p v-if="error" class="br-error" role="alert">{{ error }}</p>

    <nav v-if="staff" class="br-tabs">
      <button v-for="[key, label, count] in tabs" :key="key" type="button" :class="{ on: tab === key }" @click="tab = key">
        {{ label }} <span>{{ count }}</span>
      </button>
    </nav>

    <section v-if="!staff" class="br-card">
      <form class="br-bar" @submit.prevent="run(find)">
        <input v-model="search" :placeholder="t('borrow.search')" />
        <button type="submit" class="br-main">{{ t('borrow.find') }}</button>
      </form>
      <div class="br-grid">
        <article v-for="b in books" :key="b.id" class="br-book">
          <b>{{ b.title }}</b>
          <small>{{ b.author }}</small>
          <button type="button" class="br-main" :disabled="busy" @click="run(() => api.post(base, { book_id: b.id }))">{{ t('borrow.request') }}</button>
        </article>
      </div>
    </section>

    <section v-if="!staff || tab === 'pending'" class="br-card">
      <h3>{{ t(staff ? 'borrow.pendingList' : 'borrow.mine') }}</h3>
      <p v-if="!requests.length">{{ t('borrow.empty') }}</p>
      <div v-for="r in requests" :key="r.id" class="br-row">
        <span><b>{{ r.title }}</b><template v-if="staff"> · {{ r.member }}</template></span>
        <span v-if="staff" class="br-bar">
          <button type="button" class="br-main" :disabled="busy" @click="confirmAction(tx('Approve this loan?', 'អនុម័តឱ្យខ្ចី?'), `${r.member} · ${r.title}`, `${base}/${r.id}/approve`)">{{ t('borrow.approve') }}</button>
          <button type="button" :disabled="busy" @click="confirmAction(tx('Reject this request?', 'បដិសេធសំណើនេះ?'), `${r.member} · ${r.title}`, `${base}/${r.id}/reject`, true)">{{ t('borrow.reject') }}</button>
        </span>
        <span v-else class="br-bar">
          <span class="br-pill" :class="r.status">{{ t(`borrow.${r.status}`) }}</span>
          <small v-if="r.reject_reason">{{ tx('Reason', 'មូលហេតុ') }}: {{ r.reject_reason }}</small>
          <button v-if="r.status === 'pending'" type="button" :disabled="busy" @click="run(() => api.delete(`${base}/${r.id}`))">{{ t('borrow.cancel') }}</button>
        </span>
      </div>
    </section>
    <section v-if="staff && tab === 'reservations'" class="br-card">
      <h3>{{ $i18n.locale === 'km' ? 'ការកក់កំពុងរង់ចាំ' : 'Waiting reservations' }}</h3>
      <p v-if="!reservations.length">{{ t('borrow.empty') }}</p>
      <div v-for="r in reservations" :key="r.id" class="br-row">
        <span><b>{{ r.title }}</b> · {{ r.member }}</span>
        <span class="br-bar">
          <button type="button" class="br-main" :disabled="busy" @click="confirmAction(tx('Approve this loan?', 'អនុម័តឱ្យខ្ចី?'), `${r.member} · ${r.title}`, `/staff/reservations/${r.id}/approve`)">{{ t('borrow.approve') }}</button>
          <button type="button" :disabled="busy" @click="confirmAction(tx('Reject this request?', 'បដិសេធសំណើនេះ?'), `${r.member} · ${r.title}`, `/staff/reservations/${r.id}/reject`, true)">{{ t('borrow.reject') }}</button>
        </span>
      </div>
    </section>
    <section v-if="staff && tab === 'returns'" class="br-card">
      <h3>{{ tx('Return requests', 'សំណើសងសៀវភៅ') }}</h3>
      <p v-if="!returns.length">{{ t('borrow.empty') }}</p>
      <div v-for="r in returns" :key="r.id" class="br-row">
        <span><b>{{ r.title }}</b> · {{ r.member }} · {{ tx('Due', 'ត្រូវសង') }} {{ String(r.due_date).slice(0, 10) }}</span>
        <button type="button" class="br-main" :disabled="busy" @click="confirmReturn(r)">{{ tx('Confirm return', 'បញ្ជាក់ការសង') }}</button>
      </div>
    </section>

    <section v-if="staff && tab === 'rights'" class="br-card">
      <h3>{{ tx('Borrowing rights', 'សិទ្ធិខ្ចីសៀវភៅ') }}</h3>
      <div v-for="s in students" :key="s.id" class="br-row">
        <span><b>{{ s.name }}</b> · {{ tx('Fines', 'ពិន័យ') }} {{ s.owed.toLocaleString() }}៛
          <small v-if="s.reason"> · {{ s.reason }}</small></span>
        <span class="br-bar">
          <span v-if="s.reason || (limit > 0 && s.owed >= limit)" class="br-pill rejected">{{ tx('Blocked', 'បានផ្អាក') }}</span>
          <button v-if="s.reason" type="button" :disabled="busy" @click="confirmAction(tx('Allow borrowing again?', 'អនុញ្ញាតឱ្យខ្ចីវិញ?'), s.name, `/staff/students/${s.id}/unblock`)">{{ tx('Unblock', 'ដោះការផ្អាក') }}</button>
          <button v-else type="button" :disabled="busy" @click="confirmAction(tx('Suspend borrowing?', 'ផ្អាកការខ្ចី?'), s.name, `/staff/students/${s.id}/block`, true)">{{ tx('Suspend', 'ផ្អាកការខ្ចី') }}</button>
        </span>
      </div>
    </section>

    <div v-if="ask" class="br-overlay" @keydown.esc="ask = null">
      <form class="br-card br-dialog" role="dialog" aria-modal="true" @submit.prevent="ok">
        <h3>{{ ask.title }}</h3>
        <p>{{ ask.detail }}</p>
        <textarea v-if="ask.needsReason" v-model="reason" rows="3" maxlength="255" required :placeholder="tx('Reason (required)', 'មូលហេតុ (ចាំបាច់)')"></textarea>
        <label v-else class="br-bar"><input v-model="checked" type="checkbox" class="br-check" />{{ tx('I have checked this.', 'ខ្ញុំបានពិនិត្យរួចហើយ។') }}</label>
        <div class="br-bar br-end">
          <button type="button" @click="ask = null">{{ tx('Cancel', 'បោះបង់') }}</button>
          <button type="submit" class="br-main" :disabled="!ready()">OK</button>
        </div>
      </form>
    </div>
  </main>
</template>
