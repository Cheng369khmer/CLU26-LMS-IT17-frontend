<script setup>
import Navbar from './components/Navbar.vue'
import Footer from './components/Footer.vue'
</script>

<template>
  <div class="layout">
    <Navbar />
    <main class="layout__main">
      <router-view />
    </main>
    <Footer />
  </div>
</template>

<style>
.layout { min-height: 100vh; display: flex; flex-direction: column; }
.layout__main { flex: 1; }
</style>
