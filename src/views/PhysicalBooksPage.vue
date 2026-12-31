<script setup>
/**
 * PhysicalBooksPage.vue  (route: /physical-books)
 * ---------------------------------------------------------------------------
 * ទំព័រសៀវភៅក្រដាស — Config តែប៉ុណ្ណោះ; Layout ទាំងអស់នៅក្នុង BooksCatalog
 * Physical books page: only config lives here, the layout is in BooksCatalog.
 *
 * ខុសពី Digital: គ្មាន Format/Access (សៀវភៅក្រដាសមិនមាន File) → ប្រើ "Availability" ជំនួស។
 * ស្ថានភាព: Backend កំពុង Update → បង្ហាញសារ "library system is currently updating"។
 */
import BooksCatalog from '../components/books/BooksCatalog.vue'

/**
 * Tabs: Figma ប្រើ "ប្រភេទសៀវភៅ" ជា Tab (Computer Science, Law, …)
 * TODO(books-categories): ទាញពី API ពេលរួចរាល់ → [{ key: category.id, labelKey|label }]
 * ពេលនេះមានតែ "All" ព្រោះមិនទាន់មានទិន្នន័យ (មិនដាក់ទិន្នន័យគំរូ)។
 */
const tabs = [{ key: 'all', labelKey: 'physical.tabAll' }]

/** Checkbox ក្នុង Sidebar */
const filterGroups = [
  {
    key: 'availability',
    titleKey: 'physical.availabilityTitle',
    options: [
      { value: 'available', labelKey: 'physical.available', tone: 'green' },
      { value: 'borrowed', labelKey: 'physical.borrowed', tone: 'orange' },
    ],
  },
]
</script>

<template>
  <BooksCatalog type="physical" :tabs="tabs" :filter-groups="filterGroups">
    <!--
      TODO(books-next): Book Card នៅទីនេះ នៅពេល API រួចរាល់
      <template #results="{ items, view }"> … </template>
    -->
  </BooksCatalog>
</template>