<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import api from '../services/api'
import { useAuth } from '../stores/auth'

const { t, locale } = useI18n()
const { isLoggedIn, user } = useAuth()

const userRole = computed(() => String(user.value?.role || '').toLowerCase())
const canManage = computed(
  () => isLoggedIn.value && (userRole.value === 'admin' || userRole.value === 'librarian')
)
const manageRoute = computed(() =>
  userRole.value === 'admin' ? '/admin/services/management' : '/librarian/services/management'
)

const loading = ref(true)
const openFaq = ref(0)
const rawServices = ref([])
const rawFaqs = ref([])
const settings = ref({
  weekday_hours: '',
  saturday_hours: '',
  sunday_hours: 'Closed',
  contact_email: 'library@clu.edu.kh',
  loan_days: 14,
  renew_max: 2,
  renew_days: 7,
  fine_per_day: 0.25,
  max_unpaid_fine: 5,
  has_custom_hours: false,
})

onMounted(async () => {
  loading.value = true
  try {
    const res = await api.get('/public/library-info')
    rawServices.value = res?.services || res?.data?.services || []
    rawFaqs.value = res?.faqs || res?.data?.faqs || []
    if (res?.settings || res?.data?.settings) {
      settings.value = { ...settings.value, ...(res.settings || res.data.settings) }
    }
  } catch {
    rawServices.value = []
    rawFaqs.value = []
  } finally {
    loading.value = false
  }
})

const localizedServices = computed(() =>
  rawServices.value.map((s) => ({
    ...s,
    displayTitle: locale.value === 'km' ? (s.title_km || s.title_en) : (s.title_en || s.title_km),
    subTitle: locale.value === 'km' ? s.title_en : s.title_km,
    displayText:
      locale.value === 'km'
        ? (s.description_km || s.description_en)
        : (s.description_en || s.description_km),
    to: s.link_to || '/physical-books',
  }))
)

const steps = computed(() => [
  { title: t('service.step1Title'), text: t('service.step1Text') },
  { title: t('service.step2Title'), text: t('service.step2Text') },
  { title: t('service.step3Title'), text: t('service.step3Text') },
  { title: t('service.step4Title'), text: t('service.step4Text') },
])

const hours = computed(() => {
  if (!settings.value.has_custom_hours) return []
  const sunVal = String(settings.value.sunday_hours || '').trim()
  const isSunClosed = !sunVal || sunVal.toLowerCase() === 'closed'
  return [
    { day: t('service.monFri'), time: settings.value.weekday_hours, closed: false },
    { day: t('service.sat'), time: settings.value.saturday_hours, closed: false },
    { day: t('service.sun'), time: isSunClosed ? t('service.closed') : sunVal, closed: isSunClosed },
    { day: t('service.holidays'), time: t('service.closed'), closed: true },
  ]
})

const localizedFaqs = computed(() =>
  rawFaqs.value.map((f) => ({
    id: f.id,
    q: locale.value === 'km' ? (f.question_km || f.question_en) : (f.question_en || f.question_km),
    a: locale.value === 'km' ? (f.answer_km || f.answer_en) : (f.answer_en || f.answer_km),
  }))
)

function toggleFaq(i) {
  openFaq.value = openFaq.value === i ? null : i
}
</script>

<template>
  <div class="service">
    <!-- Hero Banner -->
    <section class="hero">
      <div class="wrap">
        <div class="service-hero-row">
          <div>
            <h1 class="hero__title">{{ t('service.heroTitle') }}</h1>
            <p class="hero__km">{{ t('service.heroSub') }}</p>
            <p class="hero__text">{{ t('service.heroDesc') }}</p>
            <nav class="crumbs" aria-label="Breadcrumb">
              <router-link to="/">{{ t('nav.home') }}</router-link>
              <span aria-hidden="true">›</span>
              <span aria-current="page">{{ t('nav.service') }}</span>
            </nav>
          </div>

          <!-- ប៊ូតុងសម្រាប់ Admin & Librarian ចូលកែប្រែទំព័រ Service ផ្ទាល់ -->
          <router-link v-if="canManage" :to="manageRoute" class="help__btn">
            ⚙ {{ t('serviceMgmt.manageBtn') }}
          </router-link>
        </div>
      </div>
    </section>

    <div class="wrap body">
      <!-- 1. What We Offer (Dynamic Cards from MySQL) -->
      <section aria-labelledby="offer-title">
        <div class="head">
          <h2 id="offer-title" class="h2">{{ t('service.offerTitle') }}</h2>
          <p class="sub">{{ t('service.offerSub') }}</p>
        </div>

        <div v-if="loading" class="cards">
          <div v-for="n in 3" :key="n" class="card card--skeleton">
            <span class="sk sk--icon"></span>
            <span class="sk sk--title"></span>
            <span class="sk sk--line"></span>
            <span class="sk sk--line sk--short"></span>
          </div>
        </div>

        <div v-else-if="localizedServices.length === 0" class="empty">
          <span class="empty__icon" aria-hidden="true">📋</span>
          <p class="empty__text">{{ t('service.noServices') }}</p>
          <router-link v-if="canManage" :to="manageRoute" class="empty__btn">
            + {{ t('serviceMgmt.addServiceBtn') }}
          </router-link>
        </div>

        <div v-else class="cards">
          <article v-for="s in localizedServices" :key="s.id" class="card">
            <span class="card__icon" :style="{ background: s.color || '#8a1538' }" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <template v-if="s.icon === 'book'"><path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" /></template>
                <template v-else-if="s.icon === 'monitor'"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></template>
                <template v-else-if="s.icon === 'users'"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></template>
                <template v-else-if="s.icon === 'search'"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></template>
                <template v-else-if="s.icon === 'printer'"><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></template>
                <template v-else><path d="m17 1 4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="m7 23-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></template>
              </svg>
            </span>
            <h3 class="card__title">{{ s.displayTitle }}</h3>
            <p v-if="s.subTitle && s.subTitle !== s.displayTitle" class="card__km">{{ s.subTitle }}</p>
            <p class="card__text">{{ s.displayText }}</p>
            <router-link :to="s.to" class="card__more">
              {{ t('service.learnMore') }}
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
            </router-link>
          </article>
        </div>
      </section>

      <!-- 2. How to Borrow + Opening Hours (Dynamic from MySQL) -->
      <section class="pair">
        <div class="panel">
          <h2 class="h3">{{ t('service.howToBorrow') }}</h2>
          <ol class="steps">
            <li v-for="(st, i) in steps" :key="i" class="step">
              <span class="step__no">{{ i + 1 }}</span>
              <div>
                <p class="step__title">{{ st.title }}</p>
                <p class="step__text">{{ st.text }}</p>
              </div>
            </li>
          </ol>
        </div>

        <div class="panel">
          <h2 class="h3">{{ t('service.openingHours') }}</h2>
          <div v-if="hours.length === 0" class="empty empty--inline">
            <p class="empty__text">{{ t('service.noHours') }}</p>
            <router-link v-if="canManage" :to="manageRoute" class="empty__btn">
              {{ t('serviceMgmt.editHoursBtn') }}
            </router-link>
          </div>
          <template v-else>
            <dl class="hours">
              <div v-for="h in hours" :key="h.day" class="hours__row">
                <dt>{{ h.day }}</dt>
                <dd :class="{ 'is-closed': h.closed }">{{ h.time }}</dd>
              </div>
            </dl>
            <a :href="`mailto:${settings.contact_email}`" class="mail">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 7L2 7" /></svg>
              {{ settings.contact_email }}
            </a>
          </template>
        </div>
      </section>

      <!-- 3. Frequently Asked Questions (Dynamic from MySQL) -->
      <section aria-labelledby="faq-title" class="faq">
        <h2 id="faq-title" class="h3">{{ t('service.faqTitle') }}</h2>

        <div v-if="localizedFaqs.length === 0" class="empty">
          <p class="empty__text">{{ t('service.noFaqs') }}</p>
          <router-link v-if="canManage" :to="manageRoute" class="empty__btn">
            + {{ t('serviceMgmt.addFaqBtn') }}
          </router-link>
        </div>

        <div
          v-for="(f, i) in localizedFaqs"
          v-else
          :key="f.id"
          class="faq__item"
          :class="{ 'is-open': openFaq === i }"
        >
          <h3 class="faq__head">
            <button
              type="button"
              class="faq__btn"
              :aria-expanded="openFaq === i"
              :aria-controls="`faq-${f.id}`"
              @click="toggleFaq(i)"
            >
              <span>{{ f.q }}</span>
              <svg class="faq__chev" :class="{ 'is-open': openFaq === i }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </h3>
          <div v-show="openFaq === i" :id="`faq-${f.id}`" class="faq__body">{{ f.a }}</div>
        </div>
      </section>

      <!-- 4. Help Banner -->
      <section class="help">
        <div>
          <h2 class="help__title">{{ t('service.helpTitle') }}</h2>
          <p class="help__text">{{ t('service.helpText') }}</p>
        </div>
        <router-link to="/contact" class="help__btn">{{ t('nav.contact') }}</router-link>
      </section>
    </div>
  </div>
</template>