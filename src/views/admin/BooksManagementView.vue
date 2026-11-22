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
          + {{ $t('booksMgmt.addNewBtn') }}
        </button>
      </header>

      <!-- Global Feedback Banner -->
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
      </section>

      <!-- Loading State -->
      <div v-if="loading" class="state-box">
        <p>{{ $t('booksMgmt.loading') }}</p>
      </div>

      <!-- Empty State (Zero-Demo) -->
      <div v-else-if="books.length === 0" class="state-box">
        <h3>{{ $t('booksMgmt.emptyTitle') }}</h3>
        <p>{{ $t('booksMgmt.emptyDesc') }}</p>
        <button type="button" class="btn-primary" @click="openCreateModal">
          + {{ $t('booksMgmt.addNewBtn') }}
        </button>
      </div>

      <!-- Books Inventory Table -->
      <section v-else class="books-mgmt-table-wrap">
        <table class="mgmt-table">
          <thead>
            <tr>
              <th>{{ $t('booksMgmt.colCover') }}</th>
              <th>ISBN</th>
              <th>{{ $t('booksMgmt.colTitle') }}</th>
              <th>{{ $t('booksMgmt.colAuthor') }}</th>
              <th>{{ $t('booksMgmt.colCategory') }}</th>
              <th>{{ $t('booksMgmt.colStock') }}</th>
              <th>{{ $t('booksMgmt.colShelf') }}</th>
              <th>{{ $t('booksMgmt.colActions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="book in books" :key="book.id">
              <td>
                <img
                  v-if="book.cover_url"
                  :src="book.cover_url"
                  :alt="book.title"
                  class="mgmt-thumb"
                />
                <span v-else class="mgmt-thumb-empty">📘</span>
              </td>
              <td class="mono-text">{{ book.isbn }}</td>
              <td>
                <router-link :to="`/home/books/${book.id}`" class="mgmt-book-link">
                  {{ book.title }}
                </router-link>
              </td>
              <td>{{ book.author }}</td>
              <td>{{ book.category?.name || '-' }}</td>
              <td>
                <span
                  class="badge"
                  :class="book.available_copies > 0 ? 'badge--available' : 'badge--borrowed'"
                >
                  {{ book.available_copies }} / {{ book.total_copies }}
                </span>
              </td>
              <td>{{ book.shelf_location || '-' }}</td>
              <td class="mgmt-actions-cell">
                <button type="button" class="btn-sm btn-edit" @click="openEditModal(book)">
                  {{ $t('booksMgmt.editBtn') }}
                </button>
                <button type="button" class="btn-sm btn-delete" @click="confirmDelete(book)">
                  {{ $t('booksMgmt.deleteBtn') }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Pagination -->
        <div v-if="pagination.lastPage > 1" class="mgmt-pagination">
          <button
            type="button"
            class="btn-secondary"
            :disabled="pagination.currentPage <= 1"
            @click="fetchBooks(pagination.currentPage - 1)"
          >
            ← {{ $t('booksMgmt.prev') }}
          </button>
          <span>{{ pagination.currentPage }} / {{ pagination.lastPage }}</span>
          <button
            type="button"
            class="btn-secondary"
            :disabled="pagination.currentPage >= pagination.lastPage"
            @click="fetchBooks(pagination.currentPage + 1)"
          >
            {{ $t('booksMgmt.next') }} →
          </button>
        </div>
      </section>

      <!-- Create / Edit Book Modal -->
      <div v-if="showModal" class="modal-backdrop" @click.self="closeModal">
        <div class="modal-card">
          <header class="modal-header">
            <h2>{{ isEditing ? $t('booksMgmt.editModalTitle') : $t('booksMgmt.createModalTitle') }}</h2>
            <button type="button" class="modal-close" @click="closeModal">×</button>
          </header>

          <form class="modal-form" @submit.prevent="submitForm">
            <div class="form-grid-2">
              <div class="form-group">
                <label>ISBN *</label>
                <input v-model="form.isbn" type="text" class="mgmt-input" required />
              </div>

              <!-- ប្រអប់ជ្រើសរើសប្រភេទ + ប៊ូតុងបន្ថែមប្រភេទថ្មី -->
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

            <!-- ប្រអប់បញ្ចូលប្រភេទសៀវភៅថ្មីភ្លាមៗ (សម្រាប់ Admin & Librarian) -->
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
                  class="btn-sm btn-edit"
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
              <input type="file" accept="image/jpeg,image/png,image/webp" @change="handleFileChange" />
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

// State សម្រាប់បន្ថែមប្រភេទសៀវភៅថ្មី (Quick Add Category)
const showQuickCategory = ref(false)
const savingCategory = ref(false)
const categoryError = ref('')
const newCategory = reactive({
  name: '',
  name_km: '',
})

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

    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    const baseUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
    let url = `${baseUrl}/staff/books`

    if (isEditing.value && editingId.value) {
      url = `${baseUrl}/staff/books/${editingId.value}`
      fd.append('_method', 'PUT')
    }

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: fd,
    })

    const data = await response.json()
    if (!response.ok) {
      const firstValidation = data.errors ? Object.values(data.errors)[0]?.[0] : null
      throw new Error(firstValidation || data.message || t('booksMgmt.saveError'))
    }

    feedback.type = 'success'
    feedback.text = data.message || t('booksMgmt.saveSuccess')
    closeModal()
    await fetchBooks(pagination.currentPage)
  } catch (err) {
    formError.value = err.message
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
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message || t('booksMgmt.deleteError')
  }
}

onMounted(() => fetchBooks(1))
</script>