<script setup lang="ts">
import { ref, watch } from 'vue'

const props = defineProps<{ src: string | null; alt: string; shelf?: string; small?: boolean }>()
const failed = ref(false)
watch(() => props.src, () => (failed.value = false))
</script>

<template>
  <img v-if="src && !failed" :src="src" :alt="alt" loading="lazy" class="block h-full w-full object-cover" @error="failed = true" />
  <div v-else class="flex h-full w-full flex-col items-center justify-center gap-1 bg-gradient-to-br from-[#8B1E24]/10 to-[#D4AF37]/25 text-[#8B1E24]" role="img" :aria-label="alt">
    <svg :width="small ? 20 : 40" :height="small ? 20 : 40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15A2.5 2.5 0 0 0 6.5 22H20v-5" />
    </svg>
    <span :class="small ? 'text-[9px]' : 'text-xs font-semibold tracking-widest'">NO COVER</span>
    <span v-if="shelf && !small" class="text-xs tabular-nums opacity-70">{{ shelf }}</span>
  </div>
</template>
