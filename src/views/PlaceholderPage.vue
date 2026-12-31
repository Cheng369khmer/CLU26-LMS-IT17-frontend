<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <section class="page">
    <h1>{{ route.meta.title }}</h1>
    <p>{{ $t('placeholder.developing') }}</p>
  </section>
</template>