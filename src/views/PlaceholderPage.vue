<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <section class="page">
    <h1>{{ route.meta.title }}</h1>
    <p>ទំព័រនេះកំពុងអភិវឌ្ឍ។</p>
  </section>
</template>
