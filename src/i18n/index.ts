import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import km from './locales/km.json'

const i18n = createI18n({
  legacy: false,
  locale: localStorage.getItem('locale') || 'km', // កំណត់ភាសាខ្មែរជាលំនាំដើម (ឬ 'en')
  fallbackLocale: 'en',
  messages: {
    en: en as Record<string, any>,
    km: km as Record<string, any>
  }
})

export default i18n