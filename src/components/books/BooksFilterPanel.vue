<script setup>
/**
 * BooksFilterPanel.vue
 * ---------------------------------------------------------------------------
 * Sidebar "Filter" Form សម្រាប់ទំព័រ Digital / Physical Books
 * Presentational only: មិនរក្សា State ខ្លួនឯងទេ — Parent (BooksCatalog) ជាអ្នកកាន់ State
 *
 * Props
 *   title       ចំណងជើង Panel (ឧ. "Filter Digital Books")
 *   groups      ក្រុម Checkbox ពិសេសតាមទំព័រ — [{ key, titleKey, options: [{ value, label | labelKey, tone? }] }]
 *   selected    តម្លៃដែលបានធីក — { [groupKey]: string[] }
 *   categories  ប្រភេទសៀវភៅពី API — [{ value, label }]  (ទទេ = រង់ចាំ API)
 *   year        ឆ្នាំដែលបានជ្រើស ('' = គ្រប់ឆ្នាំ)
 *
 * Emits
 *   toggle(key, value) · update:year(value) · apply · reset
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

defineProps({
  title: { type: String, required: true },
  groups: { type: Array, default: () => [] },
  selected: { type: Object, required: true },
  categories: { type: Array, default: () => [] },
  year: { type: String, default: '' },
})
const emit = defineEmits(['toggle', 'update:year', 'apply', 'reset'])

const { t } = useI18n()

/* ---------- Static options (ដូចគ្នាគ្រប់ទំព័រ) ---------- */
const LANGUAGES = [
  { value: 'km', labelKey: 'catalog.langKhmer' },
  { value: 'en', labelKey: 'catalog.langEnglish' },
  { value: 'fr', labelKey: 'catalog.langFrench' },
]

// ឆ្នាំបោះពុម្ព៖ ពីឆ្នាំបច្ចុប្បន្នថយក្រោយ ៣០ ឆ្នាំ
const thisYear = new Date().getFullYear()
const YEARS = Array.from({ length: 31 }, (_, i) => String(thisYear - i))

/* ---------- Mobile: បើក/បិទ Panel (Desktop បើកជានិច្ចតាម CSS) ---------- */
const open = ref(false)

const isChecked = (selected, key, value) => (selected[key] ?? []).includes(value)
</script>

<template>
  <aside class="books-filter" :aria-label="title">
    <!-- ក្បាល Panel (ពណ៌ក្រហមចាស់ ដូច Figma) -->
    <div class="books-filter__head">
      <svg class="books-filter__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M22 3H2l8 9.46V19l4 2v-8.54z" />
      </svg>
      <h2 class="books-filter__title">{{ title }}</h2>
      <!-- ប៊ូតុងនេះបង្ហាញតែលើ Mobile -->
      <button
        type="button"
        class="books-filter__toggle"
        :aria-expanded="open"
        aria-controls="books-filter-body"
        @click="open = !open"
      >
        <span class="sr-only">{{ t('catalog.toggleFilters') }}</span>
        <svg class="books-filter__chevron" :class="{ 'is-open': open }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>
    </div>

    <form
      id="books-filter-body"
      class="books-filter__body"
      :class="{ 'is-open': open }"
      @submit.prevent="emit('apply')"
      @reset.prevent="emit('reset')"
    >
      <!-- 1. ក្រុម Checkbox ពិសេសតាមទំព័រ (Format / Access / Availability) -->
      <fieldset v-for="group in groups" :key="group.key" class="books-filter__group">
        <legend class="books-filter__legend">{{ t(group.titleKey) }}</legend>
        <label v-for="opt in group.options" :key="opt.value" class="books-filter__option">
          <input
            type="checkbox"
            :value="opt.value"
            :checked="isChecked(selected, group.key, opt.value)"
            @change="emit('toggle', group.key, opt.value)"
          />
          <span v-if="opt.tone" class="books-dot" :class="`books-dot--${opt.tone}`" aria-hidden="true"></span>
          <span>{{ opt.label ?? t(opt.labelKey) }}</span>
        </label>
      </fieldset>

      <!-- 2. Categories — បត់បាន (Collapsible) ដូច Figma; ទិន្នន័យមកពី API -->
      <details class="books-filter__group" open>
        <summary class="books-filter__legend books-filter__summary">
          {{ t('catalog.categories') }}
          <svg class="books-filter__chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </summary>
        <!-- គ្មានទិន្នន័យ = រង់ចាំ API (មិនដាក់ទិន្នន័យគំរូ) -->
        <p v-if="!categories.length" class="books-filter__hint">{{ t('catalog.noCategoryOptions') }}</p>
        <template v-else>
          <label v-for="cat in categories" :key="cat.value" class="books-filter__option">
            <input
              type="checkbox"
              :value="cat.value"
              :checked="isChecked(selected, 'categories', cat.value)"
              @change="emit('toggle', 'categories', cat.value)"
            />
            <span>{{ cat.label }}</span>
          </label>
        </template>
      </details>

      <!-- 3. Language -->
      <fieldset class="books-filter__group">
        <legend class="books-filter__legend">{{ t('catalog.language') }}</legend>
        <label v-for="lang in LANGUAGES" :key="lang.value" class="books-filter__option">
          <input
            type="checkbox"
            :value="lang.value"
            :checked="isChecked(selected, 'language', lang.value)"
            @change="emit('toggle', 'language', lang.value)"
          />
          <span>{{ t(lang.labelKey) }}</span>
        </label>
      </fieldset>

      <!-- 4. Year -->
      <div class="books-filter__group">
        <label class="books-filter__legend" for="books-filter-year">{{ t('catalog.year') }}</label>
        <select
          id="books-filter-year"
          class="books-select"
          :value="year"
          @change="emit('update:year', $event.target.value)"
        >
          <option value="">{{ t('catalog.anyYear') }}</option>
          <option v-for="y in YEARS" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>

      <!-- សកម្មភាព -->
      <button type="submit" class="books-filter__apply">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M22 3H2l8 9.46V19l4 2v-8.54z" />
        </svg>
        {{ t('catalog.applyFilters') }}
      </button>
      <button type="reset" class="books-filter__reset">{{ t('catalog.resetFilters') }}</button>
    </form>
  </aside>
</template>