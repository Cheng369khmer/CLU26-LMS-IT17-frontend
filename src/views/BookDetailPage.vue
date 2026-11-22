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
              :class="book.is_available ? 'badge--available' : 'badge--borrowed'"
            >
              {{
                book.is_available
                  ? `${$t('bookDetail.available')} (${book.available_copies}/${book.total_copies})`
                  : $t('bookDetail.outOfStock')
              }}
            </span>
          </div>

          <h1 class="book-detail-title">{{ book.title }}</h1>
          <p class="book-detail-author">
            <strong>{{ $t('bookDetail.author') }}:</strong> {{ book.author }}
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
              :disabled="!book.is_available || reserving"
              @click="handleReserve"
            >
              {{
                reserving
                  ? $t('bookDetail.reserving')
                  : book.is_available
                    ? $t('bookDetail.reserveBook')
                    : $t('bookDetail.outOfStock')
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
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuth } from '../stores/auth'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { isLoggedIn, user } = useAuth()

const userRole = computed(() => String(user.value?.role || '').toLowerCase())

const book = ref(null)
const loading = ref(true)
const errorMessage = ref('')
const reserving = ref(false)
const actionFeedback = ref({ type: '', text: '' })

async function fetchBookDetail() {
  loading.value = true
  errorMessage.value = ''
  try {
    const res = await api.get(`/home/books/${route.params.id}`)
    book.value = res.data
  } catch (err) {
    errorMessage.value = err.message || t('bookDetail.notFoundDesc')
  } finally {
    loading.value = false
  }
}

function redirectToLogin() {
  router.push({
    path: '/login',
    query: { redirect: route.fullPath },
  })
}

async function handleReserve() {
  if (!book.value || !book.value.is_available) return
  reserving.value = true
  actionFeedback.value = { type: '', text: '' }

  try {
    const res = await api.post('/student/reservations', {
      book_id: book.value.id,
    })
    actionFeedback.value = {
      type: 'success',
      text: res.message || t('bookDetail.reserveSuccess'),
    }
    await fetchBookDetail()
  } catch (err) {
    actionFeedback.value = {
      type: 'error',
      text: err.message || t('bookDetail.reserveError'),
    }
  } finally {
    reserving.value = false
  }
}

onMounted(fetchBookDetail)
</script>