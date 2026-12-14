<script setup>
import { ref, computed, h, onMounted, onBeforeUnmount } from 'vue'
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
  globe: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z', 'M3 12h18', 'M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z'],
  logout: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'M16 17l5-5-5-5', 'M21 12H9'],
  menu: ['M4 6h16', 'M4 12h16', 'M4 18h16']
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

const navItems = computed(() => [
  { to: '/admin/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/admin/books/management', icon: 'book', label: 'Books' },
  { to: '/admin/services/management', icon: 'sliders', label: 'Services' },
  { to: '/admin/users', icon: 'users', label: 'Users' }
])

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