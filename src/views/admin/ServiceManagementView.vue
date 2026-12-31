<template>
  <main class="books-mgmt-page">
    <div class="books-mgmt-container">
      
      <!-- Header -->
      <header class="books-mgmt-header">
        <div>
          <h1 class="books-mgmt-title">{{ t('serviceMgmt.title') }}</h1>
          <p class="books-mgmt-subtitle">{{ t('serviceMgmt.subtitle') }}</p>
        </div>
        <div class="svc-mgmt-header-actions">
          <router-link to="/service" class="btn-secondary" target="_blank">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            {{ t('serviceMgmt.previewPublicBtn') }}
          </router-link>
        </div>
      </header>

      <!-- Feedback Banner -->
      <div
        v-if="feedback.text"
        class="alert-banner"
        :class="feedback.type === 'success' ? 'alert-banner--success' : 'alert-banner--error'"
      >
        {{ feedback.text }}
      </div>

      <!-- 3 Management Tabs (Underline Clean Style) -->
      <div class="svc-mgmt-tabs-wrapper">
        <div class="svc-mgmt-tabs" role="tablist">
          <button
            type="button"
            class="svc-tab"
            :class="{ 'is-active': activeTab === 'services' }"
            @click="activeTab = 'services'"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect></svg>
            {{ t('serviceMgmt.tabServices') }}
            <span class="svc-tab-badge">{{ services.length }}</span>
          </button>
          <button
            type="button"
            class="svc-tab"
            :class="{ 'is-active': activeTab === 'hours' }"
            @click="activeTab = 'hours'"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
            {{ t('serviceMgmt.tabHours') }}
          </button>
          <button
            type="button"
            class="svc-tab"
            :class="{ 'is-active': activeTab === 'faqs' }"
            @click="activeTab = 'faqs'"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
            {{ t('serviceMgmt.tabFaqs') }}
            <span class="svc-tab-badge">{{ faqs.length }}</span>
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="state-box">
        <p>{{ t('serviceMgmt.loading') }}</p>
      </div>

      <!-- ================= TAB 1: SERVICES CARDS CRUD ================= -->
      <section v-else-if="activeTab === 'services'">
        <div class="svc-mgmt-bar">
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

        <!-- Dynamic Service Cards Layout -->
        <div v-else class="svc-grid">
          <article v-for="item in services" :key="item.id" class="svc-card">
            <div class="svc-card__header">
              <!-- Render exact SVG icon based on DB choice -->
              <div class="svc-card__icon" :style="{ backgroundColor: item.color || '#8a1538' }">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <template v-if="item.icon === 'book'"><path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" /></template>
                  <template v-else-if="item.icon === 'monitor'"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></template>
                  <template v-else-if="item.icon === 'users'"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></template>
                  <template v-else-if="item.icon === 'search'"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></template>
                  <template v-else-if="item.icon === 'printer'"><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></template>
                  <template v-else><path d="m17 1 4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="m7 23-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></template>
                </svg>
              </div>
              <div>
                <h3 class="svc-card__title">{{ item.title_km }}</h3>
                <p class="svc-card__subtitle">{{ item.title_en }}</p>
              </div>
            </div>
            
            <div class="svc-card__link">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
              {{ item.link_to }}
            </div>

            <div class="svc-card__actions">
              <button type="button" class="mgmt-btn-sm btn-edit" @click="openEditService(item)" :title="t('booksMgmt.editBtn')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                <span>{{ t('booksMgmt.editBtn') }}</span>
              </button>
              <button type="button" class="mgmt-btn-sm btn-delete" @click="removeService(item)" :title="t('booksMgmt.deleteBtn')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                <span>{{ t('booksMgmt.deleteBtn') }}</span>
              </button>
            </div>
          </article>
        </div>
      </section>

      <!-- ================= TAB 2: OPENING HOURS & POLICIES ================= -->
      <section v-else-if="activeTab === 'hours'">
        <form @submit.prevent="saveSettings" class="svc-settings-layout">
          
          <!-- Card 1: Opening Hours -->
          <div class="svc-settings-card">
            <header>
              <div class="svc-settings-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
              </div>
              <h2>{{ t('serviceMgmt.hoursSectionTitle') }}</h2>
            </header>
            
            <div class="form-group">
              <label>{{ t('service.monFri') }} *</label>
              <input v-model="settingsForm.weekday_hours" type="text" class="mgmt-input" placeholder="7:30 AM – 8:00 PM" required />
            </div>
            <div class="form-group">
              <label>{{ t('service.sat') }} *</label>
              <input v-model="settingsForm.saturday_hours" type="text" class="mgmt-input" placeholder="8:00 AM – 5:00 PM" required />
            </div>
            <div class="form-group">
              <label>{{ t('service.sun') }}</label>
              <input v-model="settingsForm.sunday_hours" type="text" class="mgmt-input" placeholder="Closed" />
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.contactEmail') }} *</label>
              <input v-model="settingsForm.contact_email" type="email" class="mgmt-input" required />
            </div>
          </div>

          <!-- Card 2: Borrowing Policies -->
          <div class="svc-settings-card">
            <header>
              <div class="svc-settings-icon">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
              </div>
              <h2>{{ t('serviceMgmt.policySectionTitle') }}</h2>
            </header>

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
                <label>{{ t('serviceMgmt.finePerDay') }} ($) *</label>
                <input v-model.number="settingsForm.fine_per_day" type="number" step="0.01" min="0" class="mgmt-input" required />
              </div>
            </div>
            <div class="form-group">
              <label>{{ t('serviceMgmt.maxUnpaidFine') }} ($) *</label>
              <input v-model.number="settingsForm.max_unpaid_fine" type="number" step="0.01" min="0" class="mgmt-input" required />
            </div>

            <!-- Save Button spanning full width at bottom of card 2 -->
            <div style="margin-top: 2rem;">
              <button type="submit" class="btn-primary" style="width: 100%; justify-content: center;" :disabled="savingSettings">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 6px;"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path><polyline points="17 21 17 13 7 13 7 21"></polyline><polyline points="7 3 7 8 15 8"></polyline></svg>
                {{ savingSettings ? t('booksMgmt.savingBtn') : t('serviceMgmt.saveHoursBtn') }}
              </button>
            </div>
          </div>
        </form>
      </section>

      <!-- ================= TAB 3: FAQs CRUD ================= -->
      <section v-else-if="activeTab === 'faqs'">
        <div class="svc-mgmt-bar">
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

        <!-- Modern FAQ List Cards -->
        <div v-else class="faq-list">
          <div v-for="(faq, index) in faqs" :key="faq.id" class="faq-card">
            <div class="faq-card__icon">
              {{ index + 1 }}
            </div>
            <div class="faq-card__content">
              <h3 class="faq-card__q">{{ faq.question_km }}</h3>
              <p class="faq-card__en">{{ faq.question_en }}</p>
              <p class="faq-card__a">{{ faq.answer_km }}</p>
            </div>
            <div class="faq-card__actions">
              <button type="button" class="mgmt-btn-sm btn-edit" @click="openEditFaq(faq)" :title="t('booksMgmt.editBtn')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
              </button>
              <button type="button" class="mgmt-btn-sm btn-delete" @click="removeFaq(faq)" :title="t('booksMgmt.deleteBtn')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
              </button>
            </div>
          </div>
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
    setTimeout(() => { feedback.text = '' }, 3000)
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
    setTimeout(() => { feedback.text = '' }, 3000)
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
    setTimeout(() => { feedback.text = '' }, 3000)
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
    setTimeout(() => { feedback.text = '' }, 3000)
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
    setTimeout(() => { feedback.text = '' }, 3000)
  } catch (err) {
    feedback.type = 'error'
    feedback.text = err.message
  }
}

onMounted(loadAll)
</script>