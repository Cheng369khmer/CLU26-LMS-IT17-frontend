<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const loading = ref(true)
const failed = ref(false)
const categories = ref([])

const query = ref('')
const sortBy = ref('most') // most | fewest | name
const view = ref('grid') // grid | list

// ---------- Icons (key មកពី Database -> SVG) ----------
const ICONS = {
  book: '<path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  medical: '<path d="M8 2h8v6h6v8h-6v6H8v-6H2V8h6z"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  law: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10M12 3v18M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  calc: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  language: '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  growth: '<path d="M12 19V5M5 12l7-7 7 7M5 21h14"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z"/>',
  atom: '<circle cx="12" cy="12" r="1"/><path d="M20.2 20.2c2.04-2.03.02-7.36-4.5-11.9-4.54-4.52-9.87-6.54-11.9-4.5-2.04 2.03-.02 7.36 4.5 11.9 4.54 4.52 9.87 6.54 11.9 4.5Z"/><path d="M15.7 15.7c4.52-4.54 6.54-9.87 4.5-11.9-2.03-2.04-7.36-.02-11.9 4.5-4.52 4.54-6.54 9.87-4.5 11.9 2.03 2.04 7.36.02 11.9-4.5Z"/>',
  education: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  landmark: '<path d="M3 22h18M6 18v-7M10 18v-7M14 18v-7M18 18v-7M12 2 3 7v3h18V7z"/>',
}
const iconOf = (key) => ICONS[key] || ICONS.book

// Icons សម្រាប់ UI ប៉ុណ្ណោះ (មិនមែនមកពី Database)
const UI = {
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
  retry: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
}

function normalize(c, i) {
  return {
    id: c.id ?? c.slug ?? i,
    slug: c.slug ?? c.id ?? i,
    name_en: c.name_en ?? c.name ?? '',
    name_km: c.name_km ?? '',
    books: Number(c.books_count ?? c.count ?? 0),
    icon: c.icon || 'book',
    color: c.color || '#8a1538',
  }
}

// ---------- ទាញទិន្នន័យពី Laravel API (មិនមានទិន្នន័យគំរូទៀតទេ) ----------
async function load() {
  loading.value = true
  failed.value = false
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
    const res = await fetch(`${apiUrl}/public/categories`, { headers: { Accept: 'application/json' } })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    const list = Array.isArray(data) ? data : (data.categories || data.data || [])
    categories.value = list.map(normalize)
  } catch {
    categories.value = []
    failed.value = true
  } finally {
    loading.value = false
  }
}
onMounted(load)

// ---------- ភាសា + ស្វែងរក + តម្រៀប ----------
const items = computed(() =>
  categories.value.map((c) => {
    const km = locale.value === 'km'
    const title = km ? (c.name_km || c.name_en) : (c.name_en || c.name_km)
    const other = km ? c.name_en : c.name_km
    return { ...c, title, sub: other && other !== title ? other : '' }
  }),
)

const visible = computed(() => {
  const needle = query.value.toLowerCase()
  const list = needle
    ? items.value.filter((c) => `${c.name_en} ${c.name_km}`.toLowerCase().includes(needle))
    : [...items.value]
  const byName = (a, b) => a.title.localeCompare(b.title, locale.value)
  if (sortBy.value === 'most') list.sort((a, b) => b.books - a.books || byName(a, b))
  else if (sortBy.value === 'fewest') list.sort((a, b) => a.books - b.books || byName(a, b))
  else list.sort(byName)
  return list
})

const fmt = (n) => Number(n).toLocaleString('en-US')
const totalBooks = computed(() => visible.value.reduce((sum, c) => sum + c.books, 0))

const categoriesLabel = computed(() => {
  const n = visible.value.length
  return query.value && n !== items.value.length
    ? t('categories.categoriesMatch', { count: fmt(n), total: fmt(items.value.length) }, n)
    : t('categories.categoriesCount', { count: fmt(n) }, n)
})
const booksLabel = computed(() =>
  t('categories.booksCount', { count: fmt(totalBooks.value) }, totalBooks.value),
)
const bookCount = (n) => t('categories.booksCount', { count: fmt(n) }, n)
</script>

<template>
  <div class="categories">
    <!-- ===== 1. Hero ===== -->
    <section class="hero">
      <div class="wrap">
        <nav class="crumbs" aria-label="Breadcrumb">
          <router-link to="/">{{ t('nav.home') }}</router-link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{{ t('categories.heroTitle') }}</span>
        </nav>
        <h1 class="hero__title">{{ t('categories.heroTitle') }}</h1>
        <p class="hero__km">{{ t('categories.heroSub') }}</p>
        <p class="hero__desc">{{ t('categories.heroDesc') }}</p>
      </div>
    </section>

    <div class="wrap body">
      <!-- ===== 2. Search + Sort + View (ត្រួតលើ Hero បន្តិច) ===== -->
      <div v-if="loading || items.length" class="bar">
        <div class="search" role="search">
          <svg class="search__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
          <input
            v-model.trim="query"
            class="search__input"
            type="search"
            :placeholder="t('categories.searchPlaceholder')"
            :aria-label="t('categories.searchLabel')"
            :disabled="loading"
            autocomplete="off"
            @keydown.esc="query = ''"
          />
          <button v-if="query" type="button" class="search__clear" :aria-label="t('categories.clear')" @click="query = ''">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>

        <div class="bar__tools">
          <label class="sort">
            <span class="sort__label">{{ t('categories.sortBy') }}</span>
            <select v-model="sortBy" class="sort__select" :disabled="loading">
              <option value="most">{{ t('categories.sortMost') }}</option>
              <option value="fewest">{{ t('categories.sortFewest') }}</option>
              <option value="name">{{ t('categories.sortName') }}</option>
            </select>
          </label>

          <div class="view" role="group" :aria-label="t('categories.viewLabel')">
            <button type="button" class="view__btn" :aria-pressed="view === 'grid'" :aria-label="t('categories.viewGrid')" :title="t('categories.viewGrid')" @click="view = 'grid'">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
            </button>
            <button type="button" class="view__btn" :aria-pressed="view === 'list'" :aria-label="t('categories.viewList')" :title="t('categories.viewList')" @click="view = 'list'">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
            </button>
          </div>
        </div>
      </div>

      <p v-if="loading || items.length" class="summary" aria-live="polite">
        <span v-if="loading" class="sk sk-sum" aria-hidden="true"></span>
        <template v-else>
          <span>{{ categoriesLabel }}</span>
          <span>{{ booksLabel }}</span>
        </template>
      </p>

      <!-- ===== 3. Loading skeleton ===== -->
      <template v-if="loading">
        <p class="sr-only" role="status">{{ t('categories.loading') }}</p>
        <ul class="cats" :class="{ 'cats--list': view === 'list' }" aria-hidden="true">
          <li v-for="n in 8" :key="n">
            <div class="cat cat--sk">
              <span class="sk sk-icon"></span>
              <span class="sk sk-count"></span>
              <div class="sk-names">
                <span class="sk sk-title"></span>
                <span class="sk sk-line"></span>
              </div>
              <span class="sk sk-link"></span>
            </div>
          </li>
        </ul>
      </template>

      <!-- ===== 4. Server មិនឆ្លើយតប ===== -->
      <div v-else-if="failed" class="state state--error">
        <span class="state__icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="UI.alert"></svg>
        </span>
        <h2 class="state__title">{{ t('categories.errorTitle') }}</h2>
        <p class="state__text">{{ t('categories.errorText') }}</p>
        <button type="button" class="state__btn" @click="load">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" v-html="UI.retry"></svg>
          {{ t('categories.retry') }}
        </button>
      </div>

      <!-- ===== 5. មិនទាន់មានទិន្នន័យ ===== -->
      <div v-else-if="items.length === 0" class="state">
        <span class="state__icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="ICONS.book"></svg>
        </span>
        <h2 class="state__title">{{ t('categories.emptyTitle') }}</h2>
        <p class="state__text">{{ t('categories.emptyText') }}</p>
      </div>

      <!-- ===== 6. Search មិនឃើញ ===== -->
      <div v-else-if="visible.length === 0" class="state">
        <span class="state__icon" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="ICONS.search"></svg>
        </span>
        <h2 class="state__title">{{ t('categories.noMatchTitle', { query }) }}</h2>
        <p class="state__text">{{ t('categories.noMatchText') }}</p>
        <button type="button" class="state__btn" @click="query = ''">{{ t('categories.clearSearch') }}</button>
      </div>

      <!-- ===== 7. Category cards ===== -->
      <ul v-else class="cats" :class="{ 'cats--list': view === 'list' }">
        <li v-for="(c, i) in visible" :key="c.id">
          <article class="cat cat--in" :style="{ '--c': c.color, '--i': Math.min(i, 11) }">
            <span class="cat__icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" v-html="iconOf(c.icon)"></svg>
            </span>

            <div class="cat__names">
              <h3 class="cat__title">{{ c.title }}</h3>
              <p v-if="c.sub" class="cat__sub">{{ c.sub }}</p>
            </div>

            <span class="cat__count">{{ bookCount(c.books) }}</span>

            <router-link :to="{ path: '/books', query: { category: c.slug } }" class="cat__link">
              <span class="cat__linktext">{{ t('categories.browse') }}<span class="sr-only"> — {{ c.title }}</span></span>
              <span class="cat__go" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
              </span>
            </router-link>
          </article>
        </li>
      </ul>
    </div>
  </div>
</template>