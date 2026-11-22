<script setup>
/**
 * AdminDashboardView.vue
 * ---------------------------------------------------------------------------
 * ផ្ទាំងគ្រប់គ្រង Admin: Sidebar (Logo ពី Navbar) + Topbar + Stat cards + Action rows
 * - ទិន្នន័យទាំងអស់ពី API ពិត (/staff/dashboard) តាមគោលការណ៍ Zero-Demo
 * - Route នេះត្រូវការ meta.hideChrome = true ក្នុង router/index.js (Page មាន Sidebar ផ្ទាល់ខ្លួន)
 * - Styles ជា scoped (prefix .adm-) មិនប៉ះពាល់ style.css
 */
import { ref, computed, h, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'
import { useAuth } from '../../stores/auth'
import cluLogo from '../../assets/clu-logo.png' // Logo ដូចក្នុង Navbar.vue

const { t, locale } = useI18n()
const router = useRouter()
const auth = useAuth()
const { user } = auth

/* ================= Icons (inline SVG, មិនត្រូវការ Library) ================= */
const ICONS = {
  dashboard: ['M3 3h7v9H3z', 'M14 3h7v5h-7z', 'M14 12h7v9h-7z', 'M3 16h7v5H3z'],
  book: ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
  sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3 12h18', 'M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z'],
  folder: ['M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2z'],
  check: ['M22 11.08V12a10 10 0 1 1-5.93-9.14', 'M22 4 12 14.01l-3-3'],
  arrow: ['M5 12h14', 'M12 5l7 7-7 7'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  refresh: ['M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8', 'M21 3v5h-5', 'M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16', 'M8 16H3v5'],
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
const source = ref('checking') // checking | live | limited | offline
const updatedAt = ref(null)
const navOpen = ref(false)
const stats = ref({
  total_users: 0,
  total_books: 0,
  available_copies: 0,
  total_categories: 0,
  total_services: 0,
  total_faqs: 0,
})

/** ទាញស្ថិតិពិតពី MySQL។ បើ Staff API បរាជ័យ ប្រើតួលេខសាធារណៈជំនួស (limited) */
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
      source.value = 'offline' // ទុកជា "—" តាមគោលការណ៍ Zero-Demo
    }
  } finally {
    if (source.value !== 'offline') updatedAt.value = new Date()
    loading.value = false
  }
}

/* ================= Display helpers ================= */
const numberFmt = new Intl.NumberFormat('en-US')
/** staffOnly = តួលេខដែលមានតែក្នុង Staff API (មិនបង្ហាញពេល limited) */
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
  { key: 'users', icon: 'users', label: t('adminDash.statUsers'), value: show(stats.value.total_users, true) },
  { key: 'titles', icon: 'book', label: t('adminDash.statTitles'), value: show(stats.value.total_books) },
  { key: 'available', icon: 'check', label: t('adminDash.statAvailable'), value: show(stats.value.available_copies) },
  { key: 'categories', icon: 'folder', label: t('adminDash.statCategories'), value: show(stats.value.total_categories) },
])

const navItems = computed(() => [
  { to: '/admin/dashboard', icon: 'dashboard', label: t('adminDash.navDashboard') },
  { to: '/admin/books/management', icon: 'book', label: t('adminDash.navBooks') },
  { to: '/admin/services/management', icon: 'sliders', label: t('adminDash.navServices') },
  { to: '/admin/users', icon: 'users', label: t('adminDash.navUsers') },
])

const actions = computed(() => [
  { to: '/admin/books/management', icon: 'book', title: t('adminDash.navBooks'), desc: t('adminDash.cardBooksDesc') },
  { to: '/admin/services/management', icon: 'sliders', title: t('adminDash.navServices'), desc: t('adminDash.cardServicesDesc') },
  { to: '/admin/users', icon: 'users', title: t('adminDash.navUsers'), desc: t('adminDash.cardUsersDesc') },
  { to: '/', icon: 'globe', title: t('adminDash.cardPublicTitle'), desc: t('adminDash.cardPublicDesc') },
])

/* ================= User + Brand ================= */
const displayName = computed(() => user.value?.full_name || user.value?.name || 'System Admin')
const initials = computed(() =>
  displayName.value.trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0]).join('').toUpperCase(),
)
const roleLabel = computed(() => (user.value?.role === 'admin' ? t('adminDash.roleAdmin') : user.value?.role || ''))
const brandName = computed(() => (locale.value === 'km' ? 'សាកលវិទ្យាល័យ ចេនឡា' : 'Chenla University'))

/** ប្តូរភាសា - ដូច Navbar.vue (ចងចាំក្នុង localStorage) */
function setLanguage(lang) {
  if (locale.value === lang) return
  locale.value = lang
  localStorage.setItem('locale', lang)
}

/** ចាកចេញ - ប្រើ auth.logout ប្រសិនបើ Store មាន បើមិនមានហៅ API ផ្ទាល់ */
async function signOut() {
  try {
    if (typeof auth.logout === 'function') await auth.logout()
    else await api.post('/logout')
  } catch {
    // Token អាចផុតកំណត់រួច មិនប៉ះពាល់ការចាកចេញ
  }
  router.push({ name: 'login' })
}

function onKey(e) {
  if (e.key === 'Escape') navOpen.value = false
}
onMounted(() => {
  document.addEventListener('keydown', onKey)
  loadStats()
})
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="adm" :class="{ 'is-nav-open': navOpen }">
    <div class="adm-scrim" aria-hidden="true" @click="navOpen = false"></div>

    <!-- ===== Sidebar ===== -->
    <aside id="adm-sidebar" class="adm-side">
      <router-link to="/admin/dashboard" class="adm-brand" @click="navOpen = false">
        <span class="adm-brand__mark"><img :src="cluLogo" alt="CLU" width="40" height="40" /></span>
        <span class="adm-brand__text">
          <strong>{{ brandName }}</strong>
          <small>{{ t('adminDash.brandSub') }}</small>
        </span>
      </router-link>

      <nav class="adm-nav" :aria-label="t('adminDash.menuTitle')">
        <p class="adm-nav__title">{{ t('adminDash.menuTitle') }}</p>
        <router-link v-for="item in navItems" :key="item.to" :to="item.to" class="adm-nav__link" @click="navOpen = false">
          <Icon :name="item.icon" />
          <span>{{ item.label }}</span>
        </router-link>
        <hr class="adm-nav__rule" />
        <router-link to="/" class="adm-nav__link">
          <Icon name="globe" />
          <span>{{ t('adminDash.navPublic') }}</span>
        </router-link>
      </nav>

      <div class="adm-me">
        <span class="adm-me__avatar" aria-hidden="true">{{ initials }}</span>
        <span class="adm-me__text">
          <strong>{{ displayName }}</strong>
          <small>{{ roleLabel }}</small>
        </span>
        <button type="button" class="adm-iconbtn" :aria-label="t('adminDash.signOut')" :title="t('adminDash.signOut')" @click="signOut">
          <Icon name="logout" />
        </button>
      </div>
    </aside>

    <!-- ===== Main ===== -->
    <div class="adm-main">
      <header class="adm-top">
        <button
          type="button"
          class="adm-iconbtn adm-burger"
          :aria-label="navOpen ? t('adminDash.closeMenu') : t('adminDash.openMenu')"
          aria-controls="adm-sidebar"
          :aria-expanded="navOpen"
          @click="navOpen = !navOpen"
        >
          <Icon name="menu" />
        </button>

        <div class="adm-top__title">
          <h1>{{ t('adminDash.navDashboard') }}</h1>
          <p>{{ t('adminDash.breadcrumb') }} / {{ t('adminDash.navDashboard') }}</p>
        </div>

        <div class="adm-top__actions">
          <div class="adm-lang" role="group" :aria-label="t('adminDash.language')">
            <button type="button" :class="{ 'is-on': locale === 'en' }" :aria-pressed="locale === 'en'" @click="setLanguage('en')">EN</button>
            <button type="button" :class="{ 'is-on': locale === 'km' }" :aria-pressed="locale === 'km'" @click="setLanguage('km')">ខ្មែរ</button>
          </div>
          <button type="button" class="adm-iconbtn adm-iconbtn--line" :aria-label="t('adminDash.refresh')" :title="t('adminDash.refresh')" :disabled="loading" @click="loadStats">
            <Icon name="refresh" :class="{ 'is-spinning': loading }" />
          </button>
        </div>
      </header>

      <main class="adm-content">
        <p class="adm-welcome">
          {{ t('adminDash.welcome') }} <strong>{{ displayName }}</strong>
          <span v-if="user?.email">({{ user.email }})</span>
        </p>

        <div v-if="statusKey === 'offline'" class="adm-alert" role="alert">
          <span>{{ t('adminDash.statusOfflineHint') }}</span>
          <button type="button" @click="loadStats">{{ t('adminDash.refresh') }}</button>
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
              <h2>{{ t('adminDash.quickTitle') }}</h2>
              <p>{{ t('adminDash.quickSub') }}</p>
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
                <h2>{{ t('adminDash.statusTitle') }}</h2>
              </header>
              <div class="adm-status">
                <span class="adm-pill" :class="`is-${statusKey}`">
                  <i aria-hidden="true"></i>{{ t(`adminDash.status${statusKey.charAt(0).toUpperCase()}${statusKey.slice(1)}`) }}
                </span>
                <p>{{ statusHint }}</p>
                <small v-if="updatedLabel">{{ updatedLabel }}</small>
              </div>
            </section>

            <!-- Public service page content -->
            <section class="adm-panel">
              <header class="adm-panel__head adm-panel__head--row">
                <h2>{{ t('adminDash.contentTitle') }}</h2>
                <router-link to="/admin/services/management" class="adm-link">{{ t('adminDash.manage') }}</router-link>
              </header>
              <dl class="adm-figures">
                <div>
                  <dt>{{ t('adminDash.contentCards') }}</dt>
                  <dd :class="{ 'is-loading': loading }">{{ show(stats.total_services, true) }}</dd>
                </div>
                <div>
                  <dt>{{ t('adminDash.contentFaqs') }}</dt>
                  <dd :class="{ 'is-loading': loading }">{{ show(stats.total_faqs, true) }}</dd>
                </div>
              </dl>
            </section>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.adm {
  --maroon: #8a1538;
  --maroon-tint: #fbe9ef;
  --ink: #211a1f;
  --muted: #6f6670;
  --line: #ebe5e8;
  --bg: #f7f4f5;
  --surface: #fff;
  --ok: #1f7a4d;
  --ok-bg: #e5f4ec;
  --warn: #8a5a06;
  --warn-bg: #fcf0d8;
  --bad: #b3261e;
  --bad-bg: #fde8e6;

  display: grid;
  grid-template-columns: 264px minmax(0, 1fr);
  min-height: 100vh;
  background: var(--bg);
  color: var(--ink);
  line-height: 1.6;
}
.adm,
.adm * {
  box-sizing: border-box;
}
.adm :focus-visible {
  outline: 2px solid var(--maroon);
  outline-offset: 2px;
}
.adm-ico {
  width: 20px;
  height: 20px;
  flex: none;
}

/* ---------- Sidebar ---------- */
.adm-side {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100dvh;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 1.25rem 1rem;
  background: var(--maroon);
  color: #fff;
  overflow-y: auto;
}
.adm-side :focus-visible {
  outline-color: #fff;
}
.adm-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.25rem 0.5rem;
  color: #fff;
  text-decoration: none;
}
.adm-brand__mark {
  width: 44px;
  height: 44px;
  flex: none;
  display: grid;
  place-items: center;
  padding: 4px;
  background: #fff;
  border-radius: 12px;
}
.adm-brand__mark img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
.adm-brand__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.adm-brand__text strong {
  font-size: 0.95rem;
  line-height: 1.35;
}
.adm-brand__text small {
  font-size: 0.78rem;
  opacity: 0.8;
}
.adm-nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.adm-nav__title {
  margin: 0.5rem 0.75rem 0.25rem;
  font-size: 0.78rem;
  opacity: 0.7;
}
.adm-nav__link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 0.75rem;
  border-radius: 10px;
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.925rem;
  font-weight: 500;
  text-decoration: none;
  transition: background 0.15s;
}
.adm-nav__link:hover {
  background: rgba(255, 255, 255, 0.12);
}
.adm-nav__link.router-link-exact-active {
  background: var(--maroon-tint);
  color: var(--maroon);
  font-weight: 600;
}
.adm-nav__rule {
  width: 100%;
  margin: 0.5rem 0;
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
}
.adm-me {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  margin-top: auto;
  padding: 0.6rem;
  background: #fff;
  color: var(--ink);
  border-radius: 14px;
}
.adm-me__avatar {
  width: 38px;
  height: 38px;
  flex: none;
  display: grid;
  place-items: center;
  background: var(--maroon);
  color: #fff;
  border-radius: 50%;
  font-size: 0.85rem;
  font-weight: 700;
}
.adm-me__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.35;
}
.adm-me__text strong {
  font-size: 0.875rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.adm-me__text small {
  color: var(--muted);
  font-size: 0.75rem;
}
.adm-me .adm-iconbtn:focus-visible {
  outline-color: var(--maroon);
}

/* ---------- Buttons ---------- */
.adm-iconbtn {
  width: 38px;
  height: 38px;
  flex: none;
  display: inline-grid;
  place-items: center;
  padding: 0;
  background: transparent;
  color: var(--maroon);
  border: 0;
  border-radius: 10px;
  cursor: pointer;
}
.adm-iconbtn:hover:not(:disabled) {
  background: var(--maroon-tint);
}
.adm-iconbtn:disabled {
  cursor: progress;
  opacity: 0.6;
}
.adm-iconbtn--line {
  border: 1px solid var(--line);
  background: #fff;
}
.is-spinning {
  animation: adm-spin 0.9s linear infinite;
}
@keyframes adm-spin {
  to {
    transform: rotate(360deg);
  }
}

/* ---------- Topbar ---------- */
.adm-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.adm-top {
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.85rem 1.75rem;
  background: #fff;
  border-bottom: 1px solid var(--line);
}
.adm-burger {
  display: none;
}
.adm-top__title {
  flex: 1;
  min-width: 0;
}
.adm-top__title h1 {
  margin: 0;
  font-size: 1.2rem;
  font-weight: 700;
  line-height: 1.4;
}
.adm-top__title p {
  margin: 0;
  color: var(--muted);
  font-size: 0.8rem;
}
.adm-top__actions {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
.adm-lang {
  display: inline-flex;
  padding: 3px;
  background: var(--bg);
  border: 1px solid var(--line);
  border-radius: 10px;
}
.adm-lang button {
  padding: 0.25rem 0.7rem;
  background: transparent;
  color: var(--muted);
  border: 0;
  border-radius: 7px;
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
}
.adm-lang button.is-on {
  background: var(--maroon);
  color: #fff;
}

/* ---------- Content ---------- */
.adm-content {
  width: 100%;
  max-width: 1240px;
  padding: 1.5rem 1.75rem 2.5rem;
}
.adm-welcome {
  margin: 0 0 1.25rem;
  color: var(--muted);
}
.adm-welcome strong {
  color: var(--ink);
}
.adm-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
  padding: 0.8rem 1rem;
  background: var(--bad-bg);
  color: var(--bad);
  border-radius: 12px;
  font-size: 0.9rem;
}
.adm-alert button {
  padding: 0.35rem 0.8rem;
  background: var(--bad);
  color: #fff;
  border: 0;
  border-radius: 8px;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

/* Stat cards */
.adm-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1.25rem;
}
.adm-stat {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1.1rem 1.25rem;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
}
.adm-stat__icon {
  width: 44px;
  height: 44px;
  flex: none;
  display: grid;
  place-items: center;
  background: var(--maroon-tint);
  color: var(--maroon);
  border-radius: 12px;
}
.adm-stat__label {
  margin: 0;
  color: var(--muted);
  font-size: 0.85rem;
}
.adm-stat__value {
  margin: 0;
  font-size: 1.9rem;
  font-weight: 700;
  line-height: 1.25;
  font-variant-numeric: tabular-nums;
}
.is-loading {
  width: 4ch;
  color: transparent !important;
  background: var(--line);
  border-radius: 8px;
  animation: adm-pulse 1.2s ease-in-out infinite;
}
@keyframes adm-pulse {
  50% {
    opacity: 0.5;
  }
}

/* Panels */
.adm-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.7fr) minmax(0, 1fr);
  gap: 1rem;
  align-items: start;
}
.adm-col {
  display: grid;
  gap: 1rem;
}
.adm-panel {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 14px;
  overflow: hidden;
}
.adm-panel__head {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--line);
}
.adm-panel__head--row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.adm-panel__head h2 {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
}
.adm-panel__head p {
  margin: 0;
  color: var(--muted);
  font-size: 0.82rem;
}
.adm-link {
  color: var(--maroon);
  font-size: 0.85rem;
  font-weight: 600;
  text-decoration: none;
}
.adm-link:hover {
  text-decoration: underline;
}

/* Action rows */
.adm-actions {
  margin: 0;
  padding: 0;
  list-style: none;
}
.adm-actions li + li {
  border-top: 1px solid var(--line);
}
.adm-action {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem 1.25rem;
  color: inherit;
  text-decoration: none;
  transition: background 0.15s;
}
.adm-action:hover {
  background: #fcfafb;
}
.adm-action__icon {
  width: 42px;
  height: 42px;
  flex: none;
  display: grid;
  place-items: center;
  background: var(--maroon-tint);
  color: var(--maroon);
  border-radius: 12px;
}
.adm-action__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.adm-action__body strong {
  font-size: 0.95rem;
}
.adm-action__body span {
  color: var(--muted);
  font-size: 0.85rem;
}
.adm-action__go {
  color: var(--muted);
}
.adm-action:hover .adm-action__go {
  color: var(--maroon);
}

/* Status + figures */
.adm-status {
  display: grid;
  gap: 0.5rem;
  padding: 1rem 1.25rem 1.15rem;
}
.adm-status p {
  margin: 0;
  font-size: 0.9rem;
}
.adm-status small {
  color: var(--muted);
}
.adm-pill {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.2rem 0.7rem;
  background: var(--bg);
  color: var(--muted);
  border-radius: 999px;
  font-size: 0.82rem;
  font-weight: 600;
}
.adm-pill i {
  width: 8px;
  height: 8px;
  background: currentColor;
  border-radius: 50%;
}
.adm-pill.is-live {
  background: var(--ok-bg);
  color: var(--ok);
}
.adm-pill.is-limited {
  background: var(--warn-bg);
  color: var(--warn);
}
.adm-pill.is-offline {
  background: var(--bad-bg);
  color: var(--bad);
}
.adm-figures {
  display: grid;
  grid-template-columns: 1fr 1fr;
  margin: 0;
}
.adm-figures > div {
  padding: 1rem 1.25rem 1.15rem;
}
.adm-figures > div + div {
  border-left: 1px solid var(--line);
}
.adm-figures dt {
  color: var(--muted);
  font-size: 0.85rem;
}
.adm-figures dd {
  margin: 0;
  font-size: 1.6rem;
  font-weight: 700;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}

/* ---------- Responsive ---------- */
.adm-scrim {
  display: none;
}
@media (max-width: 1100px) {
  .adm-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .adm-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
@media (max-width: 900px) {
  .adm {
    grid-template-columns: minmax(0, 1fr);
  }
  .adm-side {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 20;
    width: 272px;
    transform: translateX(-100%);
    transition: transform 0.2s ease;
  }
  .is-nav-open .adm-side {
    transform: none;
  }
  .is-nav-open .adm-scrim {
    display: block;
    position: fixed;
    inset: 0;
    z-index: 15;
    background: rgba(33, 26, 31, 0.45);
  }
  .adm-burger {
    display: inline-grid;
  }
  .adm-top {
    padding: 0.75rem 1rem;
  }
  .adm-content {
    padding: 1.25rem 1rem 2rem;
  }
}
@media (max-width: 520px) {
  .adm-stats {
    grid-template-columns: minmax(0, 1fr);
  }
  .adm-action__go {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .adm-side,
  .adm-nav__link,
  .adm-action {
    transition: none;
  }
  .is-spinning,
  .is-loading {
    animation: none;
  }
}
</style>