<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAutoRefresh } from '../composables/useAutoRefresh'

const { t, locale } = useI18n()
const router = useRouter()

// 1. Typewriter Animation (ចលនារត់សរសេរអក្សរម្តងមួយតួៗ)
const typedTitle = ref('')
let typeTimer = null

function startTypewriter() {
  clearInterval(typeTimer)
  const fullText = t('home.welcomeLine2')
  let idx = 0
  typedTitle.value = ''

  typeTimer = setInterval(() => {
    if (idx < fullText.length) {
      typedTitle.value += fullText.charAt(idx)
      idx++
    } else {
      clearInterval(typeTimer)
    }
  }, 85)
}

watch(locale, () => startTypewriter())
onBeforeUnmount(() => clearInterval(typeTimer))

// 2. State សម្រាប់ប្រអប់ស្វែងរក (Search Bar + Category Option)
const searchQuery = ref('')
const selectedCategory = ref('all')

// 3. State សម្រាប់ទិន្នន័យ Dynamic ពី Database
const stats = ref({
  total_books: 0,
  total_members: 0,
  total_categories: 0,
  new_arrivals: 0,
})
const categoriesList = ref([])
const featuredBooks = ref([])
const loading = ref(true)

// silent = true: ការទាញស្វ័យប្រវត្តិ (រក្សាទិន្នន័យចាស់ មិនបង្ហាញ loading ហើយ throw ពេលមាន error ដើម្បីឱ្យ backoff ដំណើរការ)
async function fetchHomeData({ silent = false } = {}) {
  if (!silent) loading.value = true
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
    const res = await fetch(`${apiUrl}/public/home-data`, {
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error(`Home data request failed (${res.status})`)

    const data = await res.json()
    if (data?.stats) stats.value = { ...stats.value, ...data.stats }
    categoriesList.value = data?.categories || []
    featuredBooks.value = data?.featured_books || []
  } catch (err) {
    if (silent) throw err
    categoriesList.value = []
    featuredBooks.value = []
  } finally {
    if (!silent) loading.value = false
  }
}

onMounted(() => {
  startTypewriter()
  fetchHomeData()
})
useAutoRefresh(fetchHomeData) // ទាញស្ថិតិ ប្រភេទ និងសៀវភៅថ្មីៗម្តងទៀតរៀងរាល់ 30 វិនាទី

function handleSearch() {
  router.push({
    path: '/physical-books',
    query: {
      q: searchQuery.value.trim() || undefined,
      category: selectedCategory.value !== 'all' ? selectedCategory.value : undefined,
    },
  })
}

const localizedCategories = computed(() =>
  categoriesList.value.map((cat) => ({
    ...cat,
    displayName: locale.value === 'km' ? (cat.name_km || cat.name_en) : (cat.name_en || cat.name_km),
  }))
)

const borrowSteps = computed(() => [
  { no: t('home.step1No'), title: t('home.step1Title'), desc: t('home.step1Desc') },
  { no: t('home.step2No'), title: t('home.step2Title'), desc: t('home.step2Desc') },
  { no: t('home.step3No'), title: t('home.step3Title'), desc: t('home.step3Desc') },
  { no: t('home.step4No'), title: t('home.step4Title'), desc: t('home.step4Desc') },
])
</script>

<template>
  <div class="home">
    <!-- ===== 1. Hero Section (រចនាតាមគំរូ iQuiz + 3D Stacked Books) ===== -->
    <section class="home-hero">
      <!-- រូបរាងធរណីមាត្រលម្អផ្ទៃខាងក្រោយ (Decorative Floating Shapes) -->
      <div class="hero-shapes" aria-hidden="true">
        <span class="shape shape--star-left">★</span>
        <span class="shape shape--diamond-top"></span>
        <span class="shape shape--star-mid">✦</span>
        <span class="shape shape--triangle-bot"></span>
        <span class="shape shape--circle-bot"></span>
        <span class="shape shape--rect-right"></span>
      </div>

      <div class="home-wrap home-hero__grid">
        <div class="home-hero__content">
          <span class="home-badge">{{ t('home.badge') }}</span>

          <!-- ចំណងជើងធំ (មានចលនារត់សរសេរអក្សរ Typewriter) -->
          <h1 class="home-hero__title">
            {{ t('home.welcomeLine1') }}
            <span class="home-hero__accent">
              {{ typedTitle }}<span class="type-cursor" aria-hidden="true">|</span>
            </span>
            <br />
            <span class="home-hero__subline">{{ t('home.welcomeLine3') }}</span>
          </h1>

          <!-- អត្ថបទពណ៌នាក្បោះក្បាយតាមគំរូ iQuiz សម្រាប់សាកលវិទ្យាល័យ ចេនឡា -->
          <p class="home-hero__desc">
            {{ t('home.descPart1') }}
            <strong>{{ t('home.descBold1') }}</strong>
            {{ t('home.descPart2') }}
            <strong>{{ t('home.descBold2') }}</strong>
            {{ t('home.descPart3') }}
          </p>

          <!-- ប្រអប់ស្វែងរកសៀវភៅ (វែងទូលាយជាងមុន) -->
          <form class="home-search" @submit.prevent="handleSearch">
            <input
              v-model="searchQuery"
              type="text"
              class="home-search__input"
              :placeholder="t('home.searchPlaceholder')"
              :aria-label="t('home.searchPlaceholder')"
            />
            <select
              v-model="selectedCategory"
              class="home-search__select"
              :aria-label="t('home.allCategories')"
            >
              <option value="all">{{ t('home.allCategories') }}</option>
              <option v-for="cat in localizedCategories" :key="cat.id" :value="cat.id">
                {{ cat.displayName }}
              </option>
            </select>
            <button type="submit" class="home-search__btn">{{ t('home.searchBtn') }}</button>
          </form>

          <!-- ប៊ូតុងសកម្មភាព (ដកបន្ទាត់ពីក្រោមចេញស្អាត) -->
          <div class="home-hero__btns">
            <router-link to="/register" class="home-btn home-btn--primary">
              {{ t('home.registerBtn') }}
            </router-link>
            <router-link to="/physical-books" class="home-btn home-btn--secondary">
              {{ t('home.browseBooksBtn') }}
            </router-link>
          </div>
        </div>

        <!-- 3D Books លោតតម្រៀបត្រួតលើគ្នាមានចលនា -->
        <div class="home-hero__art" aria-hidden="true">
          <div class="books-3d-scene">
            <div class="books-3d-upright-group">
              <div class="book-3d-standing book-3d-standing--navy">
                <span class="book-3d-spine">CLU</span>
              </div>
              <div class="book-3d-standing book-3d-standing--gold">
                <span class="book-3d-spine">LMS</span>
              </div>
            </div>

            <div class="book-3d-layer book-3d-layer--top">
              <div class="book-3d-pages"></div>
            </div>
            <div class="book-3d-layer book-3d-layer--mid">
              <div class="book-3d-pages"></div>
            </div>
            <div class="book-3d-layer book-3d-layer--bot">
              <div class="book-3d-pages"></div>
            </div>

            <div class="books-3d-shadow"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 2. Statistics Cards ===== -->
    <section class="home-section">
      <div class="home-wrap">
        <div class="home-stats">
          <div class="stat-card">
            <div class="stat-card__num">{{ Number(stats.total_books).toLocaleString() }}+</div>
            <div class="stat-card__label">{{ t('home.statBooks') }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__num">{{ Number(stats.total_members).toLocaleString() }}+</div>
            <div class="stat-card__label">{{ t('home.statMembers') }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__num">{{ Number(stats.total_categories).toLocaleString() }}+</div>
            <div class="stat-card__label">{{ t('home.statCategories') }}</div>
          </div>
          <div class="stat-card">
            <div class="stat-card__num">{{ Number(stats.new_arrivals).toLocaleString() }}+</div>
            <div class="stat-card__label">{{ t('home.statNew') }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== 3. Categories Section ===== -->
    <section id="categories" class="home-section">
      <div class="home-wrap">
        <h2 class="home-h2">{{ t('home.categoriesTitle') }}</h2>

        <div v-if="loading" class="home-empty">{{ t('home.loading') }}</div>
        <div v-else-if="localizedCategories.length === 0" class="home-empty">
          {{ t('home.noCategories') }}
        </div>
        <div v-else class="home-cats">
          <router-link
            v-for="cat in localizedCategories"
            :key="cat.id"
            :to="{ path: '/physical-books', query: { category: cat.id } }"
            class="cat-card"
          >
            <div class="cat-card__icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
              </svg>
            </div>
            <span class="cat-card__name">{{ cat.displayName }}</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- ===== 4. New & Popular Books ===== -->
    <section class="home-section">
      <div class="home-wrap">
        <div class="home-row-head">
          <h2 class="home-h2">{{ t('home.popularTitle') }}</h2>
          <router-link to="/physical-books" class="home-view-all">{{ t('home.viewAll') }} →</router-link>
        </div>

        <div v-if="loading" class="home-empty">{{ t('home.loading') }}</div>
        <div v-else-if="featuredBooks.length === 0" class="home-empty">
          {{ t('home.noBooks') }}
        </div>
        <div v-else class="home-books">
          <article v-for="(book, idx) in featuredBooks" :key="book.id" class="book-card">
            <div class="book-card__cover" :class="`book-card__cover--${idx % 4}`">
              <img v-if="book.cover_url" :src="book.cover_url" :alt="book.title" />
              <span v-else>{{ t('home.bookCover') }}</span>
            </div>
            <div class="book-card__body">
              <h3 class="book-card__title">{{ book.title }}</h3>
              <p class="book-card__author">{{ book.author }}</p>
              <div class="book-card__foot">
                <span
                  class="book-tag"
                  :class="book.available_copies > 0 ? 'book-tag--avail' : 'book-tag--out'"
                >
                  {{ book.available_copies > 0 ? t('home.available') : t('home.borrowedOut') }}
                </span>
                <router-link :to="`/physical-books?book=${book.id}`" class="book-card__link">
                  {{ t('home.details') }}
                </router-link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ===== 5. How to Borrow Banner ===== -->
    <section class="home-steps-band">
      <div class="home-wrap">
        <h2 class="home-steps-band__title">{{ t('home.howToBorrowTitle') }}</h2>
        <div class="home-steps-grid">
          <div v-for="st in borrowSteps" :key="st.no" class="home-step-item">
            <span class="home-step-item__circle">{{ st.no }}</span>
            <h3 class="home-step-item__title">{{ st.title }}</h3>
            <p class="home-step-item__desc">{{ st.desc }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>