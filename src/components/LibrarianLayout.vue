<template>
  <div class="adm" :class="{ 'is-nav-open': navOpen }">
    <aside class="adm-side">
      <RouterLink to="/librarian/dashboard" class="adm-brand">
        <span class="adm-brand__mark">
          <img :src="logo" alt="" />
        </span>
        <span class="adm-brand__text">
          <strong>Chenla University</strong>
          <small>{{ t('librarianDash.brandSub') }}</small>
        </span>
      </RouterLink>

      <nav class="adm-nav" :aria-label="t('adminDash.menuTitle')">
        <p class="adm-nav__title">{{ t('adminDash.menuTitle') }}</p>
        <RouterLink v-for="item in navItems" :key="item.key" :to="`/librarian/${item.path}`" class="adm-nav__link" @click="navOpen = false">
          <svg class="adm-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="item.icon" /></svg>
          {{ t(`librarianDash.nav.${item.key}`) }}
        </RouterLink>
        <hr class="adm-nav__rule" />
        <RouterLink to="/" class="adm-nav__link">
          <svg class="adm-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3c-5 5-5 13 0 18M12 3c5 5 5 13 0 18" /></svg>
          {{ t('librarianDash.nav.public') }}
        </RouterLink>
      </nav>

      <div v-if="user" class="adm-me" style="margin-top: auto">
        <span class="adm-me__avatar">{{ initials }}</span>
        <span class="adm-me__text">
          <strong>{{ user.name || user.email }}</strong>
          <small>{{ user.role }}</small>
        </span>
        <button type="button" class="adm-iconbtn" :title="t('adminDash.signOut')" :aria-label="t('adminDash.signOut')" @click="handleLogout">
          <svg class="adm-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 4H4v16h5M15 8l4 4-4 4M19 12H9" /></svg>
        </button>
      </div>
    </aside>

    <div class="adm-scrim" @click="navOpen = false" />

    <div class="adm-main">
      <header class="adm-top">
        <button type="button" class="adm-iconbtn adm-iconbtn--line adm-burger" :aria-label="t('adminDash.openMenu')" @click="navOpen = true">☰</button>
        <div class="adm-top__title">
          <h1>{{ pageTitle }}</h1>
          <p>Chenla University / {{ pageTitle }}</p>
        </div>
        <div class="adm-lang" role="group" :aria-label="t('adminDash.language')">
          <button type="button" :class="{ 'is-on': locale === 'en' }" @click="setLocale('en')">EN</button>
          <button type="button" :class="{ 'is-on': locale === 'km' }" @click="setLocale('km')">ខ្មែរ</button>
        </div>
      </header>
      <RouterView />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuth } from '../stores/auth'
import logo from '../assets/clu-logo.png'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const { user, logout } = useAuth()
const navOpen = ref(false)

const navItems = [
  { key: 'dashboard', path: 'dashboard', icon: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z' },
  { key: 'books', path: 'books', icon: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1v14' },
  { key: 'taxonomies', path: 'taxonomies', icon: 'M3 6h6l2 2h10v11H3z' },
  { key: 'students', path: 'students', icon: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-8 14-8 14 0M16 4a4 4 0 0 1 0 7M18 15c3 1 4 3 4 6' },
  { key: 'circulation', path: 'circulation', icon: 'M4 8h14l-4-4M20 16H6l4 4' },
  { key: 'fines', path: 'fines', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2' },
  { key: 'reports', path: 'reports', icon: 'M4 4v16h16M7 15l4-5 3 3 5-6' },
  { key: 'digital', path: 'digital-books', icon: 'M3 5h18v12H3zM8 21h8M12 17v4' },
  { key: 'services', path: 'services/management', icon: 'M5 4v16M12 4v16M19 4v16M3 9h4M10 15h4M17 8h4' },
]

const pageTitle = computed(() => {
  const item = navItems.find((i) => route.path === `/librarian/${i.path}`)
  return item ? t(`librarianDash.nav.${item.key}`) : t('librarianDash.title')
})

const initials = computed(() => (user.value?.name || user.value?.email || 'LB').trim().slice(0, 2).toUpperCase())

function setLocale(lang) {
  locale.value = lang
  localStorage.setItem('locale', lang)
  document.documentElement.lang = lang
}

function handleLogout() {
  logout()
  router.push('/login')
}
</script>