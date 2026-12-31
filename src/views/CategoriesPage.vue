<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAutoRefresh } from '../composables/useAutoRefresh'

const { t, locale } = useI18n()

const rawCategories = ref([])
const loading = ref(true)
const hasError = ref(false)
const searchQuery = ref('')
const sortBy = ref('newest')
const viewMode = ref('grid')

const ACCENT_COLORS = ['#8a1538', '#1e3a5f', '#0f766e', '#6d28d9', '#b45309', '#0369a1']

// silent = true: ការទាញស្វ័យប្រវត្តិ (រក្សាទិន្នន័យចាស់ មិនបង្ហាញ loading ហើយ throw ពេលមាន error ដើម្បីឱ្យ backoff ដំណើរការ)
async function fetchCategories({ silent = false } = {}) {
  if (!silent) {
    loading.value = true
    hasError.value = false
  }
  try {
    const res = await api.get('/categories')
    const list = res?.categories || res?.data || []
    rawCategories.value = Array.isArray(list) ? list : []
    hasError.value = false
  } catch (err) {
    if (silent) throw err
    hasError.value = true
    rawCategories.value = []
  } finally {
    if (!silent) loading.value = false
  }
}

const filteredCategories = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()

  const mapped = rawCategories.value.map((cat, idx) => {
    const title = locale.value === 'km'
      ? (cat.name_km || cat.name || cat.name_en)
      : (cat.name_en || cat.name || cat.name_km)
    const sub = locale.value === 'km'
      ? (cat.name_en && cat.name_en !== title ? cat.name_en : '')
      : (cat.name_km && cat.name_km !== title ? cat.name_km : '')

    return {
      ...cat,
      displayTitle: title,
      displaySub: sub,
      color: ACCENT_COLORS[idx % ACCENT_COLORS.length],
    }
  })

  const searched = q
    ? mapped.filter(
        (c) =>
          c.displayTitle.toLowerCase().includes(q) ||
          c.displaySub.toLowerCase().includes(q)
      )
    : mapped

  return [...searched].sort((a, b) => {
    if (sortBy.value === 'books') return (b.books_count || 0) - (a.books_count || 0)
    if (sortBy.value === 'name') return a.displayTitle.localeCompare(b.displayTitle)
    return (b.id || 0) - (a.id || 0)
  })
})

const totalBooksInCategories = computed(() =>
  rawCategories.value.reduce((sum, c) => sum + Number(c.books_count || 0), 0)
)

onMounted(() => fetchCategories())
useAutoRefresh(fetchCategories) // ធ្វើឱ្យចំនួនសៀវភៅក្នុងប្រភេទនីមួយៗថ្មីរៀងរាល់ 30 វិនាទី
</script>

<template>
  <main class="categories">
    <!-- 1. Hero Banner -->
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

    <!-- 2. Body -->
    <div class="wrap body">
      <!-- Search, Sort & View Toolbar -->
      <div v-if="!hasError && (loading || rawCategories.length > 0)" class="bar">
        <div class="search">
          <svg class="search__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            v-model="searchQuery"
            type="search"
            class="search__input"
            :placeholder="t('categories.searchPlaceholder')"
            :disabled="loading"
          />
          <button
            v-if="searchQuery"
            type="button"
            class="search__clear"
            :aria-label="t('categories.clearSearch')"
            @click="searchQuery = ''"
          >
            ✕
          </button>
        </div>

        <div class="bar__tools">
          <label class="sort">
            <span class="sort__label">{{ t('categories.sortBy') }}</span>
            <select v-model="sortBy" class="sort__select" :disabled="loading">
              <option value="newest">{{ t('categories.sortNewest') }}</option>
              <option value="books">{{ t('categories.sortMostBooks') }}</option>
              <option value="name">{{ t('categories.sortName') }}</option>
            </select>
          </label>

          <div class="view" role="group" :aria-label="t('categories.viewLabel')">
            <button
              type="button"
              class="view__btn"
              :aria-pressed="viewMode === 'grid'"
              :title="t('categories.viewGrid')"
              @click="viewMode = 'grid'"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
              </svg>
            </button>
            <button
              type="button"
              class="view__btn"
              :aria-pressed="viewMode === 'list'"
              :title="t('categories.viewList')"
              @click="viewMode = 'list'"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <!-- Summary Count -->
      <div class="summary">
        <span v-if="loading" class="sk sk-sum"></span>
        <template v-else-if="!hasError && rawCategories.length > 0">
          <span>{{ t('categories.summaryCats', { count: filteredCategories.length }) }}</span>
          <span>{{ t('categories.summaryBooks', { count: totalBooksInCategories }) }}</span>
        </template>
      </div>

      <!-- Loading Skeleton -->
      <ul v-if="loading" class="cats" :class="{ 'cats--list': viewMode === 'list' }">
        <li v-for="n in 6" :key="n">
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

      <!-- Error State -->
      <div v-else-if="hasError" class="state state--error" role="alert">
        <span class="state__icon" aria-hidden="true">!</span>
        <h2 class="state__title">{{ t('categories.errorTitle') }}</h2>
        <p class="state__text">{{ t('categories.errorText') }}</p>
        <button type="button" class="state__btn" @click="fetchCategories">
          ↻ {{ t('categories.retry') }}
        </button>
      </div>

      <!-- Empty State (Zero-Demo) -->
      <div v-else-if="filteredCategories.length === 0" class="state">
        <span class="state__icon" aria-hidden="true">📚</span>
        <h2 class="state__title">{{ t('categories.emptyTitle') }}</h2>
        <p class="state__text">{{ t('categories.emptyText') }}</p>
        <button v-if="searchQuery" type="button" class="state__btn" @click="searchQuery = ''">
          {{ t('categories.clearSearch') }}
        </button>
      </div>

      <!-- Category Cards Grid / List -->
      <ul v-else class="cats" :class="{ 'cats--list': viewMode === 'list' }">
        <li v-for="(cat, idx) in filteredCategories" :key="cat.id">
          <article class="cat cat--in" :style="{ '--c': cat.color, '--i': idx }">
            <span class="cat__icon" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </span>

            <span class="cat__count">
              {{ t('categories.bookCount', { count: cat.books_count }) }}
            </span>

            <div class="cat__names">
              <h2 class="cat__title">{{ cat.displayTitle }}</h2>
              <p v-if="cat.displaySub" class="cat__sub">{{ cat.displaySub }}</p>
            </div>

            <router-link
              :to="{ path: '/physical-books', query: { category: cat.id } }"
              class="cat__link"
            >
              <span class="cat__linktext">{{ t('categories.browseCategory') }}</span>
              <span class="cat__go" aria-hidden="true">→</span>
            </router-link>
          </article>
        </li>
      </ul>
    </div>
  </main>
</template>