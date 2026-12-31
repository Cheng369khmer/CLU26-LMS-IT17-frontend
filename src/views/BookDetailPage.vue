<template>
  <main class="book-detail-page">
    <div class="book-detail-container">
      <div class="book-detail-topbar">
        <router-link to="/physical-books" class="btn-back">
          ← {{ $t('bookDetail.backToCatalog') }}
        </router-link>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="state-box">
        <p>{{ $t('bookDetail.loading') }}</p>
      </div>

      <!-- Error / Not Found State -->
      <div v-else-if="errorMessage" class="state-box state-box--error">
        <h2>{{ $t('bookDetail.notFoundTitle') }}</h2>
        <p>{{ errorMessage }}</p>
        <router-link to="/physical-books" class="btn-primary">
          {{ $t('bookDetail.backToCatalog') }}
        </router-link>
      </div>

      <!-- Book Content -->
      <article v-else-if="book" class="book-detail-card">
        <div class="book-detail-cover">
          <img
            v-if="book.cover_url"
            :src="book.cover_url"
            :alt="book.title"
            class="book-detail-img"
          />
          <div v-else class="book-detail-placeholder">
            <span>📖</span>
            <small>{{ book.isbn }}</small>
          </div>
        </div>

        <div class="book-detail-info">
          <div class="book-detail-badges">
            <span v-if="book.category" class="badge badge--category">
              {{ book.category.name }}
            </span>
            <span
              class="badge"
              :class="isAvailable ? 'badge--available' : 'badge--borrowed'"
            >
              {{
                isAvailable
                  ? `${$t('bookDetail.available')} (${book.available_copies}/${book.total_copies})`
                  : $t('bookDetail.outOfStock')
              }}
            </span>
          </div>

          <h1 class="book-detail-title">{{ book.title }}</h1>
          <p class="book-detail-author">
            <strong>{{ $t('bookDetail.author') }}:</strong> {{ authorText }}
          </p>

          <dl class="book-detail-meta">
            <div>
              <dt>ISBN</dt>
              <dd>{{ book.isbn }}</dd>
            </div>
            <div v-if="book.publisher">
              <dt>{{ $t('bookDetail.publisher') }}</dt>
              <dd>{{ book.publisher }}</dd>
            </div>
            <div v-if="book.published_year">
              <dt>{{ $t('bookDetail.year') }}</dt>
              <dd>{{ book.published_year }}</dd>
            </div>
            <div v-if="book.shelf_location">
              <dt>{{ $t('bookDetail.shelf') }}</dt>
              <dd>{{ book.shelf_location }}</dd>
            </div>
          </dl>

          <div class="book-detail-desc">
            <h3>{{ $t('bookDetail.description') }}</h3>
            <p>{{ book.description || $t('bookDetail.noDescription') }}</p>
          </div>

          <!-- Feedback Alert -->
          <div
            v-if="actionFeedback.text"
            class="alert-banner"
            :class="actionFeedback.type === 'success' ? 'alert-banner--success' : 'alert-banner--error'"
          >
            {{ actionFeedback.text }}
          </div>

          <!-- Role-based Actions -->
          <div class="book-detail-actions">
            <!-- Guest User -->
            <button
              v-if="!isLoggedIn"
              type="button"
              class="btn-primary"
              @click="redirectToLogin"
            >
              {{ $t('bookDetail.signInToReserve') }}
            </button>

            <!-- Student User -->
            <button
              v-else-if="userRole === 'student'"
              type="button"
              class="btn-primary"
              :disabled="reserving"
              @click="handleReserve"
            >
              {{
                reserving
                  ? $t('bookDetail.reserving')
                  : isAvailable
                    ? ($i18n.locale === 'km' ? 'ស្នើសុំខ្ចី' : 'Request to borrow')
                    : ($i18n.locale === 'km' ? 'កក់ទុក' : 'Reserve')
              }}
            </button>

            <!-- Admin / Librarian User -->
            <router-link
              v-else-if="userRole === 'admin' || userRole === 'librarian'"
              :to="userRole === 'admin' ? '/admin/books/management' : '/librarian/books/management'"
              class="btn-secondary"
            >
              {{ $t('bookDetail.manageBook') }}
            </router-link>
          </div>
        </div>
      </article>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuth } from '../stores/auth'
import { useAutoRefresh } from '../composables/useAutoRefresh'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const { isLoggedIn, user } = useAuth()

const userRole = computed(() => String(user.value?.role || '').toLowerCase())

const book = ref(null)
const loading = ref(true)
const errorMessage = ref('')
const reserving = ref(false)
const actionFeedback = ref({ type: '', text: '' })

// ស្ថានភាពអាចខ្ចីបាន ផ្អែកលើចំនួនដែលបង្ហាញ (available_copies); បើគ្មានទើបប្រើ is_available
const isAvailable = computed(() => {
  const b = book.value
  if (!b) return false
  if (b.available_copies !== null && b.available_copies !== undefined) {
    return Number(b.available_copies) > 0
  }
  return Boolean(b.is_available)
})

// អ្នកនិពន្ធ: ប្រើ `author` (អត្ថបទ) បើគ្មានទើបបង្រួម `authors` (array)
const authorText = computed(() => {
  const b = book.value
  if (!b) return ''
  if (b.author) return b.author
  if (Array.isArray(b.authors)) {
    return b.authors.map((a) => (typeof a === 'string' ? a : a?.name)).filter(Boolean).join('; ')
  }
  return ''
})

// ចំនួនលើកដែលបានហៅ ប្រើដើម្បីបោះបង់ការឆ្លើយតបចាស់ (ឧ. ប្តូរសៀវភៅ ឬ poll ចាស់មកដល់យឺតក្រោយការកក់)
let latestRequest = 0

// silent = true: ការទាញស្វ័យប្រវត្តិ (រក្សាទិន្នន័យចាស់ មិនបង្ហាញ loading ឬ error ពេលបណ្ដាញរអាក់រអួល)
async function fetchBookDetail({ silent = false } = {}) {
  if (silent && loading.value) return // កុំ poll ពេលកំពុងផ្ទុកលើកដំបូង
  const requestId = ++latestRequest
  if (!silent) {
    loading.value = true
    errorMessage.value = ''
  }
  try {
    const res = await api.get(`/home/books/${route.params.id}`)
    if (requestId !== latestRequest) return
    book.value = res.data
    errorMessage.value = ''
  } catch (err) {
    if (requestId !== latestRequest) return
    if (silent && err.status !== 404) throw err // ឱ្យ auto-refresh បន្ថយល្បឿន (backoff)
    // 404 = សៀវភៅត្រូវបានលុប ឬមិនមាន → បង្ហាញទំព័រ "រកមិនឃើញ"
    if (silent) book.value = null
    errorMessage.value = err.message || t('bookDetail.notFoundDesc')
  } finally {
    if (!silent && requestId === latestRequest) loading.value = false
  }
}

function redirectToLogin() {
  router.push({
    path: '/login',
    query: { redirect: route.fullPath },
  })
}

async function handleReserve() {
  if (!book.value) return
  // In stock: ask to borrow. Out of stock: join the reservation queue.
  const borrow = isAvailable.value
  reserving.value = true
  actionFeedback.value = { type: '', text: '' }

  try {
    const res = await api.post(borrow ? '/student/borrow-requests' : '/student/reservations', {
      book_id: book.value.id,
    })
    actionFeedback.value = {
      type: 'success',
      text: borrow
        ? (locale.value === 'km' ? 'បានស្នើសុំខ្ចី។ សូមរង់ចាំបណ្ណារក្សអនុម័ត។' : 'Borrow request sent. Please wait for approval.')
        : res.message || t('bookDetail.reserveSuccess'),
    }
    // ធ្វើឱ្យចំនួនស្តុកថ្មី៖ ស្ងាត់ មិនបង្ហាញ spinner ហើយបរាជ័យក៏មិនប៉ះពាល់លទ្ធផលកក់
    await fetchBookDetail({ silent: true }).catch(() => {})
  } catch (err) {
    actionFeedback.value = {
      type: 'error',
      text: err.message || t('bookDetail.reserveError'),
    }
  } finally {
    reserving.value = false
  }
}

// ផ្ទុកពេលចូលទំព័រ និងផ្ទុកម្ដងទៀតពេល :id ប្តូរ (component ដដែលត្រូវបានប្រើឡើងវិញ)
watch(
  () => route.params.id,
  (id) => {
    if (!id) return // កំពុងចាកចេញពី route នេះ
    actionFeedback.value = { type: '', text: '' }
    fetchBookDetail()
  },
  { immediate: true },
)
useAutoRefresh(fetchBookDetail) // ទាញទិន្នន័យថ្មីរៀងរាល់ 30 វិនាទី
</script>