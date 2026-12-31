<script setup lang="ts">
defineProps<{ categories: { id: number; name: string }[] }>()
const search = defineModel<string>('search', { required: true })
const category = defineModel<string | number>('category', { required: true })
const view = defineModel<'grid' | 'list'>('view', { required: true })
defineEmits<{ search: [] }>()
const field = 'rounded-lg border border-solid border-gray-200 bg-white px-3 py-2.5 text-sm'
</script>

<template>
  <div class="mb-5 flex flex-wrap gap-3 rounded-xl border border-solid border-gray-200 bg-white p-4">
    <input v-model="search" type="search" :class="[field, 'min-w-48 flex-1']" :placeholder="$t('booksMgmt.searchPlaceholder')" @keyup.enter="$emit('search')" />
    <select v-model="category" :class="field" @change="$emit('search')">
      <option value="">{{ $t('booksMgmt.allCategories') }}</option>
      <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
    </select>
    <button type="button" :class="[field, 'cursor-pointer font-semibold']" @click="$emit('search')">{{ $t('booksMgmt.searchBtn') }}</button>
    <div class="flex gap-1 rounded-lg bg-gray-100 p-1" role="group" aria-label="View">
      <button v-for="m in (['grid', 'list'] as const)" :key="m" type="button" :aria-pressed="view === m" :aria-label="m + ' view'"
        class="cursor-pointer rounded-md border border-solid px-3 text-lg"
        :class="view === m ? 'border-[#8B1E24] bg-white text-[#8B1E24]' : 'border-transparent bg-transparent text-gray-500'"
        @click="view = m">{{ m === 'grid' ? '▦' : '☰' }}</button>
    </div>
  </div>
</template>
