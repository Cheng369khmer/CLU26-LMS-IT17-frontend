<script setup>
/**
 * Navbar.vue
 * ---------------------------------------------------------------------------
 * របារ Navigation ខាងលើ: Logo · Menu (មាន Dropdown "Books") · ភាសា · Login/Register
 * Styles ទាំងអស់នៅក្នុង src/style.css (Section "NAVBAR STYLES")។
 */
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import UserMenu from './UserMenu.vue'
import { useAuth } from '../stores/auth'
import cluLogo from '../assets/clu-logo.png'

const emit = defineEmits(['language-change'])
const { t, locale } = useI18n()

const route = useRoute()
const { isLoggedIn } = useAuth()

/* ================= State ================= */
const menuOpen = ref(false) // Menu លើ Mobile (Hamburger)
const openDropdown = ref(null) // key នៃ Dropdown ដែលកំពុងបើក (ឧ. 'books') ឬ null
const langDropdownOpen = ref(false) // Dropdown ភាសា

/* ================= ភាសា (Language) ================= */
/** ប្តូរភាសា + ចងចាំក្នុង localStorage + ប្រាប់ Parent តាម event 'language-change' */
function setLanguage(lang) {
  langDropdownOpen.value = false
  if (locale.value === lang) return
  locale.value = lang
  localStorage.setItem('locale', lang)
  emit('language-change', lang)
}

/* ================= NAVBAR : menu links =================
   - Item ដែលមាន `children` = Dropdown; ដែលមាន `to` = Link ធម្មតា
   - `key` ត្រូវតែដូចឈ្មោះ Route (route.name) ដើម្បីឱ្យ Active state ដំណើរការ
   - Dropdown "Books": Digital មុន Physical (តាម Figma) */
const links = computed(() => [
  { key: 'home', label: t('nav.home'), to: '/' },
  {
    key: 'books',
    label: t('nav.books'),
    children: [
      { key: 'digital', label: t('nav.digital'), to: '/digital-books' },
      { key: 'physical', label: t('nav.physical'), to: '/physical-books' },
    ],
  },
  { key: 'categories', label: t('nav.categories'), to: '/categories' },
  { key: 'service', label: t('nav.service'), to: '/service' },
  { key: 'about', label: t('nav.about'), to: '/about' },
  { key: 'contact', label: t('nav.contact'), to: '/contact' },
])

/* ================= Active state ================= */
const activeKey = computed(() => route.name)
/** Dropdown ត្រូវបានគូសជា Active ពេលទំព័រ child ណាមួយកំពុងបើក */
const isGroupActive = (l) => l.children.some((c) => c.key === activeKey.value)

/* ================= បើក / បិទ Dropdown និង Menu ================= */
function toggleDropdown(key) {
  openDropdown.value = openDropdown.value === key ? null : key
  langDropdownOpen.value = false
}
function closeAll() {
  openDropdown.value = null
  langDropdownOpen.value = false
  menuOpen.value = false
}

/** ចុចក្រៅ Dropdown → បិទ */
function onDocClick(e) {
  if (!e.target.closest('.nav__dropdown')) openDropdown.value = null
  if (!e.target.closest('.lang-dropdown')) langDropdownOpen.value = false
}
/** ចុច Esc → បិទ Dropdown ទាំងអស់ */
function onKey(e) {
  if (e.key === 'Escape') {
    openDropdown.value = null
    langDropdownOpen.value = false
  }
}
// ចុះឈ្មោះ Listener ពេល Mount ហើយដកចេញពេល Unmount (ការពារ Memory leak)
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
      <!-- Logo Only -->
      <router-link to="/" class="logo" aria-label="Chenla University Library">
        <img :src="cluLogo" alt="CLU Logo" class="logo__img" />
        <span class="logo__text">
          <span class="logo__kh">សាកលវិទ្យាល័យ ចេនឡា</span>
          <span class="logo__en">CHENLA UNIVERSITY</span>
          <span class="logo__sub">LIBRARY MANAGEMENT SYSTEM</span>
        </span>
      </router-link>

      <!-- Main Navigation -->
      <nav class="nav" :class="{ 'nav--open': menuOpen }" aria-label="Main">
        <template v-for="l in links" :key="l.key">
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

          <router-link
            v-else
            :to="l.to"
            :class="['nav__item', { 'nav__item--active': l.key === activeKey }]"
            :aria-current="l.key === activeKey ? 'page' : undefined"
            @click="closeAll"
          >{{ l.label }}</router-link>
        </template>
      </nav>

      <!-- Language Dropdown + Auth Buttons -->
      <div class="actions">
        <UserMenu v-if="isLoggedIn" :language="locale" @toggle-language="setLanguage(locale === 'km' ? 'en' : 'km')" />

        <template v-else>
          <!-- Language Dropdown -->
          <div class="lang-dropdown" :class="{ 'is-open': langDropdownOpen }">
            <button
              type="button"
              class="lang-trigger"
              aria-haspopup="true"
              :aria-expanded="langDropdownOpen"
              @click.stop="langDropdownOpen = !langDropdownOpen"
            >
              <!-- បង្ហាញទង់ជាតិ និងឈ្មោះភាសាដែលកំពុងជ្រើសរើស -->
              <template v-if="locale === 'km'">
                <svg class="flag-icon" viewBox="0 0 36 24" aria-hidden="true">
                  <rect width="36" height="24" fill="#032EA1" />
                  <rect y="6" width="36" height="12" fill="#E00025" />
                  <path d="M13 16h10v-1.5h-1v-2h-1.5v-2h-1V9h-1v1.5h-1v2H15v2h-1V16z" fill="#FFF" />
                </svg>
                <span>ខ្មែរ</span>
              </template>
              <template v-else>
                <svg class="flag-icon" viewBox="0 0 36 24" aria-hidden="true">
                  <rect width="36" height="24" fill="#012169" />
                  <path d="M0 0l36 24M36 0L0 24" stroke="#FFF" stroke-width="4" />
                  <path d="M0 0l36 24M36 0L0 24" stroke="#C8102E" stroke-width="2" />
                  <path d="M18 0v24M0 12h36" stroke="#FFF" stroke-width="6" />
                  <path d="M18 0v24M0 12h36" stroke="#C8102E" stroke-width="3.5" />
                </svg>
                <span>EN</span>
              </template>

              <svg class="lang-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="m6 9 6 6 6-6" />
              </svg>
            </button>

            <!-- បញ្ជីជម្រើសភាសា (Dropdown Menu) -->
            <div class="lang-menu">
              <button
                type="button"
                class="lang-option"
                :class="{ 'is-active': locale === 'km' }"
                @click="setLanguage('km')"
              >
                <svg class="flag-icon" viewBox="0 0 36 24" aria-hidden="true">
                  <rect width="36" height="24" fill="#032EA1" />
                  <rect y="6" width="36" height="12" fill="#E00025" />
                  <path d="M13 16h10v-1.5h-1v-2h-1.5v-2h-1V9h-1v1.5h-1v2H15v2h-1V16z" fill="#FFF" />
                </svg>
                <span>ខ្មែរ</span>
                <span v-if="locale === 'km'" class="lang-check">✓</span>
              </button>

              <button
                type="button"
                class="lang-option"
                :class="{ 'is-active': locale === 'en' }"
                @click="setLanguage('en')"
              >
                <svg class="flag-icon" viewBox="0 0 36 24" aria-hidden="true">
                  <rect width="36" height="24" fill="#012169" />
                  <path d="M0 0l36 24M36 0L0 24" stroke="#FFF" stroke-width="4" />
                  <path d="M0 0l36 24M36 0L0 24" stroke="#C8102E" stroke-width="2" />
                  <path d="M18 0v24M0 12h36" stroke="#FFF" stroke-width="6" />
                  <path d="M18 0v24M0 12h36" stroke="#C8102E" stroke-width="3.5" />
                </svg>
                <span>English</span>
                <span v-if="locale === 'en'" class="lang-check">✓</span>
              </button>
            </div>
          </div>

          <router-link to="/login" class="btn btn--secondary actions__login">{{ t('nav.login') }}</router-link>
          <router-link to="/register" class="btn btn--primary">{{ t('nav.register') }}</router-link>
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