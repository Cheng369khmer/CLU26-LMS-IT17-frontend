<script setup>
import NotificationBell from './NotificationBell.vue'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuth } from '../stores/auth'
import cluLogo from '../assets/clu-logo.png'

const { t, locale } = useI18n()
const { user, logout } = useAuth()
const route = useRoute()
const router = useRouter()
const links = [
  ['/student/dashboard', 'dashboard', 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'],
  ['/physical-books', 'search', 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4'],
  ['/borrow-request', 'borrowRequest', 'M6 4h12v17H6zM9 2h6v4H9zM9 12h6M12 9v6'],
  ['/my-books', 'borrowed', 'M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z'],
  ['/reservations', 'reservations', 'M6 3h12v18l-6-4-6 4z'],
  ['/my-reports', 'history', 'M3 12a9 9 0 1 0 3-6.7M3 4v5h5M12 8v5l3 2'],
  ['/digital-books', 'digital', 'M3 4h18v12H3zM8 20h8M12 16v4'],
  ['/account', 'profile', 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21a8 8 0 0 1 16 0'],
]
const title = computed(() => t(`studentPortal.${links.find((l) => l[0] === route.path)?.[1] || 'portal'}`))
const name = computed(() => user.value?.full_name || user.value?.name || '')
const initials = computed(() => name.value.split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase())

function setLanguage(lang) {
  locale.value = lang
  localStorage.setItem('locale', lang)
}
async function signOut() {
  await logout()
  router.push('/login')
}

// Same header tools as the admin layout: mobile menu, page search, popups
const navOpen = ref(false)
const panel = ref('') // '', 'bell' or 'me'
const query = ref('')

// Choosing a suggestion opens that page right away
function pickPage() {
  if (links.some((l) => t(`studentPortal.${l[1]}`) === query.value)) goSearch()
}
function goSearch() {
  const q = query.value.trim().toLowerCase()
  const hit = q && links.find((l) => t(`studentPortal.${l[1]}`).toLowerCase().includes(q))
  if (hit) router.push(hit[0])
  query.value = ''
}
watch(() => route.path, () => { navOpen.value = false; panel.value = '' })
</script>

<template>
  <!-- Reuses the admin layout classes so both portals look the same -->
  <div class="adm" :class="{ 'is-nav-open': navOpen }">
    <div class="adm-scrim" aria-hidden="true" @click="navOpen = false"></div>

    <aside class="adm-side">
      <RouterLink to="/student/dashboard" class="adm-brand">
        <span class="adm-brand__mark"><img :src="cluLogo" alt="CLU" width="40" height="40" /></span>
        <span class="adm-brand__text"><strong>{{ t('layout.brand') }}</strong><small>{{ t('studentPortal.portal') }}</small></span>
      </RouterLink>

      <nav class="adm-nav">
        <p class="adm-nav__title">{{ t('layout.mainMenu') }}</p>
        <RouterLink v-for="l in links" :key="l[0]" :to="l[0]" class="adm-nav__link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="l[2]" /></svg>
          <span>{{ t(`studentPortal.${l[1]}`) }}</span>
        </RouterLink>
        <hr class="adm-nav__rule" />
        <RouterLink to="/" class="adm-nav__link">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z" /></svg>
          <span>{{ t('layout.publicWebsite') }}</span>
        </RouterLink>
      </nav>

      <div class="adm-me">
        <span class="adm-me__avatar" aria-hidden="true">{{ initials }}</span>
        <span class="adm-me__text"><strong>{{ name }}</strong><small>{{ t('adminUsers.roles.student') }}</small></span>
        <button type="button" class="adm-iconbtn" :aria-label="t('layout.signOut')" :title="t('layout.signOut')" @click="signOut">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" /></svg>
        </button>
      </div>
    </aside>

    <div class="adm-main">
      <header class="adm-top">
        <button type="button" class="adm-iconbtn adm-burger" :aria-label="t('layout.menu')" @click="navOpen = !navOpen">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        </button>
        <div class="adm-top__title">
          <h1>{{ title }}</h1>
          <p>{{ t('layout.brand') }} / {{ title }}</p>
        </div>

        <div class="adm-top__actions">
          <form class="hd-search" @submit.prevent="goSearch">
            <input v-model="query" @input="pickPage" list="sp-pages" :placeholder="t('layout.searchPlaceholder')" :aria-label="t('layout.searchPages')" />
            <datalist id="sp-pages">
              <option v-for="l in links" :key="l[0]" :value="t(`studentPortal.${l[1]}`)" />
            </datalist>
          </form>

          <NotificationBell />

          <!-- Profile card -->
          <div class="hd-wrap">
            <button type="button" class="hd-btn hd-avatar" :aria-label="t('layout.profile')" @click="panel = panel === 'me' ? '' : 'me'">{{ initials }}</button>
            <div v-if="panel === 'me'" class="hd-pop">
              <strong>{{ name }}</strong>
              <small>{{ user?.email }}</small>
              <RouterLink to="/account">{{ t('studentPortal.profile') }}</RouterLink>
              <RouterLink to="/my-reports">{{ t('studentPortal.history') }}</RouterLink>
              <button type="button" class="hd-btn" @click="signOut">{{ t('layout.signOut') }}</button>
            </div>
          </div>

          <div class="adm-lang" role="group" :aria-label="t('layout.language')">
            <button type="button" :class="{ 'is-on': locale === 'en' }" @click="setLanguage('en')">EN</button>
            <button type="button" :class="{ 'is-on': locale === 'km' }" @click="setLanguage('km')">ខ្មែរ</button>
          </div>
        </div>
      </header>

      <RouterView />
    </div>
  </div>
</template>
