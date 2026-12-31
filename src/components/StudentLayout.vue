<script setup>
import { computed } from 'vue'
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
</script>

<template>
  <div class="sp">
    <aside class="sp-side">
      <div class="sp-brand">
        <img :src="cluLogo" alt="CLU" width="40" height="40" />
        <span><b>Chenla LMS Online</b><small>{{ t('studentPortal.portal') }}</small></span>
      </div>
      <p class="sp-label">{{ t('studentPortal.menu') }}</p>
      <nav>
        <RouterLink v-for="l in links" :key="l[0]" :to="l[0]"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="l[2]" /></svg>{{ t(`studentPortal.${l[1]}`) }}</RouterLink>
      </nav>
      <div class="sp-user">
        <span class="sp-avatar">{{ initials }}</span>
        <b>{{ name }}</b>
        <button type="button" :title="t('studentPortal.signOut')" :aria-label="t('studentPortal.signOut')" @click="signOut">⇥</button>
      </div>
    </aside>
    <div class="sp-main">
      <header class="sp-top">
        <div><h1>{{ title }}</h1><small>{{ t('studentPortal.portal') }} / {{ title }}</small></div>
        <div class="sp-lang">
          <button type="button" :class="{ on: locale === 'en' }" @click="setLanguage('en')">EN</button>
          <button type="button" :class="{ on: locale === 'km' }" @click="setLanguage('km')">ខ្មែរ</button>
        </div>
      </header>
      <RouterView />
    </div>
  </div>
</template>
