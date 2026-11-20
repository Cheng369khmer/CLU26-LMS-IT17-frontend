/**
 * useBooksCatalog.js
 * ---------------------------------------------------------------------------
 * State រួមសម្រាប់ទំព័រ Digital Books និង Physical Books
 * Shared state for the book catalogue pages (search, filters, sort, view, paging).
 *
 * ស្ថានភាពបច្ចុប្បន្ន (Current status)
 *   Backend កំពុង Update → `status` ជា 'updating' ជានិច្ច ហើយមិនទាន់ហៅ API ទេ។
 *   The backend is being updated, so no request is sent yet and the page shows
 *   the "library system is currently updating" message.
 *
 * ពេល API រួចរាល់ (When the API is ready)
 *   កែតែមុខងារ `load()` ខាងក្រោម (មើល TODO) — Component ផ្សេងមិនបាច់កែទេ។
 *   Only edit `load()` below (see the TODO); the components do not change.
 *   ព័ត៌មានលម្អិតនៅក្នុង docs/books/BOOKS_DEV_GUIDE.md
 */
import { computed, reactive, ref } from 'vue'

/** តម្លៃដែលអាចមាននៃ `status` / Allowed values of `status`. */
export const BOOKS_STATUS = Object.freeze({
  LOADING: 'loading', // កំពុងទាញទិន្នន័យ
  UPDATING: 'updating', // ប្រព័ន្ធកំពុង Update (Backend មិនទាន់រួចរាល់)
  EMPTY: 'empty', // API ឆ្លើយតប ប៉ុន្តែគ្មានសៀវភៅ
  READY: 'ready', // មានសៀវភៅ → បង្ហាញ Card
})

/** ចំនួនសៀវភៅក្នុងមួយទំព័រ (ត្រូវនឹង Figma: "1 – 10 of …") */
export const BOOKS_PAGE_SIZE = 10

/**
 * @param {object}   options
 * @param {string}   options.type       'digital' | 'physical'
 * @param {string[]} options.groupKeys  key នៃក្រុម Filter ដែលជា Checkbox (ឧ. 'format', 'access')
 */
export function useBooksCatalog({ type, groupKeys = [] }) {
  /* ---------- 1. Search form ---------- */
  const query = ref('') // អត្ថបទស្វែងរក (ចំណងជើង / អ្នកនិពន្ធ / ISBN)
  const format = ref('') // Select ក្នុង Search bar (Digital តែប៉ុណ្ណោះ)

  /* ---------- 2. Tabs / Sort / View ---------- */
  const activeTab = ref('all')
  const sort = ref('newest') // 'newest' | 'oldest' | 'title'
  const view = ref('grid') // 'grid' | 'list'

  /* ---------- 3. Filter form (Sidebar) ---------- */
  // `selected[key]` = បញ្ជីតម្លៃដែលបានធីក ឧ. { access: ['open'], categories: [], language: ['km'] }
  const selected = reactive(
    Object.fromEntries([...groupKeys, 'categories', 'language'].map((key) => [key, []])),
  )
  const year = ref('')

  /* ---------- 4. Data (មកពី API) ---------- */
  const status = ref(BOOKS_STATUS.UPDATING)
  const items = ref([]) // បញ្ជីសៀវភៅក្នុងទំព័របច្ចុប្បន្ន
  const total = ref(0) // ចំនួនសៀវភៅសរុប (ទាក់ទង Filter)
  const page = ref(1)
  // បញ្ជីប្រភេទសៀវភៅសម្រាប់ Sidebar — [{ value, label }] (រង់ចាំ API)
  const categories = ref([])

  const totalPages = computed(() => Math.max(1, Math.ceil(total.value / BOOKS_PAGE_SIZE)))
  const rangeFrom = computed(() => (total.value ? (page.value - 1) * BOOKS_PAGE_SIZE + 1 : 0))
  const rangeTo = computed(() => Math.min(page.value * BOOKS_PAGE_SIZE, total.value))

  /**
   * បង្កើត Query params សម្រាប់ API ពីតម្លៃក្នុង Form ទាំងអស់។
   * Builds the API query params from every form field.
   * @returns {Record<string, string | number>}
   */
  function buildParams() {
    const params = {
      type,
      page: page.value,
      pageSize: BOOKS_PAGE_SIZE,
      sort: sort.value,
    }
    if (query.value) params.q = query.value
    if (format.value) params.format = format.value
    if (activeTab.value !== 'all') params.tab = activeTab.value
    if (year.value) params.year = year.value
    // Checkbox ច្រើនជម្រើស → បំបែកដោយសញ្ញាក្បៀស (a,b,c)
    for (const [key, values] of Object.entries(selected)) {
      if (values.length) params[key] = values.join(',')
    }
    return params
  }

  /**
   * ទាញបញ្ជីសៀវភៅ។ / Fetch the book list.
   *
   * TODO(books-api): ជំនួសខ្លឹមសារខាងក្រោមនៅពេល Backend រួចរាល់ —
   *   const { data } = await api.get('/books', { params: buildParams() })
   *   items.value = data.items
   *   total.value = data.total
   *   status.value = data.items.length ? BOOKS_STATUS.READY : BOOKS_STATUS.EMPTY
   *   ហើយចាប់ error ដើម្បីដាក់ status = BOOKS_STATUS.UPDATING ពេល Server មិនឆ្លើយតប។
   */
  function load() {
    status.value = BOOKS_STATUS.LOADING
    items.value = []
    total.value = 0
    status.value = BOOKS_STATUS.UPDATING
  }

  /** ប្រើពេល Search / ប្តូរ Tab / ប្តូរ Sort / ចុច Apply Filters → ត្រលប់ទៅទំព័រទី ១ */
  function applyFilters() {
    page.value = 1
    load()
  }

  /** ប៊ូតុង "Try again" → ទាញម្តងទៀត ដោយរក្សាទំព័របច្ចុប្បន្ន */
  function reload() {
    load()
  }

  /** ធីក / ដកធីក Checkbox មួយក្នុង Sidebar (ហៅពី BooksFilterPanel) */
  function toggleOption(key, value) {
    const list = selected[key] ?? []
    selected[key] = list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
  }

  /** សម្អាត Filter ក្នុង Sidebar (មិនប៉ះ Search និង Tab) */
  function resetFilters() {
    for (const key of Object.keys(selected)) selected[key] = []
    year.value = ''
    applyFilters()
  }

  return {
    // form state
    query,
    format,
    activeTab,
    sort,
    view,
    selected,
    year,
    // data state
    status,
    items,
    total,
    page,
    categories,
    totalPages,
    rangeFrom,
    rangeTo,
    // actions
    buildParams,
    applyFilters,
    reload,
    toggleOption,
    resetFilters,
  }
}