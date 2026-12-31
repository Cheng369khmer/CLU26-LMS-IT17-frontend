<script setup lang="ts">
import BookCoverImage from './BookCoverImage.vue'
import { stockClass, stockText, type BookItem } from './types'

defineProps<{ books: BookItem[]; loading: boolean }>()
defineEmits<{ edit: [id: number]; remove: [id: number] }>()
const action = 'flex-1 cursor-pointer rounded-lg border-0 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-[#D4AF37]'
</script>

<template>
  <div class="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5" :aria-busy="loading">
    <template v-if="loading">
      <div v-for="n in 8" :key="n" class="animate-pulse overflow-hidden rounded-xl border border-solid border-gray-200 bg-white">
        <div class="h-60 bg-gray-200"></div>
        <div class="space-y-3 p-4"><div class="h-4 w-20 rounded bg-gray-200"></div><div class="h-5 rounded bg-gray-200"></div><div class="h-9 rounded bg-gray-100"></div></div>
      </div>
    </template>
    <article v-for="b in loading ? [] : books" :key="b.id" class="flex h-full flex-col overflow-hidden rounded-xl border border-solid border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      <div class="relative h-60 bg-gradient-to-b from-slate-100 to-slate-200 p-4">
        <div class="mx-auto h-full w-36 overflow-hidden rounded-md shadow-lg">
          <BookCoverImage :src="b.coverUrl" :alt="b.title" :shelf="b.shelfLocation" />
        </div>
        <div class="absolute right-2 top-2">
          <span class="rounded-full px-2.5 py-0.5 text-[11px] shadow font-bold tabular-nums" :class="stockClass[b.status]">{{ stockText(b) }}</span>
        </div>
      </div>
      <div class="flex flex-1 flex-col justify-between p-4">
        <div>
          <span class="inline-block max-w-full truncate rounded bg-[#8B1E24]/10 px-2 text-xs font-semibold text-[#8B1E24]">{{ b.category }}</span>
          <h3 class="mt-2 line-clamp-2 min-h-[3rem] text-[15px] leading-6 font-semibold text-slate-900">
            <RouterLink :to="`/home/books/${b.id}`" class="text-inherit">{{ b.title }}</RouterLink>
          </h3>
          <p class="truncate text-sm text-slate-600">{{ b.author }}</p>
        </div>
        <div class="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
          <span class="truncate font-mono tabular-nums">ISBN {{ b.isbn || '—' }}</span>
          <span v-if="b.shelfLocation" class="shrink-0 rounded bg-[#D4AF37]/20 px-2">{{ b.shelfLocation }}</span>
        </div>
        <div class="mt-3 flex gap-2 border-0 border-t border-solid border-gray-200 pt-3">
          <button type="button" :class="[action, 'bg-indigo-50 text-indigo-700']" @click.stop="$emit('edit', b.id)">{{ $t('booksMgmt.editBtn') }}</button>
          <button type="button" :class="[action, 'bg-rose-50 text-rose-700']" @click.stop="$emit('remove', b.id)">{{ $t('booksMgmt.deleteBtn') }}</button>
        </div>
      </div>
    </article>
  </div>
</template>
