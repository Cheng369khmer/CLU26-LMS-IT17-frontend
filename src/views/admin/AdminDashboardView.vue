<script setup>
import { ref, computed, h, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'
import { useAuth } from '../../stores/auth'

const { t, locale } = useI18n()
const { user } = useAuth()

/* ================= Icons ================= */
const ICONS = {
  book: ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
  sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3 12h18', 'M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z'],
  folder: ['M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z'],
  check: ['M22 11.08V12a10 10 0 1 1-5.93-9.14', 'M22 4 12 14.01l-3-3'],
  arrow: ['M5 12h14', 'M12 5l7 7-7 7']
}
const Icon = (props) =>
  h(
    'svg',
    { class: 'adm-ico', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
    (ICONS[props.name] || []).map((d) => h('path', { d })),
  )
Icon.props = ['name']

/* ================= State ================= */
const loading = ref(true)
const source = ref('checking')
const updatedAt = ref(null)
const stats = ref({
  total_users: 0,
  total_books: 0,
  available_copies: 0,
  total_categories: 0,
  total_services: 0,
  total_faqs: 0,
})

async function loadStats() {
  loading.value = true
  try {
    const res = await api.get('/staff/dashboard')
    if (!res?.data) throw new Error('empty')
    stats.value = { ...stats.value, ...res.data }
    source.value = 'live'
  } catch {
    try {
      const pub = await api.get('/public/home-data')
      if (!pub?.stats) throw new Error('empty')
      stats.value = {
        ...stats.value,
        total_books: pub.stats.total_books || 0,
        available_copies: pub.stats.available_books || 0,
        total_categories: pub.stats.total_categories || 0,
      }
      source.value = 'limited'
    } catch {
      source.value = 'offline'
    }
  } finally {
    if (source.value !== 'offline') updatedAt.value = new Date()
    loading.value = false
  }
}

/* ================= Display helpers ================= */
const numberFmt = new Intl.NumberFormat('en-US')
function show(value, staffOnly = false) {
  if (source.value === 'offline' || (staffOnly && source.value !== 'live')) return '—'
  return numberFmt.format(Number(value) || 0)
}

const statusKey = computed(() => (loading.value ? 'checking' : source.value))
const statusHint = computed(() => {
  const hints = { live: 'statusLiveHint', limited: 'statusLimitedHint', offline: 'statusOfflineHint' }
  return hints[statusKey.value] ? t(`adminDash.${hints[statusKey.value]}`) : ''
})
const updatedLabel = computed(() => {
  if (!updatedAt.value) return ''
  const time = updatedAt.value.toLocaleTimeString(locale.value === 'km' ? 'km-KH' : 'en-US', { hour: '2-digit', minute: '2-digit' })
  return t('adminDash.updatedAt', { time })
})

const statCards = computed(() => [
  { key: 'users', icon: 'users', label: t('adminDash.statUsers') || 'អ្នកប្រើប្រាស់សរុប', value: show(stats.value.total_users, true) },
  { key: 'titles', icon: 'book', label: t('adminDash.statTitles') || 'ចំណងជើងសៀវភៅសរុប (Total Titles)', value: show(stats.value.total_books) },
  { key: 'available', icon: 'check', label: t('adminDash.statAvailable') || 'សៀវភៅនៅសល់ក្នុងស្តុក (Available Copies)', value: show(stats.value.available_copies) },
  { key: 'categories', icon: 'folder', label: t('adminDash.statCategories') || 'ប្រភេទសៀវភៅ (Categories)', value: show(stats.value.total_categories) },
])

const actions = computed(() => [
  { to: '/admin/books/management', icon: 'book', title: t('adminDash.navBooks') || 'សៀវភៅ និងប្រភេទ', desc: t('adminDash.cardBooksDesc') || 'បន្ថែមសៀវភៅថ្មី បង្កើតប្រភេទសៀវភៅ កែប្រែព័ត៌មាន Upload គម្រប និងគ្រប់គ្រងស្តុកក្នុង MySQL។' },
  { to: '/admin/services/management', icon: 'sliders', title: t('adminDash.navServices') || 'ទំព័រសេវាកម្ម', desc: t('adminDash.cardServicesDesc') || 'បន្ថែម កែប្រែ និងលុបកាតសេវាកម្ម ម៉ោងបើកបម្រើ គោលការណ៍ខ្ចី-សង និងសំណួរញឹកញាប់ (FAQ)។' },
  { to: '/admin/users', icon: 'users', title: t('adminDash.navUsers') || 'អ្នកប្រើប្រាស់ និងតួនាទី', desc: t('adminDash.cardUsersDesc') || 'ពិនិត្យគណនីនិស្សិត បណ្ណារក្ស និងកំណត់សិទ្ធិប្រើប្រាស់ប្រព័ន្ធ។' },
  { to: '/', icon: 'globe', title: t('adminDash.cardPublicTitle') || 'មើលទំព័រដើមសាធារណៈ (Public Website)', desc: t('adminDash.cardPublicDesc') || 'ពិនិត្យការបង្ហាញសៀវភៅ និងសេវាកម្មនៅលើគេហទំព័រសម្រាប់និស្សិត និងភ្ញៀវទូទៅ។' },
])

const displayName = computed(() => user.value?.full_name || user.value?.name || 'System Admin')

onMounted(() => {
  loadStats()
})
</script>

<template>
  <!-- ចាប់ផ្តើមដោយផ្នែកកណ្តាល (adm-content) តែម្តង គ្មាន Sidebar ទៀតទេ -->
  <main class="adm-content">
    <p class="adm-welcome">
      {{ t('adminDash.welcome') || 'សូមស្វាគមន៍' }} <strong>{{ displayName }}</strong>
      <span v-if="user?.email">({{ user.email }})</span>
    </p>

    <div v-if="statusKey === 'offline'" class="adm-alert" role="alert">
      <span>{{ t('adminDash.statusOfflineHint') || 'បាត់បង់ការតភ្ជាប់ទៅកាន់ប្រព័ន្ធ API។' }}</span>
      <button type="button" @click="loadStats">{{ t('adminDash.refresh') || 'ផ្ទុកឡើងវិញ' }}</button>
    </div>

    <!-- Stat cards -->
    <section class="adm-stats" :aria-busy="loading">
      <article v-for="s in statCards" :key="s.key" class="adm-stat">
        <span class="adm-stat__icon"><Icon :name="s.icon" /></span>
        <div>
          <p class="adm-stat__label">{{ s.label }}</p>
          <p class="adm-stat__value" :class="{ 'is-loading': loading }">{{ s.value }}</p>
        </div>
      </article>
    </section>

    <div class="adm-grid">
      <!-- Manage the library -->
      <section class="adm-panel">
        <header class="adm-panel__head">
          <h2>{{ t('adminDash.quickTitle') || 'គ្រប់គ្រងបណ្ណាល័យ' }}</h2>
          <p>{{ t('adminDash.quickSub') || 'ចូលទៅកាន់ផ្នែកដែលអ្នកចង់កែប្រែដោយផ្ទាល់។' }}</p>
        </header>
        <ul class="adm-actions">
          <li v-for="a in actions" :key="a.to + a.title">
            <router-link :to="a.to" class="adm-action">
              <span class="adm-action__icon"><Icon :name="a.icon" /></span>
              <span class="adm-action__body">
                <strong>{{ a.title }}</strong>
                <span>{{ a.desc }}</span>
              </span>
              <Icon name="arrow" class="adm-action__go" />
            </router-link>
          </li>
        </ul>
      </section>

      <div class="adm-col">
        <!-- Data status -->
        <section class="adm-panel">
          <header class="adm-panel__head">
            <h2>{{ t('adminDash.statusTitle') || 'ស្ថានភាពទិន្នន័យ' }}</h2>
          </header>
          <div class="adm-status">
            <span class="adm-pill" :class="`is-${statusKey}`">
              <i aria-hidden="true"></i>
              {{ statusKey === 'live' ? 'ផ្ទាល់' : statusKey === 'limited' ? 'កំណត់' : 'ក្រៅបណ្តាញ' }}
            </span>
            <p>{{ statusHint || 'ទិន្នន័យត្រូវបានទាញយកដោយជោគជ័យ។' }}</p>
            <small v-if="updatedLabel">{{ updatedLabel }}</small>
          </div>
        </section>

        <!-- Public service page content -->
        <section class="adm-panel">
          <header class="adm-panel__head adm-panel__head--row">
            <h2>{{ t('adminDash.contentTitle') || 'ទំព័រសេវាកម្មសាធារណៈ' }}</h2>
            <router-link to="/admin/services/management" class="adm-link">{{ t('adminDash.manage') || 'គ្រប់គ្រង' }}</router-link>
          </header>
          <dl class="adm-figures">
            <div>
              <dt>{{ t('adminDash.contentCards') || 'កាតសេវាកម្ម' }}</dt>
              <dd :class="{ 'is-loading': loading }">{{ show(stats.total_services, true) }}</dd>
            </div>
            <div>
              <dt>{{ t('adminDash.contentFaqs') || 'សំណួរញឹកញាប់' }}</dt>
              <dd :class="{ 'is-loading': loading }">{{ show(stats.total_faqs, true) }}</dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  </main>
</template>