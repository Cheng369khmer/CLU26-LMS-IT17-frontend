import { ref, reactive, computed, onMounted } from 'vue'
import api from '../services/api'

export const BOOKS_STATUS = {
  LOADING: 'loading',
  UPDATING: 'updating',
  EMPTY: 'empty',
  READY: 'ready',
}

export function useBooksCatalog({ type = 'physical', groupKeys = [] } = {}) {
  const query = ref('')
  const format = ref('')
  const activeTab = ref('all')
  const sort = ref('newest')
  const view = ref('grid')
  const year = ref('')

  const selected = reactive({})
  for (const key of groupKeys) {
    selected[key] = []
  }
  if (!selected.categories) {
    selected.categories = []
  }
  if (!selected.language) {
    selected.language = []
  }

  const status = ref(BOOKS_STATUS.LOADING)
  const items = ref([])
  const total = ref(0)
  const categories = ref([])
  const rangeFrom = ref(0)
  const rangeTo = ref(0)

  const endpoint = computed(() => (type === 'digital' ? '/digital-books' : '/physical-books'))

  async function fetchCatalog() {
    status.value = BOOKS_STATUS.LOADING
    try {
      const params = new URLSearchParams()
      if (query.value.trim()) params.append('search', query.value.trim())
      if (format.value) params.append('format', format.value)
      if (activeTab.value && activeTab.value !== 'all') params.append('tab', activeTab.value)
      if (sort.value) params.append('sort', sort.value)
      if (year.value) params.append('year', year.value)

      // ច្រោះតាម Availability (មាន / ត្រូវបានខ្ចី)
      const avail = selected.availability || []
      if (avail.length === 1) {
        params.append('availability', avail[0])
      }

      // ច្រោះតាម Category
      const cats = selected.categories || []
      if (cats.length === 1) {
        params.append('category_id', String(cats[0]))
      }

      const qs = params.toString()
      const url = qs ? `${endpoint.value}?${qs}` : endpoint.value
      const res = await api.get(url)

      const rawBooks = res?.books || res?.data?.books || res?.data?.data || []
      const rawCats = res?.categories || res?.data?.categories || []
      const meta = res?.meta || res?.data?.meta || null

      // បម្លែង Categories ឱ្យត្រូវនឹងទម្រង់ { value, label } របស់ BooksFilterPanel.vue
      categories.value = rawCats.map((c) => ({
        value: String(c.id),
        label: c.name || c.name_km || c.name_en || `Category #${c.id}`,
      }))

      // ច្រោះបន្ថែមលើ Frontend ប្រសិនបើធីក Categories ច្រើនឬឆ្នាំបោះពុម្ព
      let filtered = Array.isArray(rawBooks) ? [...rawBooks] : []
      if (cats.length > 1) {
        filtered = filtered.filter((b) => cats.includes(String(b.category_id)))
      }
      if (year.value) {
        filtered = filtered.filter((b) => String(b.published_year || '') === String(year.value))
      }

      items.value = filtered
      total.value = meta?.total ?? filtered.length
      rangeFrom.value = filtered.length > 0 ? (meta?.from ?? 1) : 0
      rangeTo.value = filtered.length > 0 ? (meta?.to ?? filtered.length) : 0

      status.value = filtered.length > 0 ? BOOKS_STATUS.READY : BOOKS_STATUS.EMPTY
    } catch {
      status.value = BOOKS_STATUS.UPDATING
      items.value = []
      total.value = 0
    }
  }

  function toggleOption(groupKey, value) {
    const strVal = String(value)
    if (!selected[groupKey]) selected[groupKey] = []
    const idx = selected[groupKey].indexOf(strVal)
    if (idx === -1) {
      selected[groupKey].push(strVal)
    } else {
      selected[groupKey].splice(idx, 1)
    }
  }

  function applyFilters() {
    fetchCatalog()
  }

  function reload() {
    fetchCatalog()
  }

  function resetFilters() {
    query.value = ''
    format.value = ''
    activeTab.value = 'all'
    sort.value = 'newest'
    year.value = ''
    for (const key of Object.keys(selected)) {
      selected[key] = []
    }
    fetchCatalog()
  }

  onMounted(fetchCatalog)

  return {
    query,
    format,
    activeTab,
    sort,
    view,
    selected,
    year,
    status,
    items,
    total,
    categories,
    rangeFrom,
    rangeTo,
    applyFilters,
    reload,
    toggleOption,
    resetFilters,
  }
}