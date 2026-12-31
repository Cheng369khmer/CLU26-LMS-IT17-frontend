<script setup>
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import * as pdfjs from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')
const route = useRoute()
const box = ref(null)
const message = ref('កំពុងផ្ទុក…')
const mark = ref('CLU Library')
let task = null

// រារាំង Ctrl/Cmd + S, P, C
function block(e) {
  if ((e.ctrlKey || e.metaKey) && ['s', 'p', 'c'].includes(e.key.toLowerCase())) e.preventDefault()
}

onMounted(async () => {
  window.addEventListener('keydown', block)
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token') || ''
  const headers = { Accept: 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }
  try {
    if (token) {
      const me = await fetch(`${API_URL}/me`, { headers }).then((r) => r.json()).catch(() => ({}))
      const user = me.user || me.data || me
      mark.value = user.email || user.full_name || mark.value
    }
    const res = await fetch(`${API_URL}/digital-books/${route.params.id}/view`, { headers })
    if (!res.ok) throw new Error(res.status === 401 ? 'សូម Login ដើម្បីអាន' : 'បើកសៀវភៅមិនបាន')
    task = pdfjs.getDocument({ data: await res.arrayBuffer() })
    const pdf = await task.promise
    message.value = ''
    await nextTick()
    for (let n = 1; n <= pdf.numPages && box.value; n++) {
      const page = await pdf.getPage(n)
      const viewport = page.getViewport({ scale: 1.4 })
      const canvas = document.createElement('canvas')
      canvas.width = viewport.width
      canvas.height = viewport.height
      box.value?.appendChild(canvas)
      await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise
    }
  } catch (e) {
    message.value = e.message
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', block)
  task?.destroy()
})
</script>

<template>
  <main class="reader" @contextmenu.prevent @dragstart.prevent>
    <router-link to="/digital-books">← ត្រឡប់ក្រោយ</router-link>
    <p v-if="message">{{ message }}</p>
    <div ref="box" class="pages"></div>
    <div class="mark" aria-hidden="true"><span v-for="i in 12" :key="i">{{ mark }}</span></div>
  </main>
</template>

<style scoped>
.reader { padding: 16px; user-select: none; }
.pages :deep(canvas) { display: block; max-width: 100%; height: auto; margin: 0 auto 16px; box-shadow: 0 2px 10px #0003; }
.mark { position: fixed; inset: 0; z-index: 50; display: grid; grid-template-columns: repeat(3, 1fr); place-items: center; pointer-events: none; opacity: 0.12; }
.mark span { transform: rotate(-30deg); font-size: 18px; }
@media print { .reader { display: none; } }
</style>
