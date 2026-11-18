<script setup>
import { ref } from 'vue'

/* ================= SERVICE PAGE (Figma: Service Page – Desktop 1440) =================
   Everything you may want to edit (text, hours, links) is in the data below. */

// 6 service cards. `to` is where "Learn more" goes; change it when a detail page exists.
const services = [
  {
    key: 'borrowing',
    icon: 'book',
    color: '#8a1538',
    title: 'Book Borrowing & Returns',
    km: 'ការខ្ចី និងសងសៀវភៅ',
    text: 'Borrow printed books with your library card and return them at the desk or the book drop.',
    to: '/physical-books',
  },
  {
    key: 'digital',
    icon: 'monitor',
    color: '#2563eb',
    title: 'Digital Library',
    km: 'បណ្ណាល័យឌីជីថល',
    text: 'Read e-books and PDFs on campus or from home. Open-access titles are free for everyone.',
    to: '/digital-books',
  },
  {
    key: 'rooms',
    icon: 'users',
    color: '#0f8a6b',
    title: 'Study Rooms',
    km: 'បន្ទប់សិក្សា',
    text: 'Reserve quiet rooms for group work or exam preparation. Book up to 2 hours at a time.',
    to: '/reservations',
  },
  {
    key: 'research',
    icon: 'search',
    color: '#7c5cc4',
    title: 'Research Assistance',
    km: 'ជំនួយការស្រាវជ្រាវ',
    text: 'Ask a librarian for help with finding sources, citations, and thesis research.',
    to: '/contact',
  },
  {
    key: 'printing',
    icon: 'printer',
    color: '#e0561b',
    title: 'Printing & Scanning',
    km: 'ការបោះពុម្ព និងស្កេន',
    text: 'Print, copy and scan documents at the self-service station on the ground floor.',
    to: '/contact',
  },
  {
    key: 'loan',
    icon: 'swap',
    color: '#0e8aa0',
    title: 'Inter-Library Loan',
    km: 'ការខ្ចីរវាងបណ្ណាល័យ',
    text: 'Request books we do not hold from partner university libraries.',
    to: '/contact',
  },
]

const steps = [
  { title: 'Get a library card', text: 'Register online or at the front desk with your student or staff ID.' },
  { title: 'Find your book', text: 'Search the catalogue by title, author, or ISBN and check availability.' },
  { title: 'Borrow it', text: 'Press Borrow Book online, or bring the book to the desk to check it out.' },
  { title: 'Return on time', text: 'Return by the due date to avoid fines. You can renew online.' },
]

// Opening hours — check against the real timetable before launch.
const hours = [
  { day: 'Monday – Friday', time: '7:30 AM – 5:00 PM', closed: false },
  { day: 'Saturday', time: '8:00 AM – 5:30 PM', closed: false },
  { day: 'Sunday', time: 'Closed', closed: true },
  { day: 'Public holidays', time: 'Closed', closed: true },
]
const email = 'library@clu.edu.kh'

// Answers follow the default rules in the `settings` table (loan_days 14, renew_max 2, renew_days 7, fine_per_day 2000, max_unpaid_fine 200000).
const faqs = [
  {
    q: 'How long can I keep a borrowed book?',
    a: 'Printed books can be kept for 14 days. You can renew a loan up to 2 times, 7 days each, unless another reader has reserved the book.',
  },
  {
    q: 'Do I need to log in to read digital books?',
    a: 'You can browse the digital library without an account. Sign in with your student account to open the full text.',
  },
  {
    q: 'How do I reserve a study room?',
    a: 'Sign in, open Reservations, and pick a free time slot. Each booking lasts up to 2 hours.',
  },
  {
    q: 'What happens if I return a book late?',
    a: 'A fine of 2,000 KHR per day applies. Borrowing is paused while your unpaid fines are above 200,000 KHR.',
  },
]

const openFaq = ref(0) // first question is open, like the design
function toggleFaq(i) {
  openFaq.value = openFaq.value === i ? null : i
}
</script>

<template>
  <div class="service">
    <!-- ===== Hero ===== -->
    <section class="hero">
      <div class="wrap">
        <h1 class="hero__title">Library Services</h1>
        <p class="hero__km">សេវាកម្មបណ្ណាល័យ</p>
        <p class="hero__text">Everything you need to study, research, and borrow at Chenla University Library, all in one place.</p>
        <nav class="crumbs" aria-label="Breadcrumb">
          <router-link to="/">Home</router-link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">Service</span>
        </nav>
      </div>
    </section>

    <div class="wrap body">
      <!-- ===== What we offer ===== -->
      <section aria-labelledby="offer-title">
        <h2 id="offer-title" class="h2">What we offer</h2>
        <p class="sub">Choose a service to learn more</p>

        <div class="cards">
          <article v-for="s in services" :key="s.key" class="card">
            <span class="card__icon" :style="{ background: s.color }" aria-hidden="true">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <template v-if="s.icon === 'book'"><path d="M2 4h6a4 4 0 0 1 4 4v12a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v12a3 3 0 0 1 3-3h7z" /></template>
                <template v-else-if="s.icon === 'monitor'"><rect x="2" y="3" width="20" height="14" rx="2" /><path d="M8 21h8M12 17v4" /></template>
                <template v-else-if="s.icon === 'users'"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></template>
                <template v-else-if="s.icon === 'search'"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></template>
                <template v-else-if="s.icon === 'printer'"><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></template>
                <template v-else><path d="m17 1 4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="m7 23-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></template>
              </svg>
            </span>
            <h3 class="card__title">{{ s.title }}</h3>
            <p class="card__km">{{ s.km }}</p>
            <p class="card__text">{{ s.text }}</p>
            <router-link :to="s.to" class="card__more" :aria-label="`Learn more about ${s.title}`">Learn more →</router-link>
          </article>
        </div>
      </section>

      <!-- ===== How to borrow + Opening hours ===== -->
      <section class="pair">
        <div class="panel">
          <h2 class="h3">How to borrow a book</h2>
          <ol class="steps">
            <li v-for="(st, i) in steps" :key="st.title" class="step">
              <span class="step__no">{{ i + 1 }}</span>
              <div>
                <p class="step__title">{{ st.title }}</p>
                <p class="step__text">{{ st.text }}</p>
              </div>
            </li>
          </ol>
        </div>

        <div class="panel">
          <h2 class="h3">Opening hours</h2>
          <dl class="hours">
            <div v-for="h in hours" :key="h.day" class="hours__row">
              <dt>{{ h.day }}</dt>
              <dd :class="{ 'is-closed': h.closed }">{{ h.time }}</dd>
            </div>
          </dl>
          <a :href="`mailto:${email}`" class="mail">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 7L2 7" /></svg>
            {{ email }}
          </a>
        </div>
      </section>

      <!-- ===== FAQ ===== -->
      <section aria-labelledby="faq-title" class="faq">
        <h2 id="faq-title" class="h3">Frequently asked questions</h2>
        <div v-for="(f, i) in faqs" :key="f.q" class="faq__item">
          <h3 class="faq__head">
            <button
              type="button"
              class="faq__btn"
              :aria-expanded="openFaq === i"
              :aria-controls="`faq-${i}`"
              @click="toggleFaq(i)"
            >
              <span>{{ f.q }}</span>
              <svg class="faq__chev" :class="{ 'is-open': openFaq === i }" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
            </button>
          </h3>
          <div v-show="openFaq === i" :id="`faq-${i}`" class="faq__body">{{ f.a }}</div>
        </div>
      </section>

      <!-- ===== Help banner ===== -->
      <section class="help">
        <div>
          <h2 class="help__title">Need help? Ask a librarian</h2>
          <p class="help__text">We reply to every message within one working day.</p>
        </div>
        <router-link to="/contact" class="help__btn">Contact Us</router-link>
      </section>
    </div>
  </div>
</template>

<style scoped>
.service {
  --accent: #8a1538;
  --accent-dark: #730f2e;
  --gold: #fbbf24;
  --white: #ffffff;
  --border: #e4e8ee;
  --surface: #f5f7fa;
  --ink: #15263f;
  --muted: #5b6b82;

  background: var(--surface);
  color: var(--ink);
  font-family: 'Kantumruy Pro', system-ui, -apple-system, 'Segoe UI', sans-serif;
  line-height: 1.6;
}
.service *,
.service *::before,
.service *::after { box-sizing: border-box; }
.service h1, .service h2, .service h3, .service p, .service dl, .service dd, .service ol { margin: 0; padding: 0; }
.service a { color: inherit; text-decoration: none; }
.service :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }

.wrap { max-width: 1152px; margin: 0 auto; padding: 0 24px; }

/* ---------- Hero ---------- */
.hero { background: var(--ink); color: var(--white); padding: 32px 0 28px; }
.hero__title { font-size: 32px; font-weight: 700; line-height: 1.2; }
.hero__km { margin-top: 4px; font-size: 16px; font-weight: 600; color: var(--gold); }
.hero__text { margin-top: 8px; max-width: 60ch; font-size: 14px; color: #c8d0dc; }
.crumbs { display: flex; gap: 8px; margin-top: 14px; font-size: 12px; color: #c8d0dc; }
.crumbs a:hover { color: var(--white); text-decoration: underline; }
.crumbs [aria-current] { color: var(--white); font-weight: 600; }

/* ---------- Body ---------- */
.body { padding-top: 28px; padding-bottom: 48px; display: flex; flex-direction: column; gap: 28px; }
.h2 { font-size: 20px; font-weight: 700; }
.h3 { font-size: 16px; font-weight: 700; }
.sub { margin-top: 2px; font-size: 13px; color: var(--muted); }

/* ---------- Cards ---------- */
.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 16px; }
.card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 18px;
  background: var(--white);
  border: 1px solid var(--border);
  border-radius: 12px;
}
.card__icon { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin-bottom: 12px; border-radius: 8px; color: var(--white); }
.card__title { font-size: 15px; font-weight: 700; }
.card__km { margin-top: 2px; font-size: 13px; font-weight: 600; color: var(--accent); }
.card__text { margin-top: 8px; font-size: 13px; color: var(--muted); }
.card__more { margin-top: auto; padding-top: 12px; font-size: 13px; font-weight: 700; color: var(--accent); }
.card__more:hover { color: var(--accent-dark); text-decoration: underline; }

/* ---------- How to borrow + hours ---------- */
.pair { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; }
.panel { padding: 20px; background: var(--white); border: 1px solid var(--border); border-radius: 12px; }

.steps { list-style: none; display: flex; flex-direction: column; gap: 14px; margin-top: 14px; }
.step { display: flex; gap: 12px; align-items: flex-start; }
.step__no {
  flex: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--white);
  font-size: 12px;
  font-weight: 700;
}
.step__title { font-size: 14px; font-weight: 700; }
.step__text { font-size: 13px; color: var(--muted); }

.hours { margin-top: 14px; }
.hours__row { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--border); font-size: 13px; }
.hours__row:last-child { border-bottom: 0; }
.hours dd { font-weight: 700; }
.hours dd.is-closed { color: #c0262d; }
.mail { display: inline-flex; align-items: center; gap: 6px; margin-top: 10px; font-size: 13px; font-weight: 600; color: var(--accent); }
.mail:hover { text-decoration: underline; }

/* ---------- FAQ ---------- */
.faq { display: flex; flex-direction: column; gap: 10px; }
.faq .h3 { margin-bottom: 4px; }
.faq__item { background: var(--white); border: 1px solid var(--border); border-radius: 10px; }
.faq__head { font-size: inherit; }
.faq__btn {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 14px 16px;
  background: none;
  border: 0;
  border-radius: 10px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  text-align: left;
  color: inherit;
  cursor: pointer;
}
.faq__btn:hover { color: var(--accent); }
.faq__chev { flex: none; transition: transform 0.15s; }
.faq__chev.is-open { transform: rotate(180deg); }
.faq__body { padding: 0 16px 14px; font-size: 13px; color: var(--muted); }

/* ---------- Help banner ---------- */
.help {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 24px;
  background: var(--accent);
  border-radius: 12px;
  color: var(--white);
}
.help__title { font-size: 16px; font-weight: 700; }
.help__text { font-size: 13px; color: #f3d5de; }
.help__btn {
  flex: none;
  padding: 10px 22px;
  background: var(--white);
  border-radius: 8px;
  font-size: 14px;
  font-weight: 700;
  color: var(--accent);
  transition: background-color 0.15s;
}
.help__btn:hover { background: #f3e3e8; }

/* ---------- Responsive ---------- */
@media (max-width: 960px) {
  .cards { grid-template-columns: repeat(2, 1fr); }
  .pair { grid-template-columns: 1fr; }
}
@media (max-width: 600px) {
  .wrap { padding: 0 16px; }
  .hero__title { font-size: 26px; }
  .cards { grid-template-columns: 1fr; }
  .help { flex-direction: column; align-items: flex-start; }
}
@media (prefers-reduced-motion: reduce) {
  .faq__chev { transition: none; }
}
</style>