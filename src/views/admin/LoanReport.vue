<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

const route = useRoute()
const { locale } = useI18n()
const t = (en, km) => (locale.value === 'km' ? km : en)
const returns = computed(() => route.path.endsWith('/returns'))

const filters = reactive({ from: '', to: '', q: '' })
const data = ref(null)
const error = ref('')
let latest = 0

async function load() {
  const id = ++latest
  error.value = ''
  data.value = null
  try {
    const res = await api.get('/staff/loans-report', { params: { type: returns.value ? 'returns' : 'borrowing', ...filters } })
    if (id === latest) data.value = res
  } catch (e) {
    if (id === latest) error.value = e.message
  }
}
watch(returns, load, { immediate: true })

// អត្រាប្តូរប្រាក់សន្មត ៤,០០០៛ = $1
const money = (v) => `${Number(v).toLocaleString('en-US')}៛ ($${(v / 4000).toFixed(2)})`
const cards = computed(() => {
  const s = data.value?.summary
  const list = returns.value
    ? [[t('Total returned', 'សងសរុប'), s?.total], [t('On time', 'ទាន់ពេល'), s?.on_time], [t('Late', 'យឺត'), s?.late]]
    : [[t('Total borrowed', 'ខ្ចីសរុប'), s?.total], [t('Active loans', 'កំពុងខ្ចី'), s?.active], [t('Overdue', 'ហួសកំណត់'), s?.late], [t('Borrowers', 'អ្នកខ្ចី'), s?.borrowers]]
  return [...list, [t('Fines', 'ពិន័យ'), s && money(s.fines)]]
})
const columns = computed(() => [
  ['id', 'Loan ID'], ['borrower', t('Borrower', 'អ្នកខ្ចី')], ['student_id', t('Student ID', 'អត្តលេខ')],
  ['book', t('Book', 'សៀវភៅ')], ['isbn', 'ISBN'], ['loan_date', t('Borrowed', 'ថ្ងៃខ្ចី')],
  ['due_date', t('Due', 'ថ្ងៃកំណត់')], ['return_date', t('Returned', 'ថ្ងៃសង')],
  ['status', t('Status', 'ស្ថានភាព')], ['fine', t('Fine', 'ពិន័យ')],
])
const cell = (row, key) => {
  if (key === 'fine') return money(row.fine)
  if (key === 'borrower' && row.blocked) return `${row.borrower} (Blocked)`
  return row[key] ?? '—'
}

function exportCsv() {
  const quote = (v) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`
  const lines = [columns.value.map((c) => c[1]), ...data.value.rows.map((r) => columns.value.map(([k]) => cell(r, k)))]
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + lines.map((l) => l.map(quote).join(',')).join('\r\n')], { type: 'text/csv' }))
  a.download = `${returns.value ? 'returns' : 'borrowing'}-report.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
const printPage = () => window.print()
</script>

<template>
  <main class="lr">
    <h2>{{ returns ? t('Return report', 'របាយការណ៍ការសងសៀវភៅ') : t('Borrowing report', 'របាយការណ៍ការខ្ចីសៀវភៅ') }}</h2>
    <form class="bar" @submit.prevent="load">
      <input v-model="filters.from" type="date" aria-label="From" />
      <input v-model="filters.to" type="date" aria-label="To" />
      <input v-model.trim="filters.q" :placeholder="t('Search borrower, ID or book', 'ស្វែងរក')" />
      <button>{{ t('Apply', 'អនុវត្ត') }}</button>
      <button type="button" :disabled="!data?.rows.length" @click="exportCsv">CSV (Excel)</button>
      <button type="button" @click="printPage">Print / PDF</button>
    </form>
    <section class="cards">
      <div v-for="[label, value] in cards" :key="label" class="card">{{ label }}<b>{{ value ?? '—' }}</b></div>
    </section>
    <div class="box">
      <p v-if="error" role="alert">{{ error }} <button @click="load">{{ t('Try again', 'ព្យាយាមម្ដងទៀត') }}</button></p>
      <p v-else-if="!data">Loading…</p>
      <p v-else-if="!data.rows.length">{{ t('No records to show.', 'មិនមានកំណត់ត្រា។') }}</p>
      <table v-else>
        <thead><tr><th v-for="[k, label] in columns" :key="k">{{ label }}</th></tr></thead>
        <tbody>
          <tr v-for="row in data.rows" :key="row.id"><td v-for="[k] in columns" :key="k">{{ cell(row, k) }}</td></tr>
        </tbody>
      </table>
    </div>
  </main>
</template>

<style scoped>
.lr { padding: 24px; color: #16243f; display: flex; flex-direction: column; gap: 16px; }
.bar { display: flex; gap: 8px; flex-wrap: wrap; }
input, button { padding: 8px 12px; border: 1px solid #d8dbe3; border-radius: 7px; background: #fff; font: inherit; }
.cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 12px; }
.card { background: #8a1538; color: #fff; border-radius: 8px; padding: 16px; } .card b { display: block; font-size: 22px; }
.box { background: #fff; border: 1px solid #e5e7ee; border-radius: 8px; padding: 14px; overflow-x: auto; }
table { width: 100%; border-collapse: collapse; } th, td { text-align: left; padding: 10px; border-bottom: 1px solid #eef0f4; }
</style>
