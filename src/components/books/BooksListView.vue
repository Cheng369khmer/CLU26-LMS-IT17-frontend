<script setup lang="ts">
import BookCoverImage from './BookCoverImage.vue'
import { stockClass, stockText, type BookItem } from './types'

defineProps<{ books: BookItem[]; loading: boolean }>()
defineEmits<{ edit: [id: number]; remove: [id: number] }>()
const row = 'flex flex-col gap-2 p-3 lg:grid lg:grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.2fr)_9.5rem_11rem] lg:items-center lg:gap-3'
const action = 'cursor-pointer whitespace-nowrap rounded-lg border-0 px-3 py-1.5 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#D4AF37]'
</script>

<template>
  <div class="divide-y divide-solid divide-gray-200 overflow-hidden rounded-xl border border-solid border-gray-200 bg-white [&>*]:border-x-0 [&>*]:border-t-0" :aria-busy="loading">
    <template v-if="loading">
      <div v-for="n in 6" :key="n" :class="[row, 'animate-pulse']">
        <div class="flex items-center gap-3"><div class="h-20 w-14 rounded-md bg-gray-200"></div><div class="h-4 flex-1 rounded bg-gray-200"></div></div>
        <div v-for="c in 5" :key="c" class="h-4 rounded bg-gray-100"></div>
      </div>
    </template>
    <div v-for="b in loading ? [] : books" :key="b.id" :class="[row, 'hover:bg-[#F8F9FA]']">
      <div class="flex min-w-0 items-center gap-3">
        <div class="h-20 w-14 shrink-0 overflow-hidden rounded-md"><BookCoverImage :src="b.coverUrl" :alt="b.title" small /></div>
        <div class="min-w-0"><p class="truncate font-semibold text-slate-900">{{ b.title }}</p><p class="text-xs tabular-nums text-slate-500">#{{ b.id }}</p></div>
      </div>
      <div class="min-w-0"><span class="inline-block max-w-full truncate rounded bg-[#8B1E24]/10 px-2 text-xs font-semibold text-[#8B1E24]">{{ b.category }}</span></div>
      <p class="truncate text-sm text-slate-600">{{ b.author }}</p>
      <div class="min-w-0 whitespace-nowrap text-xs text-slate-500">
        <p class="truncate font-mono tabular-nums">{{ b.isbn || '—' }}</p><p>{{ b.shelfLocation || '—' }}</p>
      </div>
      <div><span class="whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold tabular-nums" :class="stockClass[b.status]">{{ stockText(b) }}</span></div>
      <div class="flex justify-end gap-1.5">
        <RouterLink :to="`/home/books/${b.id}`" :class="[action, 'bg-gray-100 text-slate-700 no-underline']" aria-label="View details" @click.stop>👁</RouterLink>
        <button type="button" :class="[action, 'bg-indigo-50 text-indigo-700']" @click.stop="$emit('edit', b.id)">{{ $t('booksMgmt.editBtn') }}</button>
        <button type="button" :class="[action, 'bg-rose-50 text-rose-700']" @click.stop="$emit('remove', b.id)">{{ $t('booksMgmt.deleteBtn') }}</button>
      </div>
    </div>
  </div>
</template>
