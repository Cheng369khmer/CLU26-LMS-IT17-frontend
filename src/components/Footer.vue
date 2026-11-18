<script setup>
// Placeholder values copied from the design — replace with real details.
const hours = '8:00 AM - 5:00 PM, ច័ន្ទ - សុក្រ'
const holidayHours = '8:00 AM - 12:00 PM, សៅរ៍ - អាទិត្យ'
const address = 'អាគារ#១០ ផ្លូវ ១៤៦ សង្កាត់វាលវង់ ខណ្ឌ៧មករា រាជធានីភ្នំពេញ'
const phone = '012 535 080'
const email = 'Librarymanagementsystem@clu.edu.kh'

const quickLinks = [
  { label: 'កាតាឡុកសៀវភៅ', to: '/books' },
  { label: 'អំពីយើង', to: '/about' },
  { label: 'ច្បាប់ និងសេវាកម្ម', to: '/contact' },
]
</script>

<template>
  <footer id="contact" class="footer">
    <div class="footer__inner">
      <!-- About -->
      <div class="footer__col">
        <p class="footer__brand">បណ្ណាល័យ ចេនឡា</p>
        <p class="footer__text">ស្វែងរក ខ្ចី និងអានសៀវភៅបានគ្រប់ពេល។</p>
      </div>

      <!-- Quick links -->
      <div class="footer__col">
        <h3 class="footer__heading">តំណរហ័ស</h3>
        <router-link v-for="l in quickLinks" :key="l.label" :to="l.to" class="footer__text footer__link">{{ l.label }}</router-link>
      </div>

      <!-- Opening hours -->
      <div class="footer__col">
        <h3 class="footer__heading">ម៉ោងបើក</h3>
        <p class="footer__text">{{ hours }}</p>
        <p class="footer__text footer__gap">{{ holidayHours }}</p>
        <p class="footer__text footer__gap">{{ address }}</p>
      </div>

      <!-- Contact -->
      <div class="footer__col">
        <h3 class="footer__heading">ទំនាក់ទំនង</h3>
        <p class="footer__text">{{ phone }}</p>
        <p class="footer__text">{{ email }}</p>
      </div>
    </div>

    <div class="footer__bar">
      Copyright © 2026 | រក្សាសិទ្ធិគ្រប់បែបយ៉ាង | សាកលវិទ្យាល័យ ចេនឡា | CLU.EDU.KH | Library Management System
    </div>
  </footer>
</template>

<style scoped>
/* Tokens live on the root element, so this file works on its own. */
.footer {
  --accent: #8a1538;
  --white: #ffffff;
  --footer-line: #2b3e5c;
  --footer-text: #c8d0dc;

  background: var(--accent);
  font-family: 'Kantumruy Pro', system-ui, -apple-system, 'Segoe UI', sans-serif;
  line-height: 1.7;
}
.footer *,
.footer *::before,
.footer *::after { box-sizing: border-box; }
.footer p, .footer h3 { margin: 0; }
.footer a { color: inherit; text-decoration: none; }

.footer__inner {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 32px;
  width: 100%;
  max-width: 1440px;
  margin: 0 auto;
  padding: 56px 144px 32px;
}
.footer__col { display: flex; flex-direction: column; min-width: 0; }

.footer__brand { margin-bottom: 8px; font-size: 22px; font-weight: 700; color: var(--white); }
.footer__heading { padding-bottom: 8px; font-size: 16px; font-weight: 700; color: var(--white); }
.footer__text { color: var(--footer-text); }
.footer__gap { padding-top: 8px; }
.footer__link:hover { color: var(--white); text-decoration: underline; }

.footer__bar {
  padding: 20px 24px;
  border-top: 1px solid var(--footer-line);
  text-align: center;
  font-size: 14px;
  color: var(--footer-text);
}

@media (max-width: 1280px) { .footer__inner { padding-inline: 48px; } }
@media (max-width: 900px)  { .footer__inner { grid-template-columns: repeat(2, 1fr); } }
@media (max-width: 640px)  { .footer__inner { padding-inline: 20px; } }
@media (max-width: 560px)  { .footer__inner { grid-template-columns: 1fr; } }
</style>