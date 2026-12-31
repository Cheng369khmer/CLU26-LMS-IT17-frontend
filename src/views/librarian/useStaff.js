import { computed, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

/** Shared list loading, errors and language for the librarian pages. */
export function useStaff(path, params = () => ({})) {
  const { locale } = useI18n()
  const t = (en, km) => (locale.value === 'km' ? km : en)
  const q = ref('')
  const res = ref({ data: [] })
  const rows = computed(() => res.value.data)
  const error = ref('')
  const busy = ref(false)
  let seq = 0

  async function load() {
    const mine = ++seq
    error.value = ''
    try {
      const out = await api.get(path, { params: { q: q.value.trim() || undefined, ...params() } })
      if (mine === seq) res.value = out
    } catch (e) {
      if (mine === seq) { res.value = { data: [] }; error.value = e.message }
    }
  }

  async function run(action) {
    busy.value = true
    error.value = ''
    try {
      await action()
      await load()
      return true
    } catch (e) {
      error.value = e.message
      return false
    } finally {
      busy.value = false
    }
  }

  const date = (v) => (v ? String(v).slice(0, 10) : '—')
  onMounted(load)
  return { api, t, q, res, rows, error, busy, load, run, date }
}
