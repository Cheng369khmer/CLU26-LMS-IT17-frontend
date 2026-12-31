import { onMounted, onBeforeUnmount } from 'vue'

/**
 * ទាញទិន្នន័យម្ដងទៀតស្វ័យប្រវត្តិ (auto-refresh) ដោយមិនចាំបាច់ refresh ទំព័រ។
 *
 * ច្បាប់:
 *  - ចាប់ផ្ដើមបន្ទាប់ពី component mount ហើយរង់ចាំ `interval` មុនហៅលើកដំបូង
 *    (ទំព័រត្រូវហៅ fetch ដំបូងដោយខ្លួនឯង ដូចធម្មតា)
 *  - ផ្អាកពេល tab លាក់ ហើយទាញភ្លាមៗពេលអ្នកប្រើត្រឡប់មកវិញ
 *  - មិនហៅជាន់គ្នា: ចាំបញ្ចប់ការហៅមុន ទើបកំណត់ម៉ោងបន្ទាប់
 *  - បើ task បោះ error: កើនពេលរង់ចាំទ្វេដង (ដល់ `maxInterval`) ហើយត្រឡប់ធម្មតាពេលជោគជ័យ
 *  - ឈប់ស្វ័យប្រវត្តិពេល component ត្រូវបំផ្លាញ (unmount)
 *
 * `task` ត្រូវបានហៅជាមួយ `{ silent: true }` ដូច្នេះទំព័រអាចរំលង loading spinner
 * ហើយរក្សាទិន្នន័យចាស់ពេលមាន error (សូម throw error ក្នុង silent mode ដើម្បីឱ្យ backoff ដំណើរការ)។
 *
 * ឧទាហរណ៍:
 *   useAutoRefresh(() => fetchBooks(currentPage.value, { silent: true }))
 */
export function useAutoRefresh(task, { interval = 30_000, maxInterval = 300_000 } = {}) {
  let timer = null
  let running = false
  let failures = 0
  let active = false

  const hidden = () => typeof document !== 'undefined' && document.hidden

  function schedule() {
    clearTimeout(timer)
    if (!active || hidden()) return
    const delay = Math.min(interval * 2 ** failures, maxInterval)
    timer = setTimeout(tick, delay)
  }

  async function tick() {
    if (!active || hidden()) return
    if (running) return schedule()
    running = true
    try {
      await task({ silent: true })
      failures = 0
    } catch {
      failures += 1
    } finally {
      running = false
      schedule()
    }
  }

  function onVisibilityChange() {
    if (!active) return
    if (hidden()) {
      clearTimeout(timer) // ផ្អាកពេល tab លាក់
    } else {
      tick() // ទាញទិន្នន័យថ្មីភ្លាមៗពេលត្រឡប់មកវិញ
    }
  }

  function start() {
    if (active) return
    active = true
    document.addEventListener('visibilitychange', onVisibilityChange)
    schedule()
  }

  function stop() {
    active = false
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisibilityChange)
  }

  onMounted(start)
  onBeforeUnmount(stop)

  return { start, stop, refreshNow: tick }
}