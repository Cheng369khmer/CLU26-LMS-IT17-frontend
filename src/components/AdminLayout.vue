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
  chart: ['M3 3v18h18', 'M7 15l4-4 3 3 5-6']
}

const Icon = (props) =>
  h(
    'svg',
    { class: 'adm-ico', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' },
    (ICONS[props.name] || []).map((d) => h('path', { d })),
  )
Icon.props = ['name']

/* ================= State & Computed ================= */
const navOpen = ref(false)

const brandName = computed(() => (locale.value === 'km' ? 'សាកលវិទ្យាល័យ ចេនឡា' : 'Chenla University'))
const displayName = computed(() => user.value?.full_name || user.value?.name || 'System Admin')
const initials = computed(() => displayName.value.trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0]).join('').toUpperCase())
const roleLabel = computed(() => (user.value?.role === 'admin' ? 'Admin' : user.value?.role || ''))

// ម៉ឺនុយធម្មតា (មិនមាន dropdown)
const navItems = computed(() => [
  { to: '/admin/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/admin/books/management', icon: 'book', label: 'Books' },
  { to: '/admin/services/management', icon: 'sliders', label: 'Services' },
  { to: '/admin/reports', icon: 'chart', label: 'Reports' }
])

// ម៉ឺនុយ Users ជា Dropdown: 1) Users  2) Permission Matrix
const usersGroup = computed(() => ({
  label: 'Users',
  icon: 'users',
  children: [
    { to: '/admin/users', icon: 'users', label: 'Users' },
    { to: '/admin/permissions', icon: 'shield', label: 'Permission Matrix' }
  ]
}))

const usersGroupActive = computed(() =>
  usersGroup.value.children.some((c) => route.path === c.to || route.path.startsWith(c.to + '/')),
)
const usersOpen = ref(usersGroupActive.value)


// បើកដោយស្វ័យប្រវត្តិ ពេលចូលទំព័រក្នុងក្រុម Users
watch(
  () => route.path,
  () => {
    if (usersGroupActive.value) usersOpen.value = true
  },
)

const menu = computed(() => (isLibrarianPortal.value ? librarianMenu : adminMenu))

const pathOf = (to) => to.split('?')[0]
const groupActive = (g) => g.children.some((c) => route.path === pathOf(c.to))
const linkActive = (to) => route.path === pathOf(to) && (!to.includes('?') || to.endsWith(`code=${route.query.code || 'r1'}`))

const openGroup = ref('')
watch(() => route.path, () => {
  const active = menu.value.find((m) => m.children && groupActive(m))
  if (active) openGroup.value = active.label
}, { immediate: true })

// Header: ស្វែងរកទំព័រ, ការជូនដំណឹង, profile
const query = ref('')
const panel = ref('') // 'bell' | 'me' | ''
const notices = ref([])
watch(panel, async (v) => {
  if (v !== 'bell') return
  try {
    notices.value = (await api.get('/notifications')).data
  } catch {
    notices.value = []
  }
})
const pages = computed(() => menu.value.flatMap((m) => m.children || [m]))

function goSearch() {
  const q = query.value.trim().toLowerCase()
  const hit = q && pages.value.find((p) => p.label.toLowerCase().includes(q))
  if (hit) {
    router.push(hit.to)
    query.value = ''
  }
}
watch(() => route.fullPath, () => { panel.value = '' })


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

    <!-- ===== Sidebar ===== -->
    <aside id="adm-sidebar" class="adm-side">
      <router-link to="/admin/dashboard" class="adm-brand" @click="navOpen = false">
        <span class="adm-brand__mark"><img :src="cluLogo" alt="CLU" width="40" height="40" /></span>
        <span class="adm-brand__text">
          <strong>{{ brandName }}</strong>
          <small>Library Management</small>
        </span>
      </router-link>

      <nav class="adm-nav">
        <p class="adm-nav__title">MAIN MENU</p>

        <router-link v-for="item in navItems" :key="item.to" :to="item.to" class="adm-nav__link" @click="navOpen = false">
          <Icon :name="item.icon" />
          <span>{{ item.label }}</span>
        </router-link>

        <!-- Users (Dropdown) -->
        <div class="adm-group" :class="{ 'is-open': usersOpen }">
          <button
            type="button"
            class="adm-nav__link adm-nav__parent"
            :class="{ 'is-group-active': usersGroupActive }"
            :aria-expanded="usersOpen"
            aria-controls="adm-users-sub"
            @click="usersOpen = !usersOpen"
          >
            <Icon :name="usersGroup.icon" />
            <span>{{ usersGroup.label }}</span>
            <span class="adm-chev"><Icon name="chevron" /></span>
          </button>

          <div v-show="usersOpen" id="adm-users-sub" class="adm-sub">
            <router-link
              v-for="child in usersGroup.children"
              :key="child.to"
              :to="child.to"
              class="adm-nav__link adm-nav__sublink"
              @click="navOpen = false"
            >
              <Icon :name="child.icon" />
              <span>{{ child.label }}</span>
            </router-link>
          </div>
        </div>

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

    <!-- ===== Main Area ===== -->
    <div class="adm-main">
      <header class="adm-top">
        <button
          type="button"
          class="adm-iconbtn adm-burger"
          @click="navOpen = !navOpen"
        >
          <Icon name="menu" />
        </button>

        <div class="adm-top__title">
          <!-- Dynamic Title ទាញពី Router Meta -->
          <h1>{{ $route.meta.title || 'Admin Portal' }}</h1>
          <p>Chenla University / {{ $route.meta.title }}</p>
        </div>

        <div class="adm-top__actions">
<<<<<<< Updated upstream
=======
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
              <div v-for="n in notices" :key="n.id"><strong>{{ n.title }}</strong><p>{{ n.body }}</p></div>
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

>>>>>>> Stashed changes
          <div class="adm-lang" role="group">
            <button type="button" :class="{ 'is-on': locale === 'en' }" @click="setLanguage('en')">EN</button>
            <button type="button" :class="{ 'is-on': locale === 'km' }" @click="setLanguage('km')">ខ្មែរ</button>
          </div>
        </div>
      </header>

      <!-- ទីតាំងបង្ហាញផ្ទាំងកូនៗ (Dashboard, Books, Services...) -->
      <router-view />

    </div>
  </div>
</template>