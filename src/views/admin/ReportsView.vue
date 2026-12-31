<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute, useRouter } from 'vue-router'
import CategoryManager from '../../components/admin/CategoryManager.vue'
import ReportSheet from '../../components/reports/ReportSheet.vue'
import {
  REPORT_CODES, downloadReportCsv, downloadReportPdf, getCategories, getReport,
} from '../../services/adminReports'

const { locale } = useI18n()
const lang = computed(() => (locale.value === 'km' ? 'km' : 'en'))

const TEXT = {
  en: {
    tabs: { r1: 'R1 - Book inventory', r2: 'R2 - By category', r3: 'R3 - Low stock' },
    search: 'Search title, author or ISBN', searchCat: 'Search category',
    all: 'All categories', threshold: 'Available ≤', apply: 'Apply', preview: 'Preview',
    print: 'Print / Save as PDF', csv: 'Export CSV', pdf: 'Download PDF', close: 'Close',
    exporting: 'Exporting…', loading: 'Loading report…', empty: 'No data matches these filters.',
    generated: 'Generated', records: 'records', showing: 'Showing', prev: 'Previous page', next: 'Next page',
    heading: 'Library reports', intro: 'Track book stock, categories and low stock across the library.',
    prepared: 'Prepared by', approved: 'Approved by', retry: 'Reload report', loadFail: 'Could not load the report.',
    exportFail: 'Export failed. Please try again.', invalid: 'Enter a whole number from 0 to 1000.',
  },
  km: {
    tabs: { r1: 'R1 - បញ្ជីសៀវភៅ', r2: 'R2 - តាមប្រភេទ', r3: 'R3 - ជិតអស់ស្តុក' },
    search: 'ស្វែងរកចំណងជើង អ្នកនិពន្ធ ឬ ISBN', searchCat: 'ស្វែងរកប្រភេទ',
    all: 'គ្រប់ប្រភេទ', threshold: 'នៅសល់ ≤', apply: 'អនុវត្ត', preview: 'មើលជាមុន',
    print: 'បោះពុម្ព / រក្សាទុកជា PDF', csv: 'ទាញយក CSV', pdf: 'ទាញយក PDF', close: 'បិទ',
    exporting: 'កំពុងទាញយក…', loading: 'កំពុងផ្ទុករបាយការណ៍…', empty: 'គ្មានទិន្នន័យត្រូវនឹងតម្រងនេះទេ។',
    generated: 'បង្កើតនៅ', records: 'កំណត់ត្រា', showing: 'បង្ហាញ', prev: 'ទំព័រមុន', next: 'ទំព័របន្ទាប់',
    heading: 'របាយការណ៍បណ្ណាល័យ', intro: 'តាមដានស្តុកសៀវភៅ ប្រភេទ និងសៀវភៅជិតអស់ក្នុងបណ្ណាល័យ។',
    prepared: 'រៀបចំដោយ', approved: 'អនុម័តដោយ', retry: 'ផ្ទុកឡើងវិញ', loadFail: 'មិនអាចផ្ទុករបាយការណ៍បានទេ។',
    exportFail: 'ទាញយកមិនបានសម្រេច។ សូមព្យាយាមម្ដងទៀត។', invalid: 'សូមបញ្ចូលចំនួនគត់ពី 0 ដល់ 1000។',
  },
}
const tx = computed(() => TEXT[lang.value])

const active = ref('r1')
const draft = reactive({ q: '', category_id: '', threshold: 1 }) // what is typed
const applied = reactive({ q: '', category_id: '', threshold: 1, sort: '', dir: 'asc' }) // what is used
const categories = ref([])
const report = ref(null)
const shownParams = ref(null) // the parameters behind the table on screen
const loading = ref(false)
const exporting = ref('')
const error = ref('')
const previewing = ref(false)

let seq = 0

async function load() {
  const mine = ++seq
  const code = active.value
  const params = { lang: lang.value, ...applied }
  if (code === 'r3' && !params.sort) params.sort = 'category' // Low stock តម្រៀបតាម Category
  loading.value = true
  error.value = ''
  try {
    const data = await getReport(code, params)
    if (mine !== seq) return
    report.value = data
    shownParams.value = { code, params }
  } catch {
    if (mine !== seq) return
    report.value = null
    error.value = tx.value.loadFail
  } finally {
    if (mine === seq) loading.value = false
  }
}

async function categoriesChanged() {
  categories.value = await getCategories().catch(() => [])
  load()
}

function apply() {
  const n = draft.threshold
  if (active.value === 'r3' && !(Number.isInteger(n) && n >= 0 && n <= 1000)) {
    error.value = tx.value.invalid
    return
  }
  applied.q = draft.q.trim()
  applied.category_id = draft.category_id
  if (active.value === 'r3') applied.threshold = n
  load()
}

function sortBy(key) {
  applied.dir = applied.sort === key && applied.dir === 'asc' ? 'desc' : 'asc'
  applied.sort = key
  load()
}

function selectTab(code) {
  if (code === active.value) return
  active.value = code
  draft.q = applied.q = ''
  draft.threshold = applied.threshold
  applied.sort = ''
  applied.dir = 'asc'
  report.value = null
  load()
}

async function exportAs(type) {
  const { code, params } = shownParams.value
  exporting.value = type
  error.value = ''
  try {
    await (type === 'csv' ? downloadReportCsv : downloadReportPdf)(code, params)
  } catch {
    error.value = tx.value.exportFail
  } finally {
    exporting.value = ''
  }
}

const openPreview = () => { previewing.value = true }

const printPage = () => window.print()

watch(lang, load)

onMounted(async () => {
  load()
  try {
    categories.value = await getCategories()
  } catch {
    categories.value = []
  }
})

// ភ្ជាប់ dropdown R1-R3 ក្នុង sidebar ជាមួយ tab
const route = useRoute()
const router = useRouter()
const portal = computed(() => (route.path.startsWith('/librarian') ? '/librarian' : '/admin'))
const inSidebarPortal = computed(() => route.name === 'admin-reports')
const booksPath = computed(() => (portal.value === '/librarian' ? '/librarian/books' : '/admin/books/management'))
watch(() => route.query.code, (code) => {
  if (REPORT_CODES.includes(code)) selectTab(code)
}, { immediate: true })
watch(active, (code) => {
  if (inSidebarPortal.value && route.query.code !== code) router.replace({ query: { code } })
})
</script>

<template>
  <main class="adm-content rp">
    <header class="rp-intro">
      <div>
        <h2>{{ tx.heading }}</h2>
        <p>{{ tx.intro }}</p>
      </div>
      <div class="rp-actions">
        <button type="button" class="rp-btn" :disabled="!report || loading || !!exporting" @click="exportAs('csv')">
          {{ exporting === 'csv' ? tx.exporting : tx.csv }}
        </button>
        <button type="button" class="rp-btn" :disabled="!report || loading || !!exporting" @click="exportAs('pdf')">
          {{ exporting === 'pdf' ? tx.exporting : tx.pdf }}
        </button>
        <button type="button" class="rp-btn rp-btn--primary" :disabled="!report || loading" @click="openPreview">
          {{ tx.preview }}
        </button>
      </div>
    </header>

    <CategoryManager v-if="active === 'r2'" @changed="categoriesChanged" />
    <p v-if="active === 'r3'"><router-link :to="booksPath">Add / edit books (កែស្តុកសៀវភៅ) →</router-link></p>

    <div v-if="!inSidebarPortal" class="rp-tabs" role="tablist">
      <button v-for="code in REPORT_CODES" :key="code" type="button" role="tab" class="rp-tab"
        :class="{ 'is-on': active === code }" :aria-selected="active === code" @click="selectTab(code)">
        {{ tx.tabs[code] }}
      </button>
      <template v-if="portal === '/librarian'">
        <router-link to="/librarian/reports/borrowing" class="rp-tab">{{ locale === 'km' ? 'របាយការណ៍ខ្ចី' : 'Borrowing' }}</router-link>
        <router-link to="/librarian/reports/returns" class="rp-tab">{{ locale === 'km' ? 'របាយការណ៍សង' : 'Returns' }}</router-link>
      </template>
    </div>

    <form class="rp-filter" novalidate @submit.prevent="apply">
      <input v-model="draft.q" class="rp-search" type="search" maxlength="100"
        :placeholder="active === 'r2' ? tx.searchCat : tx.search"
        :aria-label="active === 'r2' ? tx.searchCat : tx.search" />
      <select v-model="draft.category_id" :aria-label="tx.all" @change="apply">
        <option value="">{{ tx.all }}</option>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
      <label v-if="active === 'r3'">
        {{ tx.threshold }}
        <input v-model.number="draft.threshold" class="rp-num" type="number" min="0" max="1000" />
      </label>
      <button type="submit" class="rp-btn">{{ tx.apply }}</button>
    </form>

    <p v-if="error" class="rp-error" role="alert">
      {{ error }}
      <button type="button" class="rp-link" @click="load">{{ tx.retry }}</button>
    </p>

    <p v-if="loading" role="status">{{ tx.loading }}</p>

    <ReportSheet v-if="report" v-show="!loading" :report="report" :t="tx" :page-size="10"
      :sort="applied.sort" :dir="applied.dir" sortable @sort="sortBy" />

    <Teleport to="body">
      <div v-if="previewing && report" class="rp-overlay" role="dialog" aria-modal="true"
        :aria-label="tx.preview" tabindex="-1" @keydown.esc="previewing = false">
        <div class="rp-preview">
          <div class="rp-preview-bar">
            <button type="button" class="rp-btn" autofocus @click="previewing = false">{{ tx.close }}</button>
            <button type="button" class="rp-btn rp-btn--primary" @click="printPage">{{ tx.print }}</button>
          </div>
          <ReportSheet :report="report" :t="tx" />
          <div class="rp-sign">
            <p>{{ tx.prepared }}</p>
            <p>{{ tx.approved }}</p>
          </div>
        </div>
      </div>
    </Teleport>
  </main>
</template>

<style scoped>
.rp { display: flex; flex-direction: column; gap: 1.25rem; color: #15263f; }
.rp-intro { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
.rp-intro h2 { margin: 0 0 0.25rem; font-size: 1.375rem; }
.rp-intro p { margin: 0; font-size: 0.8125rem; color: #4a5568; }
.rp-actions, .rp-filter { display: flex; flex-wrap: wrap; align-items: center; gap: 0.75rem; }
.rp-tabs { display: flex; flex-wrap: wrap; gap: 1.5rem; border-bottom: 1px solid #e5e7eb; }
.rp-tab { padding: 0.6rem 0; background: none; border: 0; border-bottom: 3px solid transparent; color: #6b7280; font: inherit; font-weight: 600; cursor: pointer; }
.rp-tabs a { text-decoration: none; }
.rp-tab.is-on { color: var(--accent, #8a1538); border-bottom-color: var(--accent, #8a1538); }
.rp-filter input, .rp-filter select { height: 42px; padding: 0 0.875rem; border: 1px solid #d5dbe5; border-radius: 6px; background: #fff; color: #15263f; font: inherit; }
.rp-filter .rp-search { flex: 1; min-width: 14rem; }
.rp-filter .rp-num { width: 5rem; }
.rp-error { padding: 0.75rem 1rem; border-radius: 8px; background: #fee2e2; color: #b91c1c; }
.rp-link { margin-left: 0.5rem; background: none; border: 0; color: inherit; text-decoration: underline; cursor: pointer; font: inherit; }
</style>

<style>
.rp-btn { height: 42px; padding: 0 1.25rem; border: 1px solid #d5dbe5; border-radius: 6px; background: #fff; color: #15263f; cursor: pointer; font: inherit; font-weight: 500; }
.rp-btn:disabled { opacity: 0.5; cursor: not-allowed; }
.rp-btn--primary { background: var(--accent, #8a1538); border-color: var(--accent, #8a1538); color: #fff; }
.rp-sign { display: none; }
.rp-overlay { position: fixed; inset: 0; z-index: 1000; overflow: auto; padding: 4vh 2.5vw; background: rgb(15 23 42 / 0.55); }
.rp-preview { max-width: 1000px; margin: 0 auto; padding: 1rem; border-radius: 12px; background: #f5f7fa; }
.rp-preview-bar { display: flex; justify-content: flex-end; gap: 0.5rem; margin-bottom: 0.75rem; }

@media print {
  body:has(.rp-overlay) > *:not(.rp-overlay) { display: none !important; }
  .rp-overlay { position: static; overflow: visible; padding: 0; background: none; }
  .rp-preview { max-width: none; padding: 0; }
  .rp-preview-bar { display: none; }
  .rp-sign { display: flex; justify-content: space-between; padding: 2rem 3rem 5rem; break-inside: avoid; }
}
</style>