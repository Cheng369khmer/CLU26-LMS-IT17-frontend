<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { REPORT_CODES, downloadReportCsv, getReport } from '../../services/adminReports'

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'km' ? 'km' : 'en'))

const TEXT = {
  en: {
    tabs: { r1: 'R1 Inventory', r2: 'R2 By category', r3: 'R3 Low stock' },
    export: 'Export CSV',
    exporting: 'Exporting…',
    print: 'Print',
    threshold: 'Show books with available ≤',
    apply: 'Apply',
    loading: 'Loading report…',
    empty: 'No data for this report.',
    generated: 'Generated',
    retry: 'Try again',
  },
  km: {
    tabs: { r1: 'R1 បញ្ជីសៀវភៅ', r2: 'R2 តាមប្រភេទ', r3: 'R3 ជិតអស់ស្តុក' },
    export: 'ទាញយក CSV',
    exporting: 'កំពុងទាញយក…',
    print: 'បោះពុម្ព',
    threshold: 'បង្ហាញសៀវភៅដែលនៅសល់ ≤',
    apply: 'អនុវត្ត',
    loading: 'កំពុងផ្ទុករបាយការណ៍…',
    empty: 'គ្មានទិន្នន័យសម្រាប់របាយការណ៍នេះទេ។',
    generated: 'បង្កើតនៅ',
    retry: 'ព្យាយាមម្ដងទៀត',
  },
}
const tx = computed(() => TEXT[lang.value])

const active = ref('r1')
const threshold = ref(1)
const report = ref(null)
const loading = ref(false)
const exporting = ref(false)
const error = ref('')

let seq = 0

async function load() {
  const mine = ++seq
  loading.value = true
  error.value = ''
  try {
    const data = await getReport(active.value, { lang: lang.value, threshold: threshold.value })
    if (mine === seq) report.value = data
  } catch (e) {
    if (mine === seq) {
      report.value = null
      error.value = e?.message || 'Failed to load report.'
    }
  } finally {
    if (mine === seq) loading.value = false
  }
}

async function exportCsv() {
  exporting.value = true
  error.value = ''
  try {
    await downloadReportCsv(active.value, { lang: lang.value, threshold: threshold.value })
  } catch (e) {
    error.value = e?.message || 'Export failed.'
  } finally {
    exporting.value = false
  }
}

function printPage() {
  window.print()
}

const isNumeric = (key) => ['titles', 'total_copies', 'available_copies', 'on_loan'].includes(key)

watch([active, lang], load)
onMounted(load)
</script>

<template>
  <main class="adm-content rp">
    <div class="rp-tabs rp-noprint" role="tablist">
      <button
        v-for="code in REPORT_CODES"
        :key="code"
        type="button"
        role="tab"
        class="rp-tab"
        :class="{ 'is-on': active === code }"
        :aria-selected="active === code"
        @click="active = code"
      >
        {{ tx.tabs[code] }}
      </button>
    </div>

    <div class="rp-bar rp-noprint">
      <form v-if="active === 'r3'" class="rp-filter" @submit.prevent="load">
        <label for="rp-threshold">{{ tx.threshold }}</label>
        <input id="rp-threshold" v-model.number="threshold" type="number" min="0" max="1000" />
        <button type="submit" class="rp-btn">{{ tx.apply }}</button>
      </form>
      <span v-else></span>

      <div class="rp-actions">
        <button type="button" class="rp-btn" :disabled="!report || exporting" @click="exportCsv">
          {{ exporting ? tx.exporting : tx.export }}
        </button>
        <button type="button" class="rp-btn rp-btn--primary" :disabled="!report" @click="printPage">
          {{ tx.print }}
        </button>
      </div>
    </div>

    <p v-if="error" class="rp-error rp-noprint" role="alert">
      {{ error }}
      <button type="button" class="rp-link" @click="load">{{ tx.retry }}</button>
    </p>

    <p v-if="loading" class="rp-muted">{{ tx.loading }}</p>

    <section v-else-if="report" class="rp-sheet" aria-live="polite">
      <header class="rp-head">
        <h2>{{ report.title }}</h2>
        <p class="rp-muted">Chenla University Library · {{ tx.generated }}: {{ report.generated_at }}</p>
      </header>

      <ul class="rp-summary">
        <li v-for="s in report.summary" :key="s.label">
          <span>{{ s.label }}</span>
          <strong>{{ s.value }}</strong>
        </li>
      </ul>

      <div class="rp-scroll">
        <table class="rp-table">
          <thead>
            <tr>
              <th v-for="c in report.columns" :key="c.key" :class="{ 'is-num': isNumeric(c.key) }">{{ c.label }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="!report.rows.length">
              <td :colspan="report.columns.length" class="rp-muted">{{ tx.empty }}</td>
            </tr>
            <tr v-for="(row, i) in report.rows" :key="i">
              <td v-for="c in report.columns" :key="c.key" :class="{ 'is-num': isNumeric(c.key) }">{{ row[c.key] }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>

<style scoped>
.rp-tabs { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1rem; }
.rp-tab { padding: 0.5rem 1rem; border: 1px solid #cbd5e1; border-radius: 999px; background: #fff; cursor: pointer; font: inherit; }
.rp-tab.is-on { background: var(--accent, #8a1538); border-color: var(--accent, #8a1538); color: #fff; }
.rp-bar { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1rem; }
.rp-filter { display: flex; align-items: center; gap: 0.5rem; }
.rp-filter input { width: 5rem; padding: 0.4rem 0.5rem; border: 1px solid #cbd5e1; border-radius: 8px; font: inherit; }
.rp-actions { display: flex; gap: 0.5rem; }
.rp-btn { padding: 0.5rem 1rem; border: 1px solid #cbd5e1; border-radius: 8px; background: #fff; cursor: pointer; font: inherit; }
.rp-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.rp-btn--primary { background: var(--accent, #8a1538); border-color: var(--accent, #8a1538); color: #fff; }
.rp-link { margin-left: 0.5rem; background: none; border: 0; color: inherit; text-decoration: underline; cursor: pointer; font: inherit; }
.rp-error { padding: 0.75rem 1rem; border-radius: 8px; background: #fef2f2; color: #991b1b; }
.rp-muted { color: var(--muted, #64748b); }
.rp-sheet { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1.25rem; }
.rp-head h2 { margin: 0 0 0.25rem; font-size: 1.15rem; }
.rp-summary { display: flex; flex-wrap: wrap; gap: 0.75rem; list-style: none; padding: 0; margin: 1rem 0; }
.rp-summary li { display: flex; flex-direction: column; min-width: 9rem; padding: 0.6rem 0.9rem; border: 1px solid #e2e8f0; border-radius: 10px; }
.rp-summary span { font-size: 0.8rem; color: var(--muted, #64748b); }
.rp-summary strong { font-size: 1.25rem; }
.rp-scroll { overflow-x: auto; }
.rp-table { width: 100%; border-collapse: collapse; font-size: 0.92rem; }
.rp-table th, .rp-table td { padding: 0.55rem 0.7rem; border-bottom: 1px solid #e2e8f0; text-align: left; }
.rp-table th { background: #f8fafc; white-space: nowrap; }
.rp-table .is-num { text-align: right; font-variant-numeric: tabular-nums; }
</style>

<style>
@media print {
  .adm-side, .adm-top, .rp-noprint { display: none !important; }
  .adm { display: block !important; }
  .adm-content { max-width: none !important; padding: 0 !important; }
  .rp-sheet { border: 0 !important; padding: 0 !important; }
  .rp-scroll { overflow: visible !important; }
  .rp-table th { background: #eee !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .rp-table tr { page-break-inside: avoid; }
}
</style>
