<script setup>
/**
 * BooksCatalog.vue
 * ---------------------------------------------------------------------------
 * Layout រួមសម្រាប់ទំព័រ Digital Books និង Physical Books (តាម Figma)
 *   1. Hero      — Breadcrumb + Search form
 *   2. Sidebar   — Filter form (BooksFilterPanel)
 *   3. Main      — Tabs · Toolbar (count / sort / view) · Results
 *
 * ទំព័រនីមួយៗ (DigitalBooksPage / PhysicalBooksPage) គ្រាន់តែបញ្ជូន Config មក
 * (tabs, filterGroups, formatOptions)។ State ទាំងអស់នៅក្នុង useBooksCatalog។
 *
 * Results area មាន ៤ ស្ថានភាព (status):
 *   loading  → កំពុងផ្ទុក
 *   updating → "Sorry, the library system is currently updating…"  ← បច្ចុប្បន្ន
 *   empty    → គ្មានសៀវភៅត្រូវនឹងការស្វែងរក
 *   ready    → បង្ហាញ slot `results` (ទុកសម្រាប់ Book Card នៅជំហានបន្ទាប់)
 *
 * Props
 *   type           'digital' | 'physical' — ប្រើជា i18n namespace និង CSS modifier
 *   tabs           [{ key, labelKey }]
 *   filterGroups   [{ key, titleKey, options }]   (មើល BooksFilterPanel)
 *   formatOptions  [{ value, label | labelKey }]  — Select ក្នុង Search bar; ទទេ = លាក់
 *
 * Slots
 *   #results="{ items, view }"  — Card ក្នុងទម្រង់ Grid / List
 */
import { useI18n } from 'vue-i18n'
import BooksFilterPanel from './BooksFilterPanel.vue'
import { BOOKS_STATUS, useBooksCatalog } from '../../composables/useBooksCatalog'

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (value) => ['digital', 'physical'].includes(value),
  },
  tabs: { type: Array, default: () => [] },
  filterGroups: { type: Array, default: () => [] },
  formatOptions: { type: Array, default: () => [] },
})

const { t, locale } = useI18n()

const {
  query, format, activeTab, sort, view, selected, year,
  status, items, total, categories, rangeFrom, rangeTo,
  applyFilters, reload, toggleOption, resetFilters,
} = useBooksCatalog({
  type: props.type,
  groupKeys: props.filterGroups.map((group) => group.key),
})

/* ---------- Static options ---------- */
const SORT_OPTIONS = [
  { value: 'newest', labelKey: 'catalog.sortNewest' },
  { value: 'oldest', labelKey: 'catalog.sortOldest' },
  { value: 'title', labelKey: 'catalog.sortTitle' },
]

/** ធ្វើទ្រង់ទ្រាយលេខតាមភាសា (1,284) */
const formatNumber = (n) => new Intl.NumberFormat(locale.value).format(n)

function selectTab(key) {
  activeTab.value = key
  applyFilters()
}
</script>

<template>
  <main class="books-page" :class="`books-page--${type}`">
    <!-- h1 សម្រាប់ Screen reader / SEO (Figma មិនបង្ហាញជាអក្សរធំ) -->
    <h1 class="sr-only">{{ t(`${type}.title`) }}</h1>

    <!-- ================= 1. Hero: Breadcrumb + Search ================= -->
    <section class="books-hero">
      <div class="books-wrap">
        <nav class="books-crumbs" :aria-label="t('catalog.breadcrumb')">
          <router-link to="/">{{ t('nav.home') }}</router-link>
          <span aria-hidden="true">&gt;</span>
          <span aria-current="page">{{ t('nav.books') }}</span>
        </nav>

        <form class="books-search" role="search" @submit.prevent="applyFilters">
          <div class="books-search__field">
            <svg class="books-search__icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              v-model.trim="query"
              type="search"
              class="books-search__input"
              :placeholder="t(`${type}.searchPlaceholder`)"
              :aria-label="t(`${type}.searchPlaceholder`)"
            />
          </div>

          <!-- Select ទ្រង់ទ្រាយ (Digital តែប៉ុណ្ណោះ) -->
          <select
            v-if="formatOptions.length"
            v-model="format"
            class="books-search__select"
            :aria-label="t('digital.formatTitle')"
          >
            <option v-for="opt in formatOptions" :key="opt.value" :value="opt.value">
              {{ opt.label ?? t(opt.labelKey) }}
            </option>
          </select>

          <button type="submit" class="books-search__btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            {{ t('catalog.searchBtn') }}
          </button>
        </form>
      </div>
    </section>

    <!-- ================= 2 + 3. Sidebar និង Main ================= -->
    <div class="books-wrap books-body">
      <BooksFilterPanel
        :title="t(`${type}.filterTitle`)"
        :groups="filterGroups"
        :selected="selected"
        :categories="categories"
        v-model:year="year"
        @toggle="toggleOption"
        @apply="applyFilters"
        @reset="resetFilters"
      />

      <section class="books-main" :aria-busy="status === BOOKS_STATUS.LOADING">
        <!-- Tabs ប្រភេទឯកសារ -->
        <div v-if="tabs.length" class="books-tabs" role="group" :aria-label="t('catalog.tabsLabel')">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            type="button"
            class="books-tab"
            :class="{ 'is-active': activeTab === tab.key }"
            :aria-pressed="activeTab === tab.key"
            @click="selectTab(tab.key)"
          >
            {{ t(tab.labelKey) }}
          </button>
        </div>

        <!-- Toolbar: ចំនួនលទ្ធផល · Sort · View -->
        <div class="books-toolbar">
          <!-- បង្ហាញចំនួនតែពេលមានទិន្នន័យពិត (មិនបង្ហាញលេខគំរូ) -->
          <p class="books-toolbar__count" role="status">
            <template v-if="status === BOOKS_STATUS.READY">
              {{ t('catalog.resultsCount', { from: formatNumber(rangeFrom), to: formatNumber(rangeTo), total: formatNumber(total) }) }}
            </template>
          </p>

          <div class="books-toolbar__tools">
            <label class="books-sort">
              <span class="books-sort__label">{{ t('catalog.sortBy') }}</span>
              <select v-model="sort" class="books-select" @change="applyFilters">
                <option v-for="opt in SORT_OPTIONS" :key="opt.value" :value="opt.value">{{ t(opt.labelKey) }}</option>
              </select>
            </label>

            <div class="books-view" role="group" :aria-label="t('catalog.viewLabel')">
              <button
                type="button"
                class="books-view__btn"
                :aria-pressed="view === 'grid'"
                :aria-label="t('catalog.viewGrid')"
                :title="t('catalog.viewGrid')"
                @click="view = 'grid'"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="3" width="7" height="7" rx="1" />
                  <rect x="14" y="14" width="7" height="7" rx="1" />
                  <rect x="3" y="14" width="7" height="7" rx="1" />
                </svg>
              </button>
              <button
                type="button"
                class="books-view__btn"
                :aria-pressed="view === 'list'"
                :aria-label="t('catalog.viewList')"
                :title="t('catalog.viewList')"
                @click="view = 'list'"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- ================= Results ================= -->
        <div class="books-results">
          <!-- កំពុងផ្ទុក -->
          <div v-if="status === BOOKS_STATUS.LOADING" class="books-state" role="status">
            <p class="books-state__text">{{ t('catalog.loading') }}</p>
          </div>

          <!-- ប្រព័ន្ធកំពុង Update (Backend មិនទាន់រួចរាល់) -->
          <div v-else-if="status === BOOKS_STATUS.UPDATING" class="books-state" role="status">
            <span class="books-state__icon" aria-hidden="true">
              <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M21 12a9 9 0 0 0-15-6.7L3 8" />
                <path d="M3 3v5h5" />
                <path d="M3 12a9 9 0 0 0 15 6.7l3-2.7" />
                <path d="M16 16h5v5" />
              </svg>
            </span>
            <h2 class="books-state__title">{{ t('catalog.updatingTitle') }}</h2>
            <p class="books-state__text">{{ t('catalog.updatingText') }}</p>
            <button type="button" class="books-state__btn" @click="reload">{{ t('catalog.retry') }}</button>
          </div>

          <!-- គ្មានសៀវភៅត្រូវនឹងការស្វែងរក -->
          <div v-else-if="status === BOOKS_STATUS.EMPTY" class="books-state">
            <h2 class="books-state__title">{{ t('catalog.emptyTitle') }}</h2>
            <p class="books-state__text">{{ t('catalog.emptyText') }}</p>
            <button type="button" class="books-state__btn" @click="resetFilters">{{ t('catalog.resetFilters') }}</button>
          </div>

          <!--
            មានសៀវភៅ → Slot សម្រាប់ Book Card (Grid / List)
            TODO(books-next): BookCard.vue + Pagination (មើល docs/books/BOOKS_DEV_GUIDE.md)
          -->
          <slot v-else name="results" :items="items" :view="view" />
        </div>
      </section>
    </div>
  </main>
</template>