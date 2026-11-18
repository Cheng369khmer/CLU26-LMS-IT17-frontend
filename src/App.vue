<script setup>
import { useRoute } from 'vue-router'
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'

const route = useRoute()
</script>

<template>
  <div class="layout">
    <!-- Login / Register pages hide the Navbar and Footer (route meta: hideChrome) -->
    <Navbar v-if="!route.meta.hideChrome" />
    <main class="layout__main">
      <router-view />
    </main>
    <Footer v-if="!route.meta.hideChrome" />
  </div>
</template>

<style>
.layout { min-height: 100vh; display: flex; flex-direction: column; }
.layout__main { flex: 1; }
</style>
