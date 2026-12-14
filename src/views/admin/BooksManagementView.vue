<template>
  <main class="books-mgmt-page">
    <div class="books-mgmt-container">
      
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

      <div
        v-if="feedback.text"
        class="alert-banner"
        :class="feedback.type === 'success' ? 'alert-banner--success' : 'alert-banner--error'"
      >
        {{ feedback.text }}
      </div>

      <!-- Search & Filter Bar -->
      <section class="books-mgmt-filters">
        <input
          v-model="searchQuery"
          type="text"
          class="mgmt-input"
          :placeholder="$t('booksMgmt.searchPlaceholder')"
          @keyup.enter="fetchBooks(1)"
        />
        <select v-model="selectedCategory" class="mgmt-select" @change="fetchBooks(1)">
          <option value="">{{ $t('booksMgmt.allCategories') }}</option>
          <option v-for="cat in categories" :key="cat.id" :value="cat.id">
            {{ cat.name }}
          </option>
        </select>
        <button type="button" class="btn-secondary" @click="fetchBooks(1)">
          {{ $t('booksMgmt.searchBtn') }}
        </button>

        <!-- View Mode Toggle (Grid/List) -->
        <div class="books-view" role="group" aria-label="Toggle View">
          <button 
            type="button" 
            class="books-view__btn" 
            :class="{ 'is-active': viewMode === 'grid' }" 
            @click="viewMode = 'grid'"
            title="Grid View"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
          </button>
          <button 
            type="button" 
            class="books-view__btn" 
            :class="{ 'is-active': viewMode === 'list' }" 
            @click="viewMode = 'list'"
            title="List View"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="8" y1="6" x2="21" y2="6"></line>
              <line x1="8" y1="12" x2="21" y2="12"></line>
              <line x1="8" y1="18" x2="21" y2="18"></line>
              <line x1="3" y1="6" x2="3.01" y2="6"></line>
              <line x1="3" y1="12" x2="3.01" y2="12"></line>
              <line x1="3" y1="18" x2="3.01" y2="18"></line>
            </svg>
          </button>
        </div>
      </section>

      <!-- States -->
      <div v-if="loading" class="state-box">
        <p>{{ $t('booksMgmt.loading') }}</p>
      </div>

      <div v-else-if="books.length === 0" class="state-box">
        <h3>{{ $t('booksMgmt.emptyTitle') }}</h3>
        <p>{{ $t('booksMgmt.emptyDesc') }}</p>
        <button type="button" class="btn-primary" @click="openCreateModal">
          + {{ $t('booksMgmt.addNewBtn') }}
        </button>
      </div>

      <!-- Books Catalog Grid/List -->
      <section v-else>
        <div class="catalog-grid" :class="{ 'catalog-grid--list': viewMode === 'list' }">
          <article v-for="book in books" :key="book.id" class="catalog-card">
            
            <div class="catalog-card__cover">
              <span
                class="catalog-card__status"
                :class="book.available_copies > 0 ? 'is-available' : 'is-borrowed'"
              >
                {{ book.available_copies > 0 ? `${book.available_copies}/${book.total_copies} IN STOCK` : 'OUT OF STOCK' }}
              </span>
              <img v-if="book.cover_url" :src="book.cover_url" :alt="book.title" loading="lazy" />
              <div v-else class="catalog-card__placeholder">
                <span aria-hidden="true">📘</span>
                <small>NO COVER</small>
              </div>
            </div>

            <div class="catalog-card__body">
              <span class="catalog-card__cat">{{ book.category?.name || 'Uncategorized' }}</span>
              <h3 class="catalog-card__title">
                <router-link :to="`/home/books/${book.id}`">{{ book.title }}</router-link>
              </h3>
              <p class="catalog-card__author">{{ book.author }}</p>
              
              <div class="catalog-card__meta">
                <span class="catalog-card__isbn">ISBN: {{ book.isbn }}</span>
                <span class="catalog-card__shelf" v-if="book.shelf_location">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  {{ book.shelf_location }}
                </span>
              </div>

              <!-- Actions -->
              <div class="catalog-card__foot">
                <button type="button" class="mgmt-btn-sm btn-edit" @click="openEditModal(book)" :title="$t('booksMgmt.editBtn')">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  <span>{{ $t('booksMgmt.editBtn') }}</span>
                </button>
                <button type="button" class="mgmt-btn-sm btn-delete" @click="confirmDelete(book)" :title="$t('booksMgmt.deleteBtn')">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  <span>{{ $t('booksMgmt.deleteBtn') }}</span>
                </button>
              </div>
            </div>

          </article>
        </div>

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

      <!-- Modal Form -->
      <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
        <div class="modal-card" role="dialog" aria-modal="true">
          <header class="modal-header">
            <h2>{{ isEditing ? $t('booksMgmt.editModalTitle') : $t('booksMgmt.createModalTitle') }}</h2>
            <button type="button" class="modal-close" @click="closeModal" aria-label="Close">&times;</button>
          </header>

          <form class="modal-form" @submit.prevent="submitForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label>ISBN *</label>
                <input v-model="form.isbn" type="text" class="mgmt-input" required />
              </div>

              <div class="form-group">
                <div class="label-with-action">
                  <label>{{ $t('booksMgmt.colCategory') }} *</label>
                  <button
                    type="button"
                    class="btn-inline-add"
                    @click="toggleQuickCategory"
                  >
                    {{ showQuickCategory ? $t('booksMgmt.cancelBtn') : `+ ${$t('booksMgmt.addCategoryBtn')}` }}
                  </button>
                </div>
                <select v-model="form.category_id" class="mgmt-select" required>
                  <option value="" disabled>{{ $t('booksMgmt.selectCategory') }}</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">
                    {{ cat.name }}
                  </option>
                </select>
              </div>
            </div>

            <!-- Quick Category Add -->
            <div v-if="showQuickCategory" class="quick-cat-box">
              <p class="quick-cat-title">{{ $t('booksMgmt.newCategoryTitle') }}</p>
              <div class="form-grid-2">
                <input
                  v-model="newCategory.name"
                  type="text"
                  class="mgmt-input"
                  :placeholder="$t('booksMgmt.categoryNameEnPlaceholder')"
                />
                <input
                  v-model="newCategory.name_km"
                  type="text"
                  class="mgmt-input"
                  :placeholder="$t('booksMgmt.categoryNameKmPlaceholder')"
                />
              </div>
              <p v-if="categoryError" class="form-error-text">{{ categoryError }}</p>
              <div class="quick-cat-actions">
                <button
                  type="button"
                  class="mgmt-btn-sm btn-edit"
                  :disabled="savingCategory"
                  @click="saveNewCategory"
                >
                  {{ savingCategory ? $t('booksMgmt.savingBtn') : $t('booksMgmt.saveCategoryBtn') }}
                </button>
              </div>
            </div>

            <div class="form-group">
              <label>{{ $t('booksMgmt.colTitle') }} *</label>
              <input v-model="form.title" type="text" class="mgmt-input" required />
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label>{{ $t('booksMgmt.colAuthor') }} *</label>
                <input v-model="form.author" type="text" class="mgmt-input" required />
              </div>
              <div class="form-group">
                <label>{{ $t('booksMgmt.colShelf') }}</label>
                <input v-model="form.shelf_location" type="text" class="mgmt-input" placeholder="A1-02" />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label>{{ $t('booksMgmt.totalCopies') }} *</label>
                <input v-model.number="form.total_copies" type="number" min="1" class="mgmt-input" required />
              </div>
              <div class="form-group">
                <label>{{ $t('booksMgmt.availableCopies') }} *</label>
                <input
                  v-model.number="form.available_copies"
                  type="number"
                  min="0"
                  :max="form.total_copies"
                  class="mgmt-input"
                  required
                />
              </div>
            </div>

            <div class="form-group">
              <label>{{ $t('booksMgmt.coverImage') }}</label>
              <input type="file" class="mgmt-input" accept="image/jpeg,image/png,image/webp" @change="handleFileChange" />
              <img v-if="coverPreview" :src="coverPreview" alt="Preview" class="mgmt-cover-preview" />
            </div>

            <div class="form-group">
              <label>{{ $t('booksMgmt.description') }}</label>
              <textarea v-model="form.description" rows="3" class="mgmt-textarea"></textarea>
            </div>

            <p v-if="formError" class="form-error-text">{{ formError }}</p>

            <div class="modal-footer">
              <button type="button" class="btn-secondary" @click="closeModal">
                {{ $t('booksMgmt.cancelBtn') }}
              </button>
              <button type="submit" class="btn-primary" :disabled="submitting">
                {{ submitting ? $t('booksMgmt.savingBtn') : $t('booksMgmt.saveBtn') }}
              </button>
            </div>
          </form>
        </div>
      </div>
      
    </div>
  </main>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../../services/api'

const { t } = useI18n()

const viewMode = ref('list') // ជម្រើសលំនាំដើម: list ឬ grid
const books = ref([])
const categories = ref([])
const loading = ref(true)
const searchQuery = ref('')
const selectedCategory = ref('')
const pagination = reactive({ currentPage: 1, lastPage: 1 })
const feedback = reactive({ type: '', text: '' })

const showModal = ref(false)
const isEditing = ref(false)
const editingId = ref(null)
const submitting = ref(false)
const formError = ref('')
const coverFile = ref(null)
const coverPreview = ref('')

const showQuickCategory = ref(false)
const savingCategory = ref(false)
const categoryError = ref('')
const newCategory = reactive({ name: '', name_km: '' })

const form = reactive({
  isbn: '',
  title: '',
  author: '',
  category_id: '',
  shelf_location: '',
  total_copies: 1,
  available_copies: 1,
  description: '',
})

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

function toggleQuickCategory() {
  showQuickCategory.value = !showQuickCategory.value
  categoryError.value = ''
  newCategory.name = ''
  newCategory.name_km = ''
}

async function saveNewCategory() {
  if (!newCategory.name.trim()) {
    categoryError.value = t('booksMgmt.categoryRequiredError')
    return
  }

  savingCategory.value = true
  categoryError.value = ''

  try {
    const res = await api.post('/staff/categories', {
      name: newCategory.name.trim(),
      name_km: newCategory.name_km.trim() || null,
    })

    if (res.data) {
      categories.value.push(res.data)
      form.category_id = res.data.id
    }

    showQuickCategory.value = false
    newCategory.name = ''
    newCategory.name_km = ''
  } catch (err) {
    categoryError.value = err.message || t('booksMgmt.saveError')
  } finally {
    savingCategory.value = false
  }
}

function resetForm() {
  form.isbn = ''
  form.title = ''
  form.author = ''
  form.category_id = categories.value[0]?.id || ''
  form.shelf_location = ''
  form.total_copies = 1
  form.available_copies = 1
  form.description = ''
  coverFile.value = null
  coverPreview.value = ''
  formError.value = ''
  showQuickCategory.value = false
  categoryError.value = ''
}

function openCreateModal() {
  isEditing.value = false
  editingId.value = null
  resetForm()
  showModal.value = true
}

function openEditModal(book) {
  isEditing.value = true
  editingId.value = book.id
  form.isbn = book.isbn
  form.title = book.title
  form.author = book.author
  form.category_id = book.category_id
  form.shelf_location = book.shelf_location || ''
  form.total_copies = book.total_copies
  form.available_copies = book.available_copies
  form.description = book.description || ''
  coverFile.value = null
  coverPreview.value = book.cover_url || ''
  formError.value = ''
  showQuickCategory.value = false
  showModal.value = true
}

function closeModal() {
  showModal.value = false
}

function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return
  coverFile.value = file
  coverPreview.value = URL.createObjectURL(file)
}

async function submitForm() {
  submitting.value = true
  formError.value = ''

  try {
    const fd = new FormData()
    fd.append('isbn', form.isbn)
    fd.append('title', form.title)
    fd.append('author', form.author)
    fd.append('category_id', String(form.category_id))
    fd.append('shelf_location', form.shelf_location || '')
    fd.append('total_copies', String(form.total_copies))
    fd.append('available_copies', String(form.available_copies))
    fd.append('description', form.description || '')
    if (coverFile.value) {
      fd.append('cover_image', coverFile.value)
    }

    let path = '/staff/books'

    if (isEditing.value && editingId.value) {
      path = `/staff/books/${editingId.value}`
      fd.append('_method', 'PUT')
    }

    // api.js ភ្ជាប់ Authorization ស្វ័យប្រវត្តិ (key: auth_token) និងគ្រប់គ្រង 401/403
    const data = await api.post(path, fd)

    feedback.type = 'success'
    feedback.text = data.message || t('booksMgmt.saveSuccess')
    closeModal()
    await fetchBooks(pagination.currentPage)
    
    // Auto-hide success message after 3 seconds
    setTimeout(() => { feedback.text = '' }, 3000)
  } catch (err) {
    const firstValidation = err.errors ? Object.values(err.errors)[0]?.[0] : null
    formError.value = firstValidation || err.message
  } finally {
    submitting.value = false
  }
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