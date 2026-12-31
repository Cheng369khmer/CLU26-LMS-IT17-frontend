<template>
  <main class="books-mgmt-page">
    <div class="books-mgmt-container">
      
      <div
        v-if="feedback.text"
        class="alert-banner"
        :class="feedback.type === 'success' ? 'alert-banner--success' : 'alert-banner--error'"
      >
        {{ feedback.text }}
      </div>

      <div v-show="!showModal">
      <!-- Header -->
      <header class="books-mgmt-header">
        <div>
          <h1 class="books-mgmt-title">{{ $t('booksMgmt.title') }}</h1>
          <p class="books-mgmt-subtitle">{{ $t('booksMgmt.subtitle') }}</p>
        </div>
        <button type="button" class="btn-primary" @click="openCreateModal">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          {{ $t('booksMgmt.addNewBtn') }}
        </button>
      </header>

      <nav class="kind-tabs">
        <button type="button" :class="{ on: kind === 'physical' }" @click="kind = 'physical'">Physical Books</button>
        <button type="button" :class="{ on: kind === 'digital' }" @click="kind = 'digital'">Digital Books</button>
      </nav>
      <DigitalBooksView v-if="kind === 'digital' && !showModal" list-only />
      <div v-show="kind === 'physical'">

      <div class="books-ui">
        <BooksToolbar v-model:search="searchQuery" v-model:category="selectedCategory" v-model:view="viewMode" :categories="categories" @search="fetchBooks(1)" />

        <div v-if="!loading && !items.length" class="rounded-xl border border-dashed border-gray-300 bg-white p-10 text-center">
          <h3 class="text-lg">{{ $t('booksMgmt.emptyTitle') }}</h3>
          <p class="mb-4 text-sm text-slate-500">{{ $t('booksMgmt.emptyDesc') }}</p>
          <button type="button" class="btn-secondary" @click="resetFilters">{{ locale === 'km' ? 'សម្អាតតម្រង' : 'Reset filters' }}</button>
        </div>
        <component :is="viewMode === 'grid' ? BooksGridView : BooksListView" v-else :books="items" :loading="loading" @edit="editById" @remove="removeById" />
      </div>

      <section v-if="!loading && items.length">
        <!-- Pagination -->
        <div v-if="pagination.lastPage > 1" class="mgmt-pagination">
          <button
            type="button"
            class="btn-secondary"
            :disabled="pagination.currentPage <= 1"
            @click="fetchBooks(pagination.currentPage - 1)"
          >
            &larr; {{ $t('booksMgmt.prev') }}
          </button>
          <span>Page {{ pagination.currentPage }} of {{ pagination.lastPage }}</span>
          <button
            type="button"
            class="btn-secondary"
            :disabled="pagination.currentPage >= pagination.lastPage"
            @click="fetchBooks(pagination.currentPage + 1)"
          >
            {{ $t('booksMgmt.next') }} &rarr;
          </button>
        </div>
      </section>

      </div>
      </div>

      <BookForm
        v-if="showModal"
        :key="editing?.id || 'new'"
        :book="editing"
        :categories="categories"
        @saved="onSaved"
        @cancel="closeModal"
      />
      
    </div>
  </main>
</template>

<script setup>
import { computed, ref, reactive, watch, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'
import BooksToolbar from '../../components/books/BooksToolbar.vue'
import BooksGridView from '../../components/books/BooksGridView.vue'
import BooksListView from '../../components/books/BooksListView.vue'
import { stockStatus } from '../../components/books/types'
import '../../components/books/books.css'
import BookForm from '../../components/books/BookForm.vue'
import DigitalBooksView from '../librarian/DigitalBooksView.vue'

const { t, locale } = useI18n()

const VIEW_KEY = 'clu-books-view'
function savedView() {
  try { return localStorage.getItem(VIEW_KEY) === 'grid' ? 'grid' : 'list' } catch { return 'list' }
}
const viewMode = ref(savedView())
watch(viewMode, (v) => { try { localStorage.setItem(VIEW_KEY, v) } catch { /* storage blocked */ } })
const books = ref([])
const categories = ref([])
const loading = ref(true)
const searchQuery = ref('')
const selectedCategory = ref('')
const pagination = reactive({ currentPage: 1, lastPage: 1 })
const feedback = reactive({ type: '', text: '' })

const showModal = ref(false)
const kind = ref('physical')
const editing = ref(null)

async function fetchBooks(page = 1) {
  loading.value = true
  try {
    const params = new URLSearchParams({ page: String(page) })
    if (searchQuery.value.trim()) params.append('search', searchQuery.value.trim())
    if (selectedCategory.value) params.append('category_id', String(selectedCategory.value))

    const res = await api.get(`/staff/books?${params.toString()}`)
    books.value = res.data?.books?.data || []
    categories.value = res.data?.categories || []
    pagination.currentPage = res.data?.books?.meta?.current_page || 1
    pagination.lastPage = res.data?.books?.meta?.last_page || 1
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message || t('booksMgmt.loadError')
  } finally {
    loading.value = false
  }
}

function openCreateModal() {
  editing.value = null
  showModal.value = true
}

function openEditModal(book) {
  editing.value = book
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

async function onSaved(message, another) {
  feedback.type = 'success'
  feedback.text = message || t('booksMgmt.saveSuccess')
  if (!another) closeModal()
  await fetchBooks(pagination.currentPage)
  setTimeout(() => { feedback.text = '' }, 3000)
}

const items = computed(() => books.value.map((b) => ({
  id: b.id,
  title: b.title,
  author: b.author || '—',
  category: b.category?.name || 'Uncategorized',
  isbn: b.isbn || '',
  coverUrl: b.cover_url || null,
  availableCopies: b.available_copies,
  totalCopies: b.total_copies,
  shelfLocation: b.shelf_location || '',
  status: stockStatus(b.available_copies),
})))
const findBook = (id) => books.value.find((b) => b.id === id)
const editById = (id) => openEditModal(findBook(id))
const removeById = (id) => confirmDelete(findBook(id))
function resetFilters() {
  searchQuery.value = ''
  selectedCategory.value = ''
  fetchBooks(1)
}

async function confirmDelete(book) {
  if (!window.confirm(`${t('booksMgmt.confirmDelete')} "${book.title}"?`)) return

  try {
    const res = await api.delete(`/staff/books/${book.id}`)
    feedback.type = 'success'
    feedback.text = res.message || t('booksMgmt.deleteSuccess')
    await fetchBooks(pagination.currentPage)
    
    setTimeout(() => { feedback.text = '' }, 3000)
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message || t('booksMgmt.deleteError')
  }
}

onMounted(() => fetchBooks(1))
</script>
<style scoped>
.kind-tabs { display: flex; gap: 8px; margin-bottom: 16px; }
.kind-tabs button { padding: 10px 20px; border: 1px solid #8b1538; border-radius: 999px; background: #fff; color: #8b1538; font: inherit; cursor: pointer; }
.kind-tabs button.on { background: #8b1538; color: #fff; }
</style>
