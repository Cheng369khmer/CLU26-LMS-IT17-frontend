<script setup>
import cluLogo from '../assets/clu-logo.png'
</script>

<template>
  <div class="auth">
    <div class="auth__card">
      <!-- Left brand banner -->
      <aside class="brand">
        <div class="brand__top">
          <span class="brand__seal"><img :src="cluLogo" alt="Chenla University" /></span>
          <h2 class="brand__title">Library Management System</h2>
          <p class="brand__kh">ប្រព័ន្ធគ្រប់គ្រងបណ្ណាល័យ សាកលវិទ្យាល័យចេនឡា</p>
        </div>

        <ul class="brand__list">
          <li><span>✓</span>Search and borrow books online</li>
          <li><span>✓</span>Read digital books anywhere</li>
          <li><span>✓</span>Track due dates and reservations</li>
        </ul>

        <div class="brand__foot">
          <strong>CHENLA UNIVERSITY</strong>
          <span>សាកលវិទ្យាល័យចេនឡា</span>
          <span>Created with ❤️ by Chenla University</span>
        </div>
      </aside>

      <!-- Right panel: page content goes here -->
      <section class="panel">
        <slot />
      </section>
    </div>
  </div>
</template>

<style scoped>
.auth {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px 24px;
  background: #f1ece6;
  font-family: 'Plus Jakarta Sans', 'Kantumruy Pro', system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: #1f1a17;
}
.auth__card {
  display: grid;
  grid-template-columns: 42% 1fr;
  width: 100%;
  max-width: 1040px;
  min-height: 520px; /* បន្ថយពី 640px មក 520px ដើម្បីកុំឱ្យដាច់ជើងខាងក្រោម */
  overflow: hidden;
  background: #faf8f5;
  border-radius: 20px;
  box-shadow: 0 24px 60px rgba(60, 20, 20, 0.18);
}

/* ---------- Brand banner ---------- */
.brand {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 32px 40px 24px; /* បន្ថយ padding លើ-ក្រោម */
  color: #fff;
  background: linear-gradient(160deg, #8c1a27 0%, #6b1019 55%, #4a0b12 100%);
  overflow: hidden;
}
.brand::before,
.brand::after { content: ''; position: absolute; border-radius: 50%; pointer-events: none; }
.brand::before { top: -95px; right: -105px; width: 250px; height: 250px; background: rgba(255, 255, 255, 0.08); }
.brand::after { bottom: -75px; left: -80px; width: 210px; height: 210px; background: rgba(0, 0, 0, 0.18); }
.brand > * { position: relative; z-index: 1; }

.brand__top { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
.brand__seal {
  display: grid;
  place-items: center;
  width: 92px;
  height: 92px;
  margin-bottom: 16px;
  border: 2px solid #f3ba47;
  border-radius: 50%;
  box-shadow: 0 0 0 6px rgba(243, 186, 71, 0.25);
}
.brand__seal img { width: 78px; height: 78px; object-fit: cover; border-radius: 50%; }
.brand__title { margin: 0; font-size: 21px; font-weight: 700; line-height: 1.3; }
.brand__kh { margin: 4px 0 0; font-size: 14px; font-weight: 500; color: #f3ba47; }

.brand__list { margin: 0 0 18px; padding: 0; list-style: none; display: grid; gap: 10px; font-size: 13.5px; font-weight: 500; color: #ffe9ea; }
.brand__list span { margin-right: 10px; font-size: 14px; font-weight: 700; color: #f3ba47; }

.brand__foot { display: flex; flex-direction: column; align-items: center; gap: 2px; padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, 0.18); text-align: center; }
.brand__foot strong { font-size: 11.5px; letter-spacing: 0.8px; color: #f3ba47; }
.brand__foot span { font-size: 11.5px; color: #f3ba47; }

/* ---------- Right panel ---------- */
.panel { display: flex; flex-direction: column; justify-content: center; padding: 26px 48px; min-width: 0; }

@media (max-width: 900px) {
  .auth { padding: 0; align-items: stretch; }
  .auth__card { grid-template-columns: 1fr; border-radius: 0; min-height: 100vh; }
  .brand { padding: 28px 24px; }
  .brand__top { flex: none; }
  .brand__seal { width: 84px; height: 84px; margin-bottom: 14px; }
  .brand__seal img { width: 72px; height: 72px; }
  .brand__title { font-size: 20px; }
  .brand__list, .brand__foot { display: none; }
  .panel { padding: 32px 24px 40px; }
}
@media (max-width: 480px) {
  .panel { padding: 28px 20px 36px; }
}
</style>

<!-- Shared classes used by the Login / Register pages (slot content) -->
<style>
.auth-accent { display: block; width: 36px; height: 3px; margin-bottom: 12px; background: #7a1520; border-radius: 2px; }
.auth-title { margin: 0; font-size: 26px; font-weight: 700; line-height: 1.2; color: #1f1a17; }
.auth-subtitle { margin: 4px 0 16px; font-size: 13.5px; color: #7a716a; }

.auth-banner { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; padding: 0 14px; height: 42px; border-radius: 10px; font-size: 13px; font-weight: 600; }
.auth-banner__icon { display: grid; place-items: center; flex: none; width: 18px; height: 18px; border-radius: 50%; color: #fff; font-size: 11px; font-weight: 700; }
.auth-banner--err { background: #fdecec; border: 1px solid #c62828; color: #c62828; }
.auth-banner--err .auth-banner__icon { background: #c62828; }
.auth-banner--ok { background: #e6f6ef; border: 1px solid #0f9d6b; color: #0f9d6b; }
.auth-banner--ok .auth-banner__icon { background: #0f9d6b; }

.auth-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 4px 0 18px; font-size: 13px; }
.auth-check { display: inline-flex; align-items: center; gap: 10px; font-weight: 500; color: #7a716a; cursor: pointer; }
.auth-check input { width: 18px; height: 18px; margin: 0; accent-color: #7a1520; }
.auth-link { font-weight: 600; color: #7a1520; text-decoration: none; background: none; border: 0; padding: 0; font: inherit; font-weight: 600; cursor: pointer; }
.auth-link:hover { text-decoration: underline; }

.auth-btn {
  display: flex; align-items: center; justify-content: center;
  width: 100%; height: 46px;
  background: #7a1520; color: #fff;
  border: 0; border-radius: 10px;
  font: inherit; font-size: 14px; font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase; text-decoration: none;
  cursor: pointer; transition: background-color 0.15s;
}
.auth-btn:hover { background: #650f1a; }
.auth-btn:disabled { opacity: 0.7; cursor: not-allowed; }
.auth-foot { margin: 14px 0 0; text-align: center; font-size: 13px; color: #7a716a; }

.auth-done { text-align: center; }
.auth-done__icon { display: grid; place-items: center; width: 44px; height: 44px; margin: 0 auto 18px; border-radius: 50%; background: #e6f6ef; color: #0f9d6b; }
.auth-done h1 { margin: 0 0 6px; font-size: 24px; font-weight: 700; }
.auth-done p { margin: 0 0 28px; font-size: 13px; color: #7a716a; }
</style>