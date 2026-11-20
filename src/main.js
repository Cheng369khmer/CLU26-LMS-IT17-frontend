import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import router from './router'
import i18n from './i18n' // 1. នាំចូល i18n ពីថត src/i18n/index.ts

createApp(App)
  .use(router)
  .use(i18n) // 2. ភ្ជាប់ i18n ចូលទៅក្នុង Vue App
  .mount('#app')