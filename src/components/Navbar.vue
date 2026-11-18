<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import UserMenu from './UserMenu.vue'
import { useAuth } from '../stores/auth'
import cluLogo from '../assets/clu-logo.png'

const emit = defineEmits(['language-change'])

const route = useRoute()
const { isLoggedIn } = useAuth()
const menuOpen = ref(false)
const openDropdown = ref(null) // key of the dropdown that is open (click / tap)
const language = ref('km')

function setLanguage(lang) {
  if (language.value === lang) return
  language.value = lang
  emit('language-change', lang)
}

/* ================= NAVBAR : menu links ================= */
const links = [
  { key: 'home', label: 'Home', to: '/' },
  {
    key: 'books',
    label: 'Books',
    children: [
      { key: 'physical', label: 'Physical Books', to: '/physical-books' },
      { key: 'digital', label: 'Digital Books', to: '/digital-books' },
    ],
  },
  { key: 'categories', label: 'Categories', to: { path: '/', hash: '#categories' } },
  { key: 'service', label: 'Service', to: '/service' },
  { key: 'about', label: 'About', to: '/about' },
  { key: 'contact', label: 'Contact Us', to: '/contact' },
]

// Which menu item is highlighted for the current page
const activeKey = computed(() => {
  if (route.name === 'home') return route.hash === '#categories' ? 'categories' : 'home'
  return route.name
})
const isGroupActive = (l) => l.children.some((c) => c.key === activeKey.value)

function toggleDropdown(key) {
  openDropdown.value = openDropdown.value === key ? null : key
}
function closeAll() {
  openDropdown.value = null
  menuOpen.value = false
}

// Close the dropdown when clicking anywhere else, or pressing Esc
function onDocClick(e) {
  if (!e.target.closest('.nav__dropdown')) openDropdown.value = null
}
function onKey(e) {
  if (e.key === 'Escape') openDropdown.value = null
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <header class="navbar">
    <div class="navbar__inner">
      <!-- Logo -->
      <router-link to="/" class="logo" aria-label="Chenla University Library">
        <span class="seal">
          <img :src="cluLogo" alt="" class="seal__logo" />
        </span>
        <span class="logo__text">
          <span class="logo__kh">សាកលវិទ្យាល័យ ចេនឡា</span>
          <span class="logo__en">CHENLA UNIVERSITY</span>
          <span class="logo__sub">LIBRARY MANAGEMENT SYSTEM</span>
        </span>
      </router-link>

      <!-- ================= NAVBAR ================= -->
      <nav class="nav" :class="{ 'nav--open': menuOpen }" aria-label="Main">
        <template v-for="l in links" :key="l.key">
          <!-- Dropdown item -->
          <div v-if="l.children" class="nav__dropdown" :class="{ 'is-open': openDropdown === l.key }">
            <button
              type="button"
              :class="['nav__item', 'nav__trigger', { 'nav__item--active': isGroupActive(l) }]"
              aria-haspopup="true"
              :aria-expanded="openDropdown === l.key"
              @click="toggleDropdown(l.key)"
            >
              {{ l.label }}
              <svg class="nav__chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>
            <div class="dropdown__menu">
              <div class="dropdown__panel">
                <router-link
                  v-for="c in l.children"
                  :key="c.key"
                  :to="c.to"
                  :class="['dropdown__item', { 'dropdown__item--active': c.key === activeKey }]"
                  @click="closeAll"
                >{{ c.label }}</router-link>
              </div>
            </div>
          </div>

          <!-- Normal item -->
          <router-link
            v-else
            :to="l.to"
            :class="['nav__item', { 'nav__item--active': l.key === activeKey }]"
            :aria-current="l.key === activeKey ? 'page' : undefined"
            @click="closeAll"
          >{{ l.label }}</router-link>
        </template>
      </nav>
      <!-- ================= END NAVBAR ================= -->

      <!-- Language + auth buttons -->
      <div class="actions">
        <!-- Logged in: flag, bell, avatar menu -->
        <UserMenu v-if="isLoggedIn" :language="language" @toggle-language="setLanguage(language === 'km' ? 'en' : 'km')" />

        <!-- Logged out: language + login / register buttons -->
        <template v-else>
          <div class="lang" role="group" aria-label="Language">
          <button type="button" :class="{ 'is-on': language === 'km' }" @click="setLanguage('km')">ខ្មែរ</button>
          <span aria-hidden="true">|</span>
          <button type="button" :class="{ 'is-on': language === 'en' }" @click="setLanguage('en')">EN</button>
        </div>
        <router-link to="/login" class="btn btn--secondary actions__login">ចូលប្រព័ន្ធ</router-link>
        <router-link to="/register" class="btn btn--primary">ចុះឈ្មោះសមាជិក</router-link>
        </template>
        <button
          type="button"
          class="menu-toggle"
          :aria-expanded="menuOpen"
          aria-label="Toggle menu"
          @click="menuOpen = !menuOpen"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
/* Tokens live on the root element, so this file works on its own. */
.navbar {
  --accent: #8a1538;
  --accent-dark: #730f2e;
  --gold: #fbbf24;
  --gold-deep: #c8962a;
  --white: #ffffff;
  --border: #e4e8ee;
  --border-strong: #d5dbe5;
  --surface: #f5f7fa;
  --surface-2: #e5e9f0;
  --ink: #15263f;
  --navy-line: #2b3e5c;

  position: sticky;
  top: 0;
  z-index: 100;
  background: var(--white);
  border-bottom: 1px solid var(--border);
  color: var(--ink);
  font-family: 'Kantumruy Pro', system-ui, -apple-system, 'Segoe UI', sans-serif;
  line-height: 1.7;
}
.navbar *,
.navbar *::before,
.navbar *::after { box-sizing: border-box; }
.navbar a { color: inherit; text-decoration: none; }
.navbar button { font: inherit; color: inherit; cursor: pointer; }
.navbar img { display: block; }
.navbar :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.navbar__inner {
  position: relative;
  display: grid;
  grid-template-columns: 1fr auto 1fr; /* left | center | right */
  align-items: center;
  gap: 16px;
  max-width: 1440px;
  margin: 0 auto;
  padding: 21px 40px 11px 40px;
}

/* ---------- Logo ---------- */
.logo { display: flex; align-items: center; gap: 10px; height: 60px; justify-self: start; }
.seal {
  position: relative;
  flex: none;
  width: 38px;
  height: 38px;
  background: var(--gold);
  border: 2px solid var(--gold-deep);
  border-radius: 19px;
}
.seal__logo { position: absolute; left: -2px; top: -2px; width: 38px; height: 38px; object-fit: cover; border-radius: 50%; }
.logo__text {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1px;
  font-weight: 700;
  line-height: 1.1;
  white-space: nowrap;
}
.logo__kh { font-size: 14px; letter-spacing: 0.42px; color: var(--accent); }
.logo__en { font-size: 12px; letter-spacing: 0.36px; color: var(--navy-line); }
.logo__sub { font-size: 8px; letter-spacing: 0.64px; color: var(--accent); }

/* ================= NAVBAR : styles ================= */
.nav { display: flex; align-items: center; gap: 24px; padding: 11px 24px; }
.nav__item {
  padding: 4px 0;
  font-weight: 500;
  white-space: nowrap;
  border-bottom: 3px solid transparent;
  transition: color 0.15s;
}
.nav__item:hover { color: var(--accent); }
.nav__item--active { font-weight: 600; color: var(--accent); border-bottom-color: var(--accent); }

/* ---------- Dropdown ---------- */
.nav__dropdown { position: relative; }
.nav__trigger {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border-top: 0;
  border-left: 0;
  border-right: 0;
  font-weight: 500;
}
.nav__trigger:hover { color: var(--accent); }
.nav__chevron { transition: transform 0.15s; }
.nav__dropdown.is-open .nav__chevron { transform: rotate(180deg); }

.dropdown__menu {
  display: none;
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-50%);
  z-index: 30;
  min-width: 210px;
  padding-top: 8px; /* invisible bridge so hover is not lost */
}
.dropdown__panel {
  display: flex;
  flex-direction: column;
  padding: 8px;
  background: var(--white);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: 0 10px 15px rgba(21, 38, 63, 0.12);
}
.dropdown__item {
  padding: 10px 14px;
  border-radius: 8px;
  font-weight: 500;
  white-space: nowrap;
  transition: background-color 0.15s, color 0.15s;
}
.dropdown__item:hover { background: var(--surface); color: var(--accent); }
.dropdown__item--active { background: var(--surface); color: var(--accent); font-weight: 600; }

.nav__dropdown.is-open .dropdown__menu { display: block; }
/* Open on hover for mouse users on desktop */
@media (hover: hover) and (min-width: 1281px) {
  .nav__dropdown:hover .dropdown__menu { display: block; }
  .nav__dropdown:hover .nav__chevron { transform: rotate(180deg); }
}

/* ---------- Language + buttons ---------- */
.actions { display: flex; min-width: 0; align-items: center; justify-self: end; gap: 12px; height: 60px; }

.lang { display: flex; align-items: center; padding: 8px 14px; font-size: 14px; font-weight: 600; }
.lang button { padding: 0 4px; background: none; border: 0; font-weight: 600; opacity: 0.7; }
.lang button.is-on { color: var(--accent); opacity: 1; }
.lang button:hover { opacity: 1; }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 44px;
  padding: 0 24px;
  border: 1.5px solid transparent;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  white-space: nowrap;
  transition: background-color 0.15s, border-color 0.15s;
}
.btn--primary { background: var(--accent); border-color: var(--accent); color: var(--white); }
.btn--primary:hover { background: var(--accent-dark); border-color: var(--accent-dark); }
.btn--secondary { background: var(--surface); border-color: var(--border-strong); color: var(--ink); }
.btn--secondary:hover { background: var(--surface-2); }

.menu-toggle { display: none; padding: 8px; background: none; border: 0; }

/* ================= NAVBAR : tablet / mobile dropdown ================= */
@media (max-width: 1280px) {
  .navbar__inner { padding: 16px 24px; grid-template-columns: 1fr auto; }
  .menu-toggle { display: inline-flex; }
  .nav {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 20;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 24px 20px;
    background: var(--white);
    border-bottom: 1px solid var(--border);
    box-shadow: 0 10px 15px rgba(21, 38, 63, 0.08);
  }
  .nav--open { display: flex; }
  .nav__dropdown { width: 100%; }
  .dropdown__menu {
    position: static;
    transform: none;
    min-width: 0;
    padding-top: 4px;
  }
  .dropdown__panel { border: 0; box-shadow: none; padding: 0 0 0 12px; background: transparent; }
}
@media (max-width: 640px) {
  .lang, .actions__login { display: none; }
}
</style>