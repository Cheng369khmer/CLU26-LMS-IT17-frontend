<script setup>
// Bell for every portal: due dates, approvals, new requests and announcements
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuth } from '../stores/auth'

const { t } = useI18n()
const route = useRoute()
const { user } = useAuth()
const isStudent = user.value?.role === 'student'
const staffBase = route.path.startsWith('/librarian') ? '/librarian' : '/admin'
const store = `bell-seen-${user.value?.id}`
const data = ref({})
const open = ref(false)
const toast = ref(false)
const seen = ref(JSON.parse(localStorage.getItem(store) || '[]'))

// YYYY-MM-DD in Phnom Penh time
const day = (offset = 0) => new Date(Date.now() + offset * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' })

const items = computed(() => {
  const { loans = [], mine = [], borrows = [], reservations = [], returns = [], news = [] } = data.value
  const list = []
  // Student: due within 3 days or overdue (the key has today's date, so it reminds daily)
  for (const l of loans) {
    const due = String(l.due_date).slice(0, 10)
    if (!l.return_date && due <= day(3)) {
      list.push({ key: `due-${l.id}-${day()}`, urgent: true, to: '/my-books', text: `${t(due < day() ? 'notify.overdue' : 'notify.due')}: ${l.title} (${due})` })
    }
  }
  // Student: answer from the library
  for (const r of mine.filter((r) => ['approved', 'rejected'].includes(r.status)).slice(0, 5)) {
    list.push({ key: `req-${r.id}-${r.status}`, to: '/borrow-request', text: `${t(`notify.${r.status}`)}: ${r.title}` })
  }
  // Staff: work waiting at the desk
  for (const [kind, rows] of [['borrow', borrows], ['reservation', reservations], ['return', returns]]) {
    for (const r of rows) {
      list.push({ key: `${kind}-${r.id}`, to: `${staffBase}/borrow-requests`, text: `${t(`notify.${kind}`)}: ${r.member} · ${r.title}` })
    }
  }
  const newsPage = isStudent ? '/student/dashboard' : staffBase === '/admin' ? '/admin/announcements' : '/librarian/dashboard'
  for (const n of news) list.push({ key: `news-${n.id}`, to: newsPage, text: `${n.title}: ${n.body}` })
  return list
})
const unread = computed(() => items.value.filter((i) => !seen.value.includes(i.key)).length)

async function load() {
  const calls = isStudent
    ? { loans: '/student/my-loans', mine: '/student/borrow-requests', news: '/notifications' }
    : { borrows: '/staff/borrow-requests', reservations: '/staff/reservations', returns: '/staff/return-requests', news: '/notifications' }
  const results = await Promise.allSettled(Object.values(calls).map((url) => api.get(url)))
  // A failed call keeps the previous list
  Object.keys(calls).forEach((key, i) => {
    if (results[i].status === 'fulfilled') data.value = { ...data.value, [key]: results[i].value.data || [] }
  })
}
function markRead() {
  seen.value = items.value.map((i) => i.key)
  localStorage.setItem(store, JSON.stringify(seen.value))
}
function toggle() {
  open.value = !open.value
  toast.value = false
  if (open.value) markRead()
}

let timer
onMounted(async () => {
  await load()
  // Pop up once when something new and urgent is waiting
  toast.value = items.value.some((i) => (i.urgent || !isStudent) && !seen.value.includes(i.key))
  timer = setInterval(load, 60000) // check again every minute
})
onUnmounted(() => clearInterval(timer))
watch(() => route.path, () => (open.value = false))
</script>

<template>
  <div class="hd-wrap">
    <button type="button" class="hd-btn" :aria-label="t('layout.notifications')" :aria-expanded="open" @click="toggle">
      🔔<span v-if="unread" class="nb-badge">{{ unread }}</span>
    </button>
    <div v-if="open" class="hd-pop nb-list">
      <p v-if="!items.length">{{ t('layout.noNotifications') }}</p>
      <RouterLink v-for="i in items" :key="i.key" :to="i.to" :class="{ urgent: i.urgent }" @click="open = false">{{ i.text }}</RouterLink>
    </div>
    <div v-else-if="toast" class="nb-toast" role="status">
      <button type="button" class="hd-btn" @click="toggle">{{ t('notify.new', { count: unread }) }}</button>
      <button type="button" class="hd-btn" aria-label="Close" @click="toast = false">✕</button>
    </div>
  </div>
</template>
