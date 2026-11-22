<template>
  <main class="books-mgmt-page">
    <div class="books-mgmt-container">
      <!-- Header -->
      <header class="books-mgmt-header">
        <div>
          <h1 class="books-mgmt-title">{{ t('serviceMgmt.title') }}</h1>
          <p class="books-mgmt-subtitle">{{ t('serviceMgmt.subtitle') }}</p>
        </div>
        <router-link to="/service" class="btn-secondary">
          👁 {{ t('serviceMgmt.previewPublicBtn') }}
        </router-link>
      </header>

      <!-- Feedback Banner -->
      <div
        v-if="feedback.text"
        class="alert-banner"
        :class="feedback.type === 'success' ? 'alert-banner--success' : 'alert-banner--error'"
      >
        {{ feedback.text }}
      </div>

      <!-- 3 Management Tabs -->
      <div class="books-tabs svc-mgmt-tabs" role="tablist">
        <button
          type="button"
          class="books-tab"
          :class="{ 'is-active': activeTab === 'services' }"
          @click="activeTab = 'services'"
        >
          1. {{ t('serviceMgmt.tabServices') }} ({{ services.length }})
        </button>
        <button
          type="button"
          class="books-tab"
          :class="{ 'is-active': activeTab === 'hours' }"
          @click="activeTab = 'hours'"
        >
          2. {{ t('serviceMgmt.tabHours') }}
        </button>
        <button
          type="button"
          class="books-tab"
          :class="{ 'is-active': activeTab === 'faqs' }"
          @click="activeTab = 'faqs'"
        >
          3. {{ t('serviceMgmt.tabFaqs') }} ({{ faqs.length }})
        </button>
      </div>

      <!-- Loading -->
      <div v-if="loading" class="state-box">
        <p>{{ t('serviceMgmt.loading') }}</p>
      </div>

      <!-- ================= TAB 1: SERVICES CARDS CRUD ================= -->
      <section v-else-if="activeTab === 'services'">
        <div class="books-mgmt-filters svc-mgmt-bar">
          <p class="svc-mgmt-hint">{{ t('serviceMgmt.servicesHint') }}</p>
          <button type="button" class="btn-primary" @click="openCreateService">
            + {{ t('serviceMgmt.addServiceBtn') }}
          </button>
        </div>

        <div v-if="services.length === 0" class="state-box">
          <h3>{{ t('serviceMgmt.emptyServicesTitle') }}</h3>
          <p>{{ t('serviceMgmt.emptyServicesDesc') }}</p>
          <button type="button" class="btn-primary" @click="openCreateService">
            + {{ t('serviceMgmt.addServiceBtn') }}
          </button>
        </div>

        <div v-else class="books-mgmt-table-wrap">
          <table class="mgmt-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{{ t('serviceMgmt.colTitleKm') }}</th>
                <th>{{ t('serviceMgmt.colTitleEn') }}</th>
                <th>{{ t('serviceMgmt.colIcon') }}</th>
                <th>{{ t('serviceMgmt.colLink') }}</th>
                <th>{{ t('booksMgmt.colActions') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, idx) in services" :key="item.id">
                <td>{{ idx + 1 }}</td>
                <td><strong>{{ item.title_km }}</strong></td>
                <td>{{ item.title_en }}</td>
                <td>
                  <span class="badge" :style="{ background: item.color, color: '#fff' }">
                    {{ item.icon }}
                  </span>
                </td>
                <td class="mono-text">{{ item.link_to }}</td>
                <td class="mgmt-actions-cell">
                  <button type="button" class="btn-sm btn-edit" @click="openEditService(item)">
                    {{ t('booksMgmt.editBtn') }}
                  </button>
                  <button type="button" class="btn-sm btn-delete" @click="removeService(item)">
                    {{ t('booksMgmt.deleteBtn') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ================= TAB 2: OPENING HOURS & POLICIES ================= -->
      <section v-else-if="activeTab === 'hours'" class="svc-mgmt-card">
        <form class="modal-form" @submit.prevent="saveSettings">
          <h2 class="svc-mgmt-section-title">{{ t('serviceMgmt.hoursSectionTitle') }}</h2>
          <div class="form-grid-2">
            <div class="form-group">
              <label>{{ t('service.monFri') }} *</label>
              <input v-model="settingsForm.weekday_hours" type="text" class="mgmt-input" placeholder="7:30 AM – 8:00 PM" required />
            </div>
            <div class="form-group">
              <label>{{ t('service.sat') }} *</label>
              <input v-model="settingsForm.saturday_hours" type="text" class="mgmt-input" placeholder="8:00 AM – 5:00 PM" required />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label>{{ t('service.sun') }}</label>
              <input v-model="settingsForm.sunday_hours" type="text" class="mgmt-input" placeholder="Closed" />
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.contactEmail') }} *</label>
              <input v-model="settingsForm.contact_email" type="email" class="mgmt-input" required />
            </div>
          </div>

          <h2 class="svc-mgmt-section-title">{{ t('serviceMgmt.policySectionTitle') }}</h2>
          <div class="form-grid-2">
            <div class="form-group">
              <label>{{ t('serviceMgmt.loanDays') }} *</label>
              <input v-model.number="settingsForm.loan_days" type="number" min="1" class="mgmt-input" required />
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.renewMax') }} *</label>
              <input v-model.number="settingsForm.renew_max" type="number" min="0" class="mgmt-input" required />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label>{{ t('serviceMgmt.renewDays') }} *</label>
              <input v-model.number="settingsForm.renew_days" type="number" min="1" class="mgmt-input" required />
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.finePerDay') }} *</label>
              <input v-model.number="settingsForm.fine_per_day" type="number" step="0.01" min="0" class="mgmt-input" required />
            </div>
          </div>

          <div class="form-group">
            <label>{{ t('serviceMgmt.maxUnpaidFine') }} *</label>
            <input v-model.number="settingsForm.max_unpaid_fine" type="number" step="0.01" min="0" class="mgmt-input" required />
          </div>

          <div class="modal-footer">
            <button type="submit" class="btn-primary" :disabled="savingSettings">
              {{ savingSettings ? t('booksMgmt.savingBtn') : t('serviceMgmt.saveHoursBtn') }}
            </button>
          </div>
        </form>
      </section>

      <!-- ================= TAB 3: FAQs CRUD ================= -->
      <section v-else-if="activeTab === 'faqs'">
        <div class="books-mgmt-filters svc-mgmt-bar">
          <p class="svc-mgmt-hint">{{ t('serviceMgmt.faqsHint') }}</p>
          <button type="button" class="btn-primary" @click="openCreateFaq">
            + {{ t('serviceMgmt.addFaqBtn') }}
          </button>
        </div>

        <div v-if="faqs.length === 0" class="state-box">
          <h3>{{ t('serviceMgmt.emptyFaqsTitle') }}</h3>
          <p>{{ t('serviceMgmt.emptyFaqsDesc') }}</p>
          <button type="button" class="btn-primary" @click="openCreateFaq">
            + {{ t('serviceMgmt.addFaqBtn') }}
          </button>
        </div>

        <div v-else class="books-mgmt-table-wrap">
          <table class="mgmt-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{{ t('serviceMgmt.colQuestionKm') }}</th>
                <th>{{ t('serviceMgmt.colQuestionEn') }}</th>
                <th>{{ t('booksMgmt.colActions') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(faq, idx) in faqs" :key="faq.id">
                <td>{{ idx + 1 }}</td>
                <td><strong>{{ faq.question_km }}</strong></td>
                <td>{{ faq.question_en }}</td>
                <td class="mgmt-actions-cell">
                  <button type="button" class="btn-sm btn-edit" @click="openEditFaq(faq)">
                    {{ t('booksMgmt.editBtn') }}
                  </button>
                  <button type="button" class="btn-sm btn-delete" @click="removeFaq(faq)">
                    {{ t('booksMgmt.deleteBtn') }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- ================= MODAL: CREATE / EDIT SERVICE ================= -->
      <div v-if="serviceModal.open" class="modal-backdrop" @click.self="serviceModal.open = false">
        <div class="modal-card">
          <header class="modal-header">
            <h2>{{ serviceModal.isEdit ? t('serviceMgmt.editServiceTitle') : t('serviceMgmt.addServiceBtn') }}</h2>
            <button type="button" class="modal-close" @click="serviceModal.open = false">×</button>
          </header>

          <form class="modal-form" @submit.prevent="submitService">
            <div class="form-grid-2">
              <div class="form-group">
                <label>{{ t('serviceMgmt.colTitleKm') }} *</label>
                <input v-model="serviceForm.title_km" type="text" class="mgmt-input" required />
              </div>
              <div class="form-group">
                <label>{{ t('serviceMgmt.colTitleEn') }} *</label>
                <input v-model="serviceForm.title_en" type="text" class="mgmt-input" required />
              </div>
            </div>

            <div class="form-grid-2">
              <div class="form-group">
                <label>{{ t('serviceMgmt.colIcon') }}</label>
                <select v-model="serviceForm.icon" class="mgmt-select">
                  <option value="book">Book (ខ្ចីសៀវភៅ)</option>
                  <option value="monitor">Monitor (បណ្ណាល័យឌីជីថល)</option>
                  <option value="users">Users (បន្ទប់សិក្សា)</option>
                  <option value="search">Search (ជំនួយស្រាវជ្រាវ)</option>
                  <option value="printer">Printer (បោះពុម្ព & ស្កេន)</option>
                  <option value="swap">Swap (ខ្ចីឆ្លងបណ្ណាល័យ)</option>
                </select>
              </div>
              <div class="form-group">
                <label>{{ t('serviceMgmt.colColor') }}</label>
                <select v-model="serviceForm.color" class="mgmt-select">
                  <option value="#8a1538">CLU Maroon (#8a1538)</option>
                  <option value="#1e3a5f">Navy Blue (#1e3a5f)</option>
                  <option value="#0f8a6b">Emerald Green (#0f8a6b)</option>
                  <option value="#7c5cc4">Royal Purple (#7c5cc4)</option>
                  <option value="#e0561b">Warm Orange (#e0561b)</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>{{ t('serviceMgmt.colLink') }}</label>
              <select v-model="serviceForm.link_to" class="mgmt-select">
                <option value="/physical-books">/physical-books (សៀវភៅរូបវន្ត)</option>
                <option value="/digital-books">/digital-books (សៀវភៅឌីជីថល)</option>
                <option value="/categories">/categories (ប្រភេទសៀវភៅ)</option>
                <option value="/reservations">/reservations (កក់បន្ទប់ / សៀវភៅ)</option>
                <option value="/contact">/contact (ទំនាក់ទំនងបណ្ណារក្ស)</option>
              </select>
            </div>

            <div class="form-group">
              <label>{{ t('serviceMgmt.descKm') }} *</label>
              <textarea v-model="serviceForm.description_km" rows="2" class="mgmt-textarea" required></textarea>
            </div>

            <div class="form-group">
              <label>{{ t('serviceMgmt.descEn') }} *</label>
              <textarea v-model="serviceForm.description_en" rows="2" class="mgmt-textarea" required></textarea>
            </div>

            <p v-if="modalError" class="form-error-text">{{ modalError }}</p>

            <div class="modal-footer">
              <button type="button" class="btn-secondary" @click="serviceModal.open = false">
                {{ t('booksMgmt.cancelBtn') }}
              </button>
              <button type="submit" class="btn-primary" :disabled="submitting">
                {{ submitting ? t('booksMgmt.savingBtn') : t('booksMgmt.saveBtn') }}
              </button>
            </div>
          </form>
        </div>
      </div>

      <!-- ================= MODAL: CREATE / EDIT FAQ ================= -->
      <div v-if="faqModal.open" class="modal-backdrop" @click.self="faqModal.open = false">
        <div class="modal-card">
          <header class="modal-header">
            <h2>{{ faqModal.isEdit ? t('serviceMgmt.editFaqTitle') : t('serviceMgmt.addFaqBtn') }}</h2>
            <button type="button" class="modal-close" @click="faqModal.open = false">×</button>
          </header>

          <form class="modal-form" @submit.prevent="submitFaq">
            <div class="form-group">
              <label>{{ t('serviceMgmt.colQuestionKm') }} *</label>
              <input v-model="faqForm.question_km" type="text" class="mgmt-input" required />
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.colQuestionEn') }} *</label>
              <input v-model="faqForm.question_en" type="text" class="mgmt-input" required />
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.answerKm') }} *</label>
              <textarea v-model="faqForm.answer_km" rows="3" class="mgmt-textarea" required></textarea>
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.answerEn') }} *</label>
              <textarea v-model="faqForm.answer_en" rows="3" class="mgmt-textarea" required></textarea>
            </div>

            <p v-if="modalError" class="form-error-text">{{ modalError }}</p>

            <div class="modal-footer">
              <button type="button" class="btn-secondary" @click="faqModal.open = false">
                {{ t('booksMgmt.cancelBtn') }}
              </button>
              <button type="submit" class="btn-primary" :disabled="submitting">
                {{ submitting ? t('booksMgmt.savingBtn') : t('booksMgmt.saveBtn') }}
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

const activeTab = ref('services')
const loading = ref(true)
const submitting = ref(false)
const savingSettings = ref(false)
const modalError = ref('')
const feedback = reactive({ type: '', text: '' })

const services = ref([])
const faqs = ref([])

const settingsForm = reactive({
  weekday_hours: '7:30 AM – 8:00 PM',
  saturday_hours: '8:00 AM – 5:00 PM',
  sunday_hours: 'Closed',
  contact_email: 'library@clu.edu.kh',
  loan_days: 14,
  renew_max: 2,
  renew_days: 7,
  fine_per_day: 0.25,
  max_unpaid_fine: 5.0,
})

const serviceModal = reactive({ open: false, isEdit: false, id: null })
const serviceForm = reactive({
  title_km: '',
  title_en: '',
  description_km: '',
  description_en: '',
  icon: 'book',
  color: '#8a1538',
  link_to: '/physical-books',
})

const faqModal = reactive({ open: false, isEdit: false, id: null })
const faqForm = reactive({
  question_km: '',
  question_en: '',
  answer_km: '',
  answer_en: '',
})

async function loadAll() {
  loading.value = true
  try {
    const res = await api.get('/staff/services-manage')
    services.value = res?.data?.services || []
    faqs.value = res?.data?.faqs || []
    if (res?.data?.settings) {
      Object.assign(settingsForm, res.data.settings)
    }
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message || t('serviceMgmt.loadError')
  } finally {
    loading.value = false
  }
}

/* ---------- Service Cards Actions ---------- */
function openCreateService() {
  serviceModal.open = true
  serviceModal.isEdit = false
  serviceModal.id = null
  modalError.value = ''
  Object.assign(serviceForm, {
    title_km: '',
    title_en: '',
    description_km: '',
    description_en: '',
    icon: 'book',
    color: '#8a1538',
    link_to: '/physical-books',
  })
}

function openEditService(item) {
  serviceModal.open = true
  serviceModal.isEdit = true
  serviceModal.id = item.id
  modalError.value = ''
  Object.assign(serviceForm, {
    title_km: item.title_km,
    title_en: item.title_en,
    description_km: item.description_km,
    description_en: item.description_en,
    icon: item.icon || 'book',
    color: item.color || '#8a1538',
    link_to: item.link_to || '/physical-books',
  })
}

async function submitService() {
  submitting.value = true
  modalError.value = ''
  try {
    if (serviceModal.isEdit) {
      await api.put(`/staff/services/${serviceModal.id}`, serviceForm)
    } else {
      await api.post('/staff/services', serviceForm)
    }
    serviceModal.open = false
    feedback.type = 'success'
    feedback.text = t('serviceMgmt.savedSuccess')
    await loadAll()
  } catch (err) {
    modalError.value = err.message || t('serviceMgmt.saveError')
  } finally {
    submitting.value = false
  }
}

async function removeService(item) {
  if (!window.confirm(`${t('booksMgmt.confirmDelete')} "${item.title_km}"?`)) return
  try {
    await api.delete(`/staff/services/${item.id}`)
    feedback.type = 'success'
    feedback.text = t('serviceMgmt.deletedSuccess')
    await loadAll()
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message
  }
}

/* ---------- Opening Hours & Policy Settings ---------- */
async function saveSettings() {
  savingSettings.value = true
  try {
    await api.put('/staff/service-settings', settingsForm)
    feedback.type = 'success'
    feedback.text = t('serviceMgmt.savedSuccess')
    await loadAll()
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message || t('serviceMgmt.saveError')
  } finally {
    savingSettings.value = false
  }
}

/* ---------- FAQs Actions ---------- */
function openCreateFaq() {
  faqModal.open = true
  faqModal.isEdit = false
  faqModal.id = null
  modalError.value = ''
  Object.assign(faqForm, {
    question_km: '',
    question_en: '',
    answer_km: '',
    answer_en: '',
  })
}

function openEditFaq(faq) {
  faqModal.open = true
  faqModal.isEdit = true
  faqModal.id = faq.id
  modalError.value = ''
  Object.assign(faqForm, {
    question_km: faq.question_km,
    question_en: faq.question_en,
    answer_km: faq.answer_km,
    answer_en: faq.answer_en,
  })
}

async function submitFaq() {
  submitting.value = true
  modalError.value = ''
  try {
    if (faqModal.isEdit) {
      await api.put(`/staff/faqs/${faqModal.id}`, faqForm)
    } else {
      await api.post('/staff/faqs', faqForm)
    }
    faqModal.open = false
    feedback.type = 'success'
    feedback.text = t('serviceMgmt.savedSuccess')
    await loadAll()
  } catch (err) {
    modalError.value = err.message || t('serviceMgmt.saveError')
  } finally {
    submitting.value = false
  }
}

async function removeFaq(faq) {
  if (!window.confirm(`${t('booksMgmt.confirmDelete')} "${faq.question_km}"?`)) return
  try {
    await api.delete(`/staff/faqs/${faq.id}`)
    feedback.type = 'success'
    feedback.text = t('serviceMgmt.deletedSuccess')
    await loadAll()
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message
  }
}

onMounted(loadAll)
</script>