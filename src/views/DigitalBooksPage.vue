<script setup>
/**
 * DigitalBooksPage.vue  (route: /digital-books)
 * ---------------------------------------------------------------------------
 * ទំព័រសៀវភៅឌីជីថល — Config តែប៉ុណ្ណោះ; Layout ទាំងអស់នៅក្នុង BooksCatalog
 * Digital books page: only config lives here, the layout is in BooksCatalog.
 *
 * ស្ថានភាព: Backend កំពុង Update → បង្ហាញសារ "library system is currently updating"។
 * ជំហានបន្ទាប់ (Book Card, Pagination, API) មើល docs/books/BOOKS_DEV_GUIDE.md
 */
import BooksCatalog from '../components/books/BooksCatalog.vue'

/** Tabs ប្រភេទឯកសារ (ត្រូវនឹង Figma) — `key` ផ្ញើទៅ API ជា `tab` */
const tabs = [
  { key: 'all', labelKey: 'digital.tabAll' },
  { key: 'ebook', labelKey: 'digital.tabEbooks' },
  { key: 'journal', labelKey: 'digital.tabJournals' },
  { key: 'thesis', labelKey: 'digital.tabTheses' },
  { key: 'course', labelKey: 'digital.tabCourse' },
]

/** Select "All Formats" ក្នុង Search bar */
const formatOptions = [
  { value: '', labelKey: 'digital.allFormats' },
  { value: 'pdf', label: 'PDF' },
  { value: 'epub', label: 'EPUB' },
]

/** Checkbox ក្នុង Sidebar — `tone` = ចំណុចពណ៌មុខអក្សរ (ខៀវ/បៃតង/ទឹកក្រូច) */
const filterGroups = [
  {
    key: 'format',
    titleKey: 'digital.formatTitle',
    options: [
      { value: 'pdf', label: 'PDF' },
      { value: 'epub', label: 'EPUB' },
    ],
  },
  {
    key: 'access',
    titleKey: 'digital.accessTitle',
    options: [
      { value: 'open', labelKey: 'digital.accessOpen', tone: 'green' },
      { value: 'campus', labelKey: 'digital.accessCampus', tone: 'blue' },
      { value: 'limited', labelKey: 'digital.accessLimited', tone: 'orange' },
    ],
  },
]
</script>

<template>
  <BooksCatalog
    type="digital"
    :tabs="tabs"
    :filter-groups="filterGroups"
    :format-options="formatOptions"
  >
    <!--
      TODO(books-next): Book Card នៅទីនេះ នៅពេល API រួចរាល់
      <template #results="{ items, view }"> … </template>
    -->
  </BooksCatalog>
</template>