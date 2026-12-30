<script setup>
import { ref, computed, h, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuth } from '../stores/auth'
import cluLogo from '../assets/clu-logo.png'

const { t, locale } = useI18n()
const router = useRouter()
const route = useRoute()
const auth = useAuth()
const { user } = auth

/* ================= Icons ================= */
const ICONS = {
  dashboard: ['M3 3h7v9H3z', 'M14 3h7v5h-7z', 'M14 12h7v9h-7z', 'M3 16h7v5H3z'],
  book: ['M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z', 'M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z'],
  sliders: ['M4 21v-7', 'M4 10V3', 'M12 21v-9', 'M12 8V3', 'M20 21v-5', 'M20 12V3', 'M1 14h6', 'M9 8h6', 'M17 16h6'],
  users: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M22 21v-2a4 4 0 0 0-3-3.87', 'M16 3.13a4 4 0 0 1 0 7.75'],
  shield: ['M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z', 'M9 12l2 2 4-4'],
  chevron: ['M6 9l6 6 6-6'],
  globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3 12h18', 'M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16'],
  chart: ['M3 3v18h18', 'M7 15l4-4 3 3 5-6'],
  tag: ['M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z', 'M7 7h.01'],
  repeat: ['M17 1l4 4-4 4', 'M3 11V9a4 4 0 0 1 4-4h14', 'M7 23l-4-4 4-4', 'M21 13v2a4 4 0 0 1-4 4H3'],
  alert: ['M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z', 'M12 9v4', 'M12 17h.01'],
  bars: ['M18 20V10', 'M12 20V4', 'M6 20v-6'],
  monitor: ['M2 3h20v14H2z', 'M8 21h8', 'M12 17v4'],
}

const Icon = (props) =>
  h(
    'svg',
    {
      class: 'adm-ico',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': 2,
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    },
    (ICONS[props.name] || []).map((d) => h('path', { d })),
  )
Icon.props = ['name']

/* ================= State & Computed ================= */
const navOpen = ref(false)

const brandName = computed(() => (locale.value === 'km' ? 'សាកលវិទ្យាល័យ ចេនឡា' : 'Chenla University'))
const displayName = computed(() => user.value?.full_name || user.value?.name || 'System Admin')
const initials = computed(() =>
  displayName.value
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => Array.from(w)[0])
    .join('')
    .toUpperCase(),
)
const roleLabel = computed(() => ({ admin: 'Admin', librarian: 'Librarian', library: 'Librarian' })[user.value?.role] || user.value?.role || '')

const isLibrarianPortal = computed(() => route.path.startsWith('/librarian'))
const home = computed(() => (isLibrarianPortal.value ? '/librarian/dashboard' : '/admin/dashboard'))

const reportGroup = (base) => ({
  label: 'Reports & Documents',
  icon: 'chart',
  children: [
    { to: `${base}/reports?code=r1`, icon: 'chart', label: 'Book inventory' },
    { to: `${base}/reports?code=r2`, icon: 'chart', label: 'By category' },
    { to: `${base}/reports?code=r3`, icon: 'chart', label: 'Low stock' },
    { to: `${base}/reports/borrowing`, icon: 'chart', label: 'Borrowing' },
    { to: `${base}/reports/returns`, icon: 'chart', label: 'Returns' },
    { to: `${base}/reports/payments`, icon: 'chart', label: 'Payments' },
    { to: `${base}/reports/overdue`, icon: 'chart', label: 'Overdue & fines' },
  ],
})

const adminMenu = [
  { to: '/admin/dashboard', icon: 'dashboard', label: 'Dashboard' },
  {
    label: 'User Management',
    icon: 'users',
    children: [
      { to: '/admin/users', icon: 'users', label: 'Users' },
      { to: '/admin/permissions', icon: 'shield', label: 'Roles & Permissions' },
    ],
  },
  {
    label: 'Library',
    icon: 'book',
    children: [
      { to: '/admin/books/management', icon: 'book', label: 'Books' },
      { to: '/admin/services/management', icon: 'sliders', label: 'Services' },
    ],
  },
  reportGroup('/admin'),
  {
    label: 'Logs',
    icon: 'shield',
    children: [
      { to: '/admin/audit-logs', icon: 'shield', label: 'Audit Log' },
      { to: '/admin/login-history', icon: 'logout', label: 'Login History' },
    ],
  },
  {
    label: 'System',
    icon: 'sliders',
    children: [
      { to: '/admin/settings', icon: 'sliders', label: 'System Settings' },
      { to: '/admin/backup', icon: 'sliders', label: 'Backup / Restore' },
    ],
  },
  { to: '/admin/announcements', icon: 'globe', label: 'Announcements' },
]

const librarianMenu = [
  { to: '/librarian/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/librarian/books', icon: 'book', label: 'Manage Books' },
  { to: '/librarian/taxonomies', icon: 'tag', label: 'Categories & Authors' },
  { to: '/librarian/students', icon: 'users', label: 'Students' },
  { to: '/librarian/circulation', icon: 'repeat', label: 'Circulation' },
  { to: '/librarian/fines', icon: 'alert', label: 'Overdue & Fines' },
  { to: '/librarian/reports', icon: 'bars', label: 'Reports' },
  { to: '/librarian/digital-books', icon: 'monitor', label: 'Digital Books' },
  { to: '/librarian/services/management', icon: 'sliders', label: 'Services' },
]

const menu = computed(() => (isLibrarianPortal.value ? librarianMenu : adminMenu))

const pathOf = (to) => to.split('?')[0]
const groupActive = (g) => g.children.some((c) => route.path === pathOf(c.to))
const linkActive = (to) => route.path === pathOf(to) && (!to.includes('?') || to.endsWith(`code=${route.query.code || 'r1'}`))

const openGroup = ref('')
watch(
  () => route.path,
  () => {
    const active = menu.value.find((m) => m.children && groupActive(m))
    if (active) openGroup.value = active.label
  },
  { immediate: true },
)

// Header: ស្វែងរកទំព័រ, ការជូនដំណឹង, profile
const query = ref('')
const panel = ref('') // 'bell' | 'me' | ''
const notices = ref([])
const pages = computed(() => menu.value.flatMap((m) => m.children || [m]))

watch(panel, async (v) => {
  if (v !== 'bell') return
  try {
    notices.value = (await api.get('/notifications')).data
  } catch {
    notices.value = []
  }
})

function goSearch() {
  const q = query.value.trim().toLowerCase()
  const hit = q && pages.value.find((p) => p.label.toLowerCase().includes(q))
  if (hit) {
    router.push(hit.to)
    query.value = ''
  }
}

watch(
  () => route.fullPath,
  () => {
    panel.value = ''
  },
)

/* ================= Methods ================= */
function setLanguage(lang) {
  if (locale.value === lang) return
  locale.value = lang
  localStorage.setItem('locale', lang)
}

async function signOut() {
  try {
    if (typeof auth.logout === 'function') await auth.logout()
    else await api.post('/logout')
  } catch {}
  router.push({ name: 'login' })
}

function onKey(e) {
  if (e.key === 'Escape') navOpen.value = false
}

onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="adm" :class="{ 'is-nav-open': navOpen }">
    <div class="adm-scrim" aria-hidden="true" @click="navOpen = false"></div>

    <aside id="adm-sidebar" class="adm-side">
      <router-link :to="home" class="adm-brand" @click="navOpen = false">
        <span class="adm-brand__mark"><img :src="cluLogo" alt="CLU" width="40" height="40" /></span>
        <span class="adm-brand__text">
          <strong>{{ brandName }}</strong>
          <small>Library Management</small>
        </span>
      </router-link>

      <nav class="adm-nav">
        <p class="adm-nav__title">MAIN MENU</p>

        <template v-for="item in menu" :key="item.label">
          <router-link
            v-if="!item.children"
            :to="item.to"
            class="adm-nav__link"
            :class="{ 'router-link-active': route.path.startsWith(`${item.to}/`) }"
            @click="navOpen = false"
          >
            <Icon :name="item.icon" />
            <span>{{ item.label }}</span>
          </router-link>

          <div v-else class="adm-group" :class="{ 'is-open': openGroup === item.label }">
            <button
              type="button"
              class="adm-nav__link adm-nav__parent"
              :class="{ 'is-group-active': groupActive(item) }"
              :aria-expanded="openGroup === item.label"
              @click="openGroup = openGroup === item.label ? '' : item.label"
            >
              <Icon :name="item.icon" />
              <span>{{ item.label }}</span>
              <span class="adm-chev"><Icon name="chevron" /></span>
            </button>

            <div v-show="openGroup === item.label" class="adm-sub">
              <router-link
                v-for="child in item.children"
                :key="child.to"
                :to="child.to"
                class="adm-nav__link adm-nav__sublink"
                active-class=""
                exact-active-class=""
                :class="{ 'router-link-active router-link-exact-active': linkActive(child.to) }"
                @click="navOpen = false"
              >
                <Icon :name="child.icon" />
                <span>{{ child.label }}</span>
              </router-link>
            </div>
          </div>
        </template>

        <hr class="adm-nav__rule" />
        <router-link to="/" class="adm-nav__link">
          <Icon name="globe" />
          <span>Public Website</span>
        </router-link>
      </nav>

      <div class="adm-me">
        <span class="adm-me__avatar" aria-hidden="true">{{ initials }}</span>
        <span class="adm-me__text">
          <strong>{{ displayName }}</strong>
          <small>{{ roleLabel }}</small>
        </span>
        <button type="button" class="adm-iconbtn" aria-label="Sign Out" title="Sign Out" @click="signOut">
          <Icon name="logout" />
        </button>
      </div>
    </aside>

    <div class="adm-main">
      <header class="adm-top">
        <button type="button" class="adm-iconbtn adm-burger" @click="navOpen = !navOpen">
          <Icon name="menu" />
        </button>

        <div class="adm-top__title">
          <h1>{{ $route.meta.title || 'Library Portal' }}</h1>
          <p>Chenla University / {{ $route.meta.title }}</p>
        </div>

        <div class="adm-top__actions">
          <form class="hd-search" @submit.prevent="goSearch">
            <input v-model="query" list="hd-pages" placeholder="Search pages..." aria-label="Search pages" />
            <datalist id="hd-pages">
              <option v-for="p in pages" :key="p.to" :value="p.label" />
            </datalist>
          </form>

          <div class="hd-wrap">
            <button type="button" class="hd-btn" aria-label="Notifications" @click="panel = panel === 'bell' ? '' : 'bell'">🔔</button>
            <div v-if="panel === 'bell'" class="hd-pop">
              <p v-if="!notices.length">No notifications yet.</p>
              <div v-for="n in notices" :key="n.id">
                <strong>{{ n.title }}</strong>
                <p>{{ n.body }}</p>
              </div>
            </div>
          </div>

          <div class="hd-wrap">
            <button type="button" class="hd-btn hd-avatar" aria-label="Profile" @click="panel = panel === 'me' ? '' : 'me'">{{ initials }}</button>
            <div v-if="panel === 'me'" class="hd-pop">
              <strong>{{ displayName }}</strong>
              <small>{{ roleLabel }}</small>
              <button type="button" class="hd-btn" @click="signOut">Sign out</button>
            </div>
          </div>

          <div class="adm-lang" role="group">
            <button type="button" :class="{ 'is-on': locale === 'en' }" @click="setLanguage('en')">EN</button>
            <button type="button" :class="{ 'is-on': locale === 'km' }" @click="setLanguage('km')">ខ្មែរ</button>
          </div>
        </div>
      </header>

      <router-view />
    </div>
  </div>
</template>

<style scoped>
.adm-top__actions { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.hd-search input { padding: 8px 12px; border: 1px solid #e2e4ea; border-radius: 8px; background: #f5f6f9; font: inherit; width: 220px; }
.hd-wrap { position: relative; }
.hd-btn { min-width: 38px; height: 38px; padding: 0 10px; border: 1px solid #e2e4ea; border-radius: 8px; background: #fff; cursor: pointer; font: inherit; }
.hd-avatar { border-radius: 50%; background: #fde8ec; color: #8a1538; font-weight: 700; }
.hd-pop { position: absolute; right: 0; top: 46px; z-index: 30; min-width: 200px; padding: 14px; display: flex; flex-direction: column; gap: 8px; background: #fff; color: #16243f; border: 1px solid #e2e4ea; border-radius: 10px; box-shadow: 0 8px 24px rgba(0,0,0,.12); }
@media (max-width: 700px) { .hd-search { display: none; } }
</style>