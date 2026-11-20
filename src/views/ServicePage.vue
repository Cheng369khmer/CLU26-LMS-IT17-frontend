<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const loading = ref(true)
const openFaq = ref(0)

// 1. State សម្រាប់ទិន្នន័យពិតពី Database (ទទេទាំងអស់ រង់ចាំ Admin/Librarian បញ្ចូល)
const servicesList = ref([])
const hoursList = ref([])
const faqsList = ref([])
const contactEmail = ref('')

// 2. ទាញទិន្នន័យពិតពី Laravel API ពេលបើកទំព័រ (ប្រើ fetch ស្តង់ដារ មិនឱ្យគាំងទំព័រ)
onMounted(async () => {
  loading.value = true
  try {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'
    const response = await fetch(`${apiUrl}/public/library-info`, {
      headers: { Accept: 'application/json' },
    })
    if (response.ok) {
      const data = await response.json()
      servicesList.value = data.services || []
      hoursList.value = data.hours || []
      faqsList.value = data.faqs || []
      contactEmail.value = data.settings?.contact_email || ''
    }
  } catch {
    // បើ Backend មិនទាន់បើក ឬគ្មានទិន្នន័យ ទុកឱ្យនៅទទេ (មិនគាំងទំព័រឡើយ)
    servicesList.value = []
    hoursList.value = []
    faqsList.value = []
  } finally {
    loading.value = false
  }
})

// 3. រៀបចំទិន្នន័យពី Database តាមភាសាដែល User ជ្រើសរើស (km ឬ en)
const localizedServices = computed(() => {
  return servicesList.value.map((s) => ({
    ...s,
    displayTitle: locale.value === 'km' ? (s.title_km || s.title_en) : (s.title_en || s.title_km),
    subTitle: locale.value === 'km' ? s.title_en : s.title_km,
    displayText: locale.value === 'km' ? (s.desc_km || s.desc_en) : (s.desc_en || s.desc_km),
  }))
})

const localizedHours = computed(() => {
  return hoursList.value.map((h) => ({
    day: locale.value === 'km' ? (h.day_km || h.day_en) : (h.day_en || h.day_km),
    time: h.is_closed ? t('service.closed') : h.time,
    closed: Boolean(h.is_closed),
  }))
})

const localizedFaqs = computed(() => {
  return faqsList.value.map((f) => ({
    q: locale.value === 'km' ? (f.question_km || f.question_en) : (f.question_en || f.question_km),
    a: locale.value === 'km' ? (f.answer_km || f.answer_en) : (f.answer_en || f.answer_km),
  }))
})

// 4. ជំហាននៃការខ្ចីសៀវភៅ (ទាញពាក្យពី i18n)
const steps = computed(() => [
  { title: t('service.step1Title'), text: t('service.step1Text') },
  { title: t('service.step2Title'), text: t('service.step2Text') },
  { title: t('service.step3Title'), text: t('service.step3Text') },
  { title: t('service.step4Title'), text: t('service.step4Text') },
])

function toggleFaq(i) {
  openFaq.value = openFaq.value === i ? null : i
}
</script>

<template>
  <div class="service">
    <!-- ===== 1. Hero Banner ===== -->
    <section class="hero">
      <div class="wrap">
        <h1 class="hero__title">{{ t('service.heroTitle') }}</h1>
        <p class="hero__km">{{ t('service.heroSub') }}</p>
        <p class="hero__text">{{ t('service.heroDesc') }}</p>
        <nav class="crumbs" aria-label="Breadcrumb">
          <router-link to="/">{{ t('nav.home') }}</router-link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{{ t('nav.service') }}</span>
        </nav>
      </div>
    </section>

    <div class="wrap body">
      <!-- ===== 2. What we offer (Dynamic ពី Database) ===== -->
      <section aria-labelledby="offer-title">
        <header class="head">
          <h2 id="offer-title" class="h2">{{ t('service.offerTitle') }}</h2>
          <p class="sub">{{ t('service.offerSub') }}</p>
        </header>

        <!-- Loading: skeleton cards (ជំនួសអក្សរ Loading ធម្មតា) -->
        <template v-if="loading">
          <p class="sr-only" role="status">{{ t('service.loading') }}</p>
          <div class="cards" aria-hidden="true">
            <div v-for="n in 3" :key="n" class="card card--skeleton">
              <span class="sk sk--icon"></span>
              <span class="sk sk--title"></span>
              <span class="sk sk--line"></span>
              <span class="sk sk--line sk--short"></span>
            </div>
          </div>
        </template>

        <!-- Empty state -->
        <div v-else-if="localizedServices.length === 0" class="empty">
          <span class="empty__icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" /></svg>
          </span>
          <p class="empty__text">{{ t('service.noServices') }}</p>
          <router-link to="/contact" class="empty__btn">{{ t('nav.contact') }}</router-link>
        </div>

        <div v-else class="cards">
          <article v-for="s in localizedServices" :key="s.id || s.key" class="card">
            <span class="card__icon" :style="{ background: s.color || '#8a1538' }" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <template v-if="s.icon === 'book'"><path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" /></template>
                <template v-else-if="s.icon === 'monitor'"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></template>
                <template v-else-if="s.icon === 'users'"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></template>
                <template v-else-if="s.icon === 'search'"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></template>
                <template v-else-if="s.icon === 'printer'"><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></template>
                <template v-else><path d="m17 1 4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="m7 23-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></template>
              </svg>
            </span>
            <h3 class="card__title">{{ s.displayTitle }}</h3>
            <p class="card__km">{{ s.subTitle }}</p>
            <p class="card__text">{{ s.displayText }}</p>
            <router-link :to="s.route || '/contact'" class="card__more">
              {{ t('service.learnMore') }}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
            </router-link>
          </article>
        </div>
      </section>

      <!-- ===== 3. How to borrow + Opening hours ===== -->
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

          <div v-if="localizedHours.length === 0" class="empty empty--inline">
            <span class="empty__icon" aria-hidden="true">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
            </span>
            <p class="empty__text">{{ t('service.noHours') }}</p>
          </div>
          <dl v-else class="hours">
            <div v-for="(h, idx) in localizedHours" :key="idx" class="hours__row">
              <dt>{{ h.day }}</dt>
              <dd :class="{ 'is-closed': h.closed }">{{ h.time }}</dd>
            </div>
          </dl>

          <a v-if="contactEmail" :href="`mailto:${contactEmail}`" class="mail">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 7L2 7" /></svg>
            {{ contactEmail }}
          </a>
        </div>
      </section>

      <!-- ===== 4. FAQ (Dynamic ពី Database) ===== -->
      <section aria-labelledby="faq-title" class="faq">
        <h2 id="faq-title" class="h3">{{ t('service.faqTitle') }}</h2>

        <div v-if="localizedFaqs.length === 0" class="empty">
          <span class="empty__icon" aria-hidden="true">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" /></svg>
          </span>
          <p class="empty__text">{{ t('service.noFaqs') }}</p>
        </div>

        <template v-else>
          <div v-for="(f, i) in localizedFaqs" :key="i" class="faq__item" :class="{ 'is-open': openFaq === i }">
            <h3 class="faq__head">
              <button
                type="button"
                class="faq__btn"
                :aria-expanded="openFaq === i"
                :aria-controls="`faq-${i}`"
                @click="toggleFaq(i)"
              >
                <span>{{ f.q }}</span>
                <svg class="faq__chev" :class="{ 'is-open': openFaq === i }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
              </button>
            </h3>
            <div v-show="openFaq === i" :id="`faq-${i}`" class="faq__body">{{ f.a }}</div>
          </div>
        </template>
      </section>

      <!-- ===== 5. Help banner ===== -->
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