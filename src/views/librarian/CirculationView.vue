<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

const route = useRoute()
const { locale } = useI18n()
const km = computed(() => locale.value === 'km')
const t = (en, kh) => (km.value ? kh : en)

const tab = ref('issue')
watch(() => route.query.tab, (v) => { tab.value = v === 'return' ? 'return' : 'issue' }, { immediate: true })

const studentText = ref('')
const bookText = ref('')
const students = ref([])
const books = ref([])
const student = ref(null)
const book = ref(null)
const loanText = ref('')
const loans = ref([])
const busy = ref(false)
const notice = ref('')
const error = ref('')

// Only the newest search may fill each list.
const seq = { student: 0, book: 0, loans: 0 }

async function search(kind) {
  const text = (kind === 'student' ? studentText : bookText).value.trim()
  const mine = ++seq[kind]
  const list = kind === 'student' ? students : books
  if (!text) { list.value = []; return }
  try {
    const data = await api.get('/staff/circulation/options', { params: { [kind]: text } })
    if (mine === seq[kind]) list.value = data[`${kind}s`]
  } catch (e) {
    error.value = e.message
  }
}

async function loadLoans() {
  const mine = ++seq.loans
  try {
    const data = await api.get('/staff/circulation/loans', { params: { q: loanText.value.trim() || undefined } })
    if (mine === seq.loans) loans.value = data.data
  } catch (e) {
    error.value = e.message
  }
}

async function act(path, body, done) {
  busy.value = true
  notice.value = error.value = ''
  try {
    const data = await api.post(`/staff/circulation/${path}`, { ...body, lang: locale.value })
    notice.value = done(data)
    await loadLoans()
    return true
  } catch (e) {
    error.value = e.message
    return false
  } finally {
    busy.value = false
  }
}

async function issue() {
  const ok = await act('issue', { user_id: student.value.id, book_id: book.value.id },
    (d) => `${t('Book issued. Due', 'បានឱ្យខ្ចី។ ត្រូវសង')}: ${d.due_date.slice(0, 10)}`)
  if (!ok) return
  student.value = book.value = null
  studentText.value = bookText.value = ''
  students.value = books.value = []
}

const returnLoan = (l) => act('return', { loan_id: l.id }, (d) => (d.fine
  ? `${t('Returned late. Fine', 'សងយឺត។ ពិន័យ')}: ${d.fine.toLocaleString()} ៛`
  : t('Book returned.', 'បានទទួលសៀវភៅសង។')))
const renew = (l) => act('renew', { loan_id: l.id },
  (d) => `${t('Renewed. New due date', 'បានបន្ត។ ថ្ងៃសងថ្មី')}: ${d.due_date}`)

onMounted(loadLoans)
</script>

<template>
  <main class="adm-content cv">
    <div class="cv-tabs">
      <button type="button" :class="{ on: tab === 'issue' }" @click="tab = 'issue'">{{ t('Issue book', 'ឱ្យខ្ចី') }}</button>
      <button type="button" :class="{ on: tab === 'return' }" @click="tab = 'return'">{{ t('Return / Renew', 'សង / បន្តខ្ចី') }}</button>
    </div>

    <p v-if="notice" class="cv-ok" role="status">{{ notice }}</p>
    <p v-if="error" class="cv-error" role="alert">{{ error }}</p>

    <form v-if="tab === 'issue'" class="cv-card" @submit.prevent="issue">
      <label>
        {{ t('Student (name, ID or email)', 'និស្សិត (ឈ្មោះ អត្តលេខ ឬ email)') }}
        <input v-model="studentText" type="search" @input="student = null; search('student')" />
      </label>
      <p v-if="student" class="cv-picked">✓ {{ student.name }} · {{ student.card || student.email }}</p>
      <button v-for="s in student ? [] : students" :key="s.id" type="button" class="cv-option" @click="student = s">
        {{ s.name }} · {{ s.card || s.email }}
      </button>

      <label>
        {{ t('Book (title or ISBN)', 'សៀវភៅ (ចំណងជើង ឬ ISBN)') }}
        <input v-model="bookText" type="search" @input="book = null; search('book')" />
      </label>
      <p v-if="book" class="cv-picked">✓ {{ book.title }}</p>
      <button v-for="b in book ? [] : books" :key="b.id" type="button" class="cv-option" @click="book = b">
        {{ b.title }} · {{ t('available', 'នៅសល់') }} {{ b.available_copies }}
      </button>

      <button type="submit" class="cv-main" :disabled="!student || !book || busy">{{ t('Issue book', 'ឱ្យខ្ចី') }}</button>
    </form>

    <section v-else class="cv-card">
      <input v-model="loanText" type="search" :aria-label="t('Search loans', 'ស្វែងរកការខ្ចី')"
        :placeholder="t('Student, ID, title or barcode', 'ឈ្មោះ អត្តលេខ ចំណងជើង ឬ barcode')" @input="loadLoans" />
      <p v-if="!loans.length">{{ t('No open loans found.', 'មិនមានការខ្ចីដែលមិនទាន់សងទេ។') }}</p>
      <div v-for="l in loans" :key="l.id" class="cv-loan">
        <span>
          <b>{{ l.book }}</b>
          <small :class="{ late: l.overdue }">{{ l.member }} · {{ l.barcode }} · {{ t('due', 'ត្រូវសង') }} {{ l.due_date.slice(0, 10) }}</small>
        </span>
        <button type="button" :disabled="busy || l.overdue" @click="renew(l)">{{ t('Renew', 'បន្ត') }}</button>
        <button type="button" class="cv-main" :disabled="busy" @click="returnLoan(l)">{{ t('Return', 'សង') }}</button>
      </div>
    </section>
  </main>
</template>

<style scoped>
.cv { display: flex; flex-direction: column; gap: 16px; color: #15263f; }
.cv-tabs { display: flex; gap: 24px; border-bottom: 1px solid #e5e7eb; }
.cv-tabs button { padding: 10px 0; border: 0; border-bottom: 3px solid transparent; background: none; font: inherit; font-weight: 600; color: #6b7280; cursor: pointer; }
.cv-tabs button.on { color: #8a1538; border-bottom-color: #8a1538; }
.cv-card { display: flex; flex-direction: column; gap: 12px; padding: 20px; background: #fff; border: 1px solid #e4e8ee; border-radius: 8px; }
label { display: flex; flex-direction: column; gap: 6px; font-size: 14px; }
input { padding: 10px 14px; border: 1px solid #d5dbe5; border-radius: 6px; font: inherit; }
.cv-card button { padding: 9px 16px; border: 1px solid #d5dbe5; border-radius: 6px; background: #fff; color: #15263f; font: inherit; cursor: pointer; }
.cv-card .cv-option { text-align: left; background: #f5f7fa; }
.cv-card .cv-main { background: #15263f; border-color: #15263f; color: #fff; }
.cv-card button:disabled { opacity: 0.45; cursor: not-allowed; }
.cv-picked, .cv-card p { margin: 0; }
.cv-loan { display: flex; align-items: center; gap: 10px; padding-top: 12px; border-top: 1px solid #e4e8ee; }
.cv-loan span { flex: 1; }
small { display: block; color: #4a5568; }
small.late { color: #b91c1c; }
.cv-ok, .cv-error { margin: 0; padding: 12px 16px; border-radius: 8px; }
.cv-ok { background: #e3f4ea; color: #1b6b45; }
.cv-error { background: #fee2e2; color: #b91c1c; }
</style>
