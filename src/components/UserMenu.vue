<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../stores/auth'

defineProps({
  language: { type: String, default: 'km' },
  unread: { type: Number, default: 0 },
})
defineEmits(['toggle-language'])

const router = useRouter()
const { user, initials, logout } = useAuth()

const open = ref(false)
const moreOpen = ref(true)
const root = ref(null)

// Edit this list to change the menu items (label shown in Khmer)
const items = [
  { key: 'dashboard', label: 'ផ្ទាំងគ្រប់គ្រង', to: '/dashboard', icon: 'grid' },
  { key: 'reservations', label: 'ការកក់', to: '/reservations', icon: 'bookmark' },
  { key: 'reports', label: 'របាយការណ៍ខ្ញុំ', to: '/my-reports', icon: 'report' },
  { key: 'borrowed', label: 'សៀវភៅដែលបានខ្ចី', to: '/my-books', icon: 'book' },
]

function go(to) {
  open.value = false
  router.push(to)
}
async function onLogout() {
  open.value = false
  await logout()
  router.push('/')
}

function onDocClick(e) {
  if (root.value && !root.value.contains(e.target)) open.value = false
}
function onKey(e) {
  if (e.key === 'Escape') open.value = false
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div ref="root" class="um">
    <!-- Language (flag) -->
    <button type="button" class="um__icon" :aria-label="language === 'km' ? 'Switch to English' : 'ប្តូរទៅភាសាខ្មែរ'" @click="$emit('toggle-language')">
      <svg v-if="language === 'km'" class="um__flag" viewBox="0 0 36 24" aria-hidden="true">
        <rect width="36" height="24" fill="#032ea1" />
        <rect y="6" width="36" height="12" fill="#e00025" />
        <path d="M10 15.5h16v-1.4h-1.6V12h-1.4v-1.6h-1.5V8.6h-1.4V7h-1.2V5.6h-1.8V7h-1.2v1.6h-1.4v1.8h-1.5V12H11.6v2.1H10z" fill="#fff" />
      </svg>
      <span v-else class="um__lang">EN</span>
    </button>

    <!-- Notifications -->
    <button type="button" class="um__icon um__bell" aria-label="Notifications">
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M6 9a6 6 0 1 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9z" />
        <path d="M10 20a2 2 0 0 0 4 0" />
      </svg>
      <span v-if="unread > 0" class="um__dot"></span>
    </button>

    <!-- Avatar -->
    <button type="button" class="um__avatar" :aria-expanded="open" aria-haspopup="true" aria-label="Account menu" @click="open = !open">
      <img v-if="user?.avatar" :src="user.avatar" alt="" />
      <span v-else>{{ initials }}</span>
    </button>

    <!-- Panel -->
    <div v-if="open" class="um__panel" role="menu">
      <div class="um__avatar um__avatar--lg">
        <img v-if="user?.avatar" :src="user.avatar" alt="" />
        <span v-else>{{ initials }}</span>
      </div>
      <p class="um__name">{{ user?.name }}</p>
      <p class="um__email">{{ user?.email }}</p>
      <button type="button" class="um__manage" @click="go('/account')">ផ្ទាំងគ្រប់គ្រងគណនីរបស់អ្នក</button>

      <div class="um__card">
        <button type="button" class="um__more" :aria-expanded="moreOpen" :class="{ 'is-open': moreOpen }" @click="moreOpen = !moreOpen">
          <span>បង្ហាញមុខងារបន្ថែម</span>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" :style="{ transform: moreOpen ? 'rotate(180deg)' : 'none' }"><path d="m6 9 6 6 6-6" /></svg>
        </button>

        <template v-if="moreOpen">
          <button v-for="it in items" :key="it.key" type="button" class="um__item" role="menuitem" @click="go(it.to)">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <template v-if="it.icon === 'grid'"><rect x="3" y="3" width="8" height="10" rx="1.5" /><rect x="13" y="3" width="8" height="6" rx="1.5" /><rect x="3" y="15" width="8" height="6" rx="1.5" /><rect x="13" y="11" width="8" height="10" rx="1.5" /></template>
              <template v-else-if="it.icon === 'bookmark'"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1z" /></template>
              <template v-else-if="it.icon === 'report'"><path d="M5 3h9l5 5v6.5l-4.5 4.5H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zm8 1.5V9h4.5L13 4.5zM7 12v1.5h8V12H7zm0 3.5V17h5v-1.5H7z" /></template>
              <template v-else><path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4zm3 12a1 1 0 0 0 0 2h8v-2H8z" /></template>
            </svg>
            <span>{{ it.label }}</span>
          </button>
        </template>

        <button type="button" class="um__item um__item--logout" role="menuitem" @click="onLogout">
          <span class="um__power">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 3v8" /><path d="M7 6.5a8 8 0 1 0 10 0" /></svg>
          </span>
          <span>ចាកចេញពីប្រព័ន្ធ</span>
        </button>
      </div>

      <p class="um__legal">គោលការណ៍ឯកជនភាព <span>•</span> Terms of Service</p>
    </div>
  </div>
</template>

<style scoped>
.um { position: relative; display: flex; align-items: center; gap: 14px; }

.um__icon {
  position: relative;
  display: inline-grid;
  place-items: center;
  min-width: 36px;
  height: 36px;
  padding: 0 4px;
  background: none;
  border: 0;
  border-radius: 8px;
  color: var(--ink);
}
.um__icon:hover { background: var(--surface); }
.um__flag { width: 32px; height: 22px; border-radius: 4px; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.12); }
.um__lang { font-size: 13px; font-weight: 700; color: var(--accent); }
.um__dot { position: absolute; top: 5px; right: 7px; width: 9px; height: 9px; background: #e53935; border: 2px solid #fff; border-radius: 50%; }

.um__avatar {
  display: inline-grid;
  place-items: center;
  width: 44px;
  height: 44px;
  padding: 0;
  overflow: hidden;
  background: var(--accent);
  border: 2px solid var(--white);
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--border-strong);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
}
.um__avatar img { width: 100%; height: 100%; object-fit: cover; }
.um__avatar--lg { width: 76px; height: 76px; margin: 0 auto 12px; font-size: 26px; border-width: 3px; box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.06); cursor: default; }

/* ---------- Dropdown panel ---------- */
.um__panel {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 60;
  width: 360px;
  max-width: calc(100vw - 24px);
  padding: 22px 16px 14px;
  background: #e8ecf5;
  border-radius: 28px;
  box-shadow: 0 16px 40px rgba(21, 38, 63, 0.22);
  text-align: center;
}
.um__name { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.3; text-transform: uppercase; color: #111827; }
.um__email { margin: 2px 0 14px; font-size: 14px; color: #4b5563; word-break: break-all; }
.um__manage {
  padding: 8px 22px;
  background: transparent;
  border: 1px solid #6b7280;
  border-radius: 999px;
  font-size: 14px;
  color: #1f2937;
}
.um__manage:hover { background: rgba(255, 255, 255, 0.6); }

.um__card { margin-top: 18px; overflow: hidden; background: #f6f8fb; border-radius: 24px; text-align: left; }
.um__more {
  display: flex; align-items: center; justify-content: space-between;
  width: 100%; padding: 16px 20px;
  background: none; border: 0;
  font-size: 15px; font-weight: 700; color: #111827;
}
.um__more.is-open { border-bottom: 2px solid #111827; }
.um__item {
  display: flex; align-items: center; gap: 14px;
  width: 100%; padding: 14px 20px;
  background: none; border: 0; border-bottom: 1px solid #e5e7eb;
  font-size: 15px; text-align: left; color: #1f2937;
}
.um__item svg { flex: none; color: #4b5563; }
.um__item:hover { background: #eef1f7; }
.um__item--logout { border-bottom: 0; color: #d92d20; }
.um__power { display: inline-grid; place-items: center; flex: none; width: 24px; height: 24px; background: #d92d20; border-radius: 50%; }

.um__legal { margin: 14px 0 0; font-size: 12px; color: #6b7280; }
.um__legal span { margin: 0 6px; }

@media (max-width: 640px) {
  .um { gap: 6px; }
}
</style>
