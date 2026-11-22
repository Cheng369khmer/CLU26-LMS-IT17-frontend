<template>
  <main class="admin-dash-page">
    <div class="admin-dash-container">
      <!-- Header -->
      <header class="admin-dash-header">
        <span class="home-badge">LIBRARIAN DESK</span>
        <h1 class="admin-dash-title">{{ t('librarianDash.title') }}</h1>
        <p class="admin-dash-subtitle">
          {{ t('adminDash.welcome') }} <strong>{{ user?.name || 'Librarian' }}</strong>
          <span v-if="user?.email">({{ user.email }})</span>
        </p>
      </header>

      <!-- Live MySQL Statistics -->
      <section class="admin-dash-stats" :aria-busy="loading">
        <div class="dash-stat-card">
          <span class="dash-stat-label">{{ t('adminDash.statTitles') }}</span>
          <strong class="dash-stat-value">{{ loading ? '…' : stats.total_books }}</strong>
        </div>
        <div class="dash-stat-card">
          <span class="dash-stat-label">{{ t('adminDash.statAvailable') }}</span>
          <strong class="dash-stat-value">{{ loading ? '…' : stats.available_copies }}</strong>
        </div>
        <div class="dash-stat-card">
          <span class="dash-stat-label">{{ t('adminDash.statCategories') }}</span>
          <strong class="dash-stat-value">{{ loading ? '…' : stats.total_categories }}</strong>
        </div>
        <div class="dash-stat-card">
          <span class="dash-stat-label">{{ t('adminDash.statServices') }}</span>
          <strong class="dash-stat-value">
            {{ loading ? '…' : `${stats.total_services} / ${stats.total_faqs}` }}
          </strong>
        </div>
      </section>

      <!-- Librarian CRUD Action Cards -->
      <section class="admin-dash-grid">
        <!-- 1. Books & Categories CRUD -->
        <router-link to="/librarian/books/management" class="dash-action-card">
          <span class="dash-action-icon" aria-hidden="true">📚</span>
          <div>
            <h3>{{ t('adminDash.cardBooksTitle') }}</h3>
            <p>{{ t('adminDash.cardBooksDesc') }}</p>
          </div>
        </router-link>

        <!-- 2. Service Page Dynamic CRUD -->
        <router-link to="/librarian/services/management" class="dash-action-card">
          <span class="dash-action-icon" aria-hidden="true">🛠️</span>
          <div>
            <h3>{{ t('adminDash.cardServicesTitle') }}</h3>
            <p>{{ t('adminDash.cardServicesDesc') }}</p>
          </div>
        </router-link>

        <!-- 3. Circulation Desk (Issue & Return) -->
        <router-link to="/librarian/circulation" class="dash-action-card">
          <span class="dash-action-icon" aria-hidden="true">🔄</span>
          <div>
            <h3>{{ t('librarianDash.cardCirculationTitle') }}</h3>
            <p>{{ t('librarianDash.cardCirculationDesc') }}</p>
          </div>
        </router-link>

        <!-- 4. Public Catalog Preview -->
        <router-link to="/physical-books" class="dash-action-card">
          <span class="dash-action-icon" aria-hidden="true">🌐</span>
          <div>
            <h3>{{ t('adminDash.cardPublicTitle') }}</h3>
            <p>{{ t('adminDash.cardPublicDesc') }}</p>
          </div>
        </router-link>
      </section>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'
import { useAuth } from '../../stores/auth'

const { t } = useI18n()
const { user } = useAuth()

const loading = ref(true)
const stats = ref({
  total_books: 0,
  available_copies: 0,
  total_categories: 0,
  total_services: 0,
  total_faqs: 0,
})

onMounted(async () => {
  loading.value = true
  try {
    const res = await api.get('/staff/dashboard')
    if (res?.data) {
      stats.value = { ...stats.value, ...res.data }
    }
  } catch {
    // ទុកតម្លៃ 0 តាមគោលការណ៍ Zero-Demo
  } finally {
    loading.value = false
  }
})
</script>