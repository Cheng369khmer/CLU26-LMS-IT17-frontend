<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ROLES,
  STUDENT_ROLE_ID,
  createUser,
  listUsers,
  roleKey,
  updateUser,
} from '../../services/adminUsers'
import { useAuth } from '../../stores/auth'

const { t, te, locale } = useI18n()

const PER_PAGE = 15

/* ---------- list state ---------- */
const users = ref([])
const counts = ref({})
const meta = ref({ page: 1, per_page: PER_PAGE, total: 0, last_page: 1 })
const loading = ref(true)
const loadError = ref('')
const busy = ref({})

const filters = reactive({ search: '', role_id: '', status: '', page: 1 })

let requestSeq = 0
let searchTimer = null

function normalizeCountsMap(rawCounts, list = []) {
  const src = rawCounts && typeof rawCounts === 'object' ? rawCounts : {}
  const map = {
    1: Number(src[1] ?? src['1'] ?? 0),
    2: Number(src[2] ?? src['2'] ?? 0),
    3: Number(src[3] ?? src['3'] ?? 0),
  }

  const hasExplicitKeys =
    ['1', '2', '3'].some((k) => Object.prototype.hasOwnProperty.call(src, k)) ||
    [1, 2, 3].some((k) => Object.prototype.hasOwnProperty.call(src, k))

  if (hasExplicitKeys) return map

  return list.reduce(
    (acc, u) => {
      const id = Number(u.role_id)
      if (acc[id] !== undefined) acc[id] += 1
      return acc
    },
    { 1: 0, 2: 0, 3: 0 },
  )
}

function normalizeListResponse(res) {
  const root = res && typeof res === 'object' ? res : {}
  const payload =
    root.data && !Array.isArray(root.data) && root.data.users ? root.data.users : root.data ?? root
  const paginator = payload?.users ?? payload

  const list = Array.isArray(root.data)
    ? root.data
    : Array.isArray(paginator?.data)
      ? paginator.data
      : Array.isArray(paginator)
        ? paginator
        : []

  const rawMeta = root.meta ?? paginator?.meta ?? paginator ?? {}
  const rawCounts = root.counts ?? payload?.counts ?? paginator?.counts ?? {}

  return {
    data: list,
    meta: {
      page: Number(rawMeta.current_page ?? rawMeta.page ?? filters.page ?? 1),
      per_page: Number(rawMeta.per_page ?? PER_PAGE),
      total: Number(rawMeta.total ?? list.length),
      last_page: Number(rawMeta.last_page ?? 1),
    },
    counts: normalizeCountsMap(rawCounts, list),
  }
}

async function load({ silent = false } = {}) {
  const seq = ++requestSeq
  if (!silent) loading.value = true
  loadError.value = ''
  try {
    const query = {
      search: filters.search.trim(),
      role_id: filters.role_id === '' ? '' : Number(filters.role_id),
      status: filters.status,
      page: filters.page,
      per_page: PER_PAGE,
    }
    const res = await listUsers(query)
    if (seq !== requestSeq) return
    const normalized = normalizeListResponse(res)
    users.value = normalized.data
    meta.value = normalized.meta
    counts.value = normalized.counts
  } catch (err) {
    if (seq !== requestSeq) return
    loadError.value = err?.message || 'Failed to load users'
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

watch(
  () => [filters.role_id, filters.status],
  () => {
    filters.page = 1
    load()
  },
)

watch(
  () => filters.search,
  () => {
    clearTimeout(searchTimer)
    searchTimer = setTimeout(() => {
      filters.page = 1
      load()
    }, 300)
  },
)

function goTo(page) {
  if (page < 1 || page > meta.value.last_page) return
  filters.page = page
  load()
}

function clearFilters() {
  filters.search = ''
  filters.role_id = ''
  filters.status = ''
}

const hasFilters = computed(() => !!(filters.search || filters.role_id !== '' || filters.status))

function countForRole(roleId) {
  const c = counts.value || {}
  const val = c[roleId] ?? c[String(roleId)]
  if (val !== undefined && val !== null) return Number(val)
  return users.value.filter((u) => Number(u.role_id) === Number(roleId)).length
}

const totalUsers = computed(() => {
  const c = counts.value || {}
  const hasExplicit = ROLES.some(
    (r) => c[r.id] !== undefined || c[String(r.id)] !== undefined,
  )
  if (hasExplicit) {
    return ROLES.reduce((sum, r) => sum + countForRole(r.id), 0)
  }
  return Number(meta.value.total || users.value.length)
})

const tabs = computed(() => [
  { id: '', label: t('adminUsers.tabs.all'), count: totalUsers.value },
  ...ROLES.map((r) => ({
    id: r.id,
    label: t(`adminUsers.roles.${r.key}`),
    count: countForRole(r.id),
  })),
])

const rangeFrom = computed(() => (meta.value.total ? (meta.value.page - 1) * meta.value.per_page + 1 : 0))
const rangeTo = computed(() => Math.min(meta.value.page * meta.value.per_page, meta.value.total))

/* ---------- helpers ---------- */
const auth = useAuth()
const currentUserId = computed(() => {
  const rawUser = auth?.user && 'value' in auth.user ? auth.user.value : auth?.user
  return rawUser?.id ?? null
})

const isSelf = (user) => currentUserId.value !== null && user.id === currentUserId.value

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

function statusLabel(status) {
  const key = `adminUsers.status.${status}`
  return te(key) ? t(key) : status
}

function formatDate(value) {
  if (!value) return t('adminUsers.never')
  return new Date(value).toLocaleString(locale.value === 'km' ? 'km-KH' : 'en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

/* ---------- toast ---------- */
const toast = reactive({ text: '', kind: 'ok' })
let toastTimer = null

function notify(text, kind = 'ok') {
  toast.text = text
  toast.kind = kind
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (toast.text = ''), 4000)
}

const firstError = (err) => Object.values(err?.errors || {})[0]?.[0] || err?.message || 'Error'

/* ---------- inline actions ---------- */
async function patchUser(user, payload, successKey) {
  busy.value = { ...busy.value, [user.id]: true }
  try {
    // Backend (PUT) ត្រូវការ name/email/phone ជានិច្ច ដូច្នេះបញ្ជូនទិន្នន័យបច្ចុប្បន្នរបស់អ្នកប្រើជាមួយ
    // ហើយអនុញ្ញាតឱ្យ payload (ឧ. role_id ឬ status) ជាន់ពីលើ
    await updateUser(user.id, {
      name: user.name,
      email: user.email,
      phone: user.phone,
      role_id: user.role_id,
      status: user.status,
      ...payload,
    })
    notify(t(successKey))
    await load({ silent: true })
    return true
  } catch (err) {
    notify(firstError(err), 'error')
    return false
  } finally {
    const { [user.id]: _done, ...rest } = busy.value
    busy.value = rest
  }
}

async function changeRole(user, event) {
  const select = event.target
  const roleId = Number(select.value)
  if (roleId === Number(user.role_id)) return

  if (roleId === STUDENT_ROLE_ID && !user.student_id) {
    select.value = user.role_id
    notify(t('adminUsers.toast.needStudentId'), 'error')
    openEdit(user, { role_id: roleId })
    return
  }

  const role = t(`adminUsers.roles.${roleKey(roleId)}`)
  if (!window.confirm(t('adminUsers.confirm.role', { name: user.name, role }))) {
    select.value = user.role_id
    return
  }

  const ok = await patchUser(user, { role_id: roleId }, 'adminUsers.toast.roleChanged')
  if (!ok) select.value = user.role_id
}

async function toggleStatus(user) {
  const activate = user.status !== 'active'
  const message = activate ? 'adminUsers.confirm.activate' : 'adminUsers.confirm.deactivate'
  if (!window.confirm(t(message, { name: user.name }))) return
  await patchUser(
    user,
    { status: activate ? 'active' : 'inactive' },
    activate ? 'adminUsers.toast.activated' : 'adminUsers.toast.deactivated',
  )
}

/* ---------- create / edit form ---------- */
const emptyForm = () => ({
  name: '',
  email: '',
  phone: '',
  role_id: STUDENT_ROLE_ID,
  student_id: '',
  status: 'active',
  password: '',
})

const form = reactive(emptyForm())
const formOpen = ref(false)
const editing = ref(null)
const saving = ref(false)
const formErrors = ref({})
const showPassword = ref(false)
const nameInput = ref(null)

const editingSelf = computed(() => !!editing.value && isSelf(editing.value))

async function openForm() {
  formErrors.value = {}
  showPassword.value = false
  formOpen.value = true
  await nextTick()
  nameInput.value?.focus()
}

function openCreate() {
  editing.value = null
  Object.assign(form, emptyForm())
  openForm()
}

function openEdit(user, preset = {}) {
  editing.value = user
  Object.assign(form, emptyForm(), {
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role_id: user.role_id,
    student_id: user.student_id || '',
    status: user.status,
    ...preset,
  })
  openForm()
}

function closeForm() {
  if (saving.value) return
  formOpen.value = false
}

async function submit() {
  saving.value = true
  formErrors.value = {}

  const payload = {
    name: form.name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    role_id: Number(form.role_id),
    status: form.status,
  }
  if (payload.role_id === STUDENT_ROLE_ID) payload.student_id = form.student_id.trim()
  if (form.password) payload.password = form.password

  try {
    if (editing.value) {
      await updateUser(editing.value.id, payload)
      notify(t('adminUsers.toast.updated'))
    } else {
      await createUser(payload)
      notify(t('adminUsers.toast.created'))
    }
    formOpen.value = false
    await load({ silent: true })
  } catch (err) {
    if (err?.status === 422) {
      formErrors.value = Object.fromEntries(
        Object.entries(err.errors || {}).map(([field, msgs]) => [field, msgs[0]]),
      )
    } else {
      notify(err?.message || 'Save failed', 'error')
    }
  } finally {
    saving.value = false
  }
}

onMounted(() => load())
onBeforeUnmount(() => {
  clearTimeout(searchTimer)
  clearTimeout(toastTimer)
})
</script>

<template>
  <section class="au" :aria-label="t('adminUsers.sectionLabel')">
    <div class="au-toolbar">
      <div class="au-tabs" role="group" :aria-label="t('adminUsers.filterByRole')">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          class="au-tab"
          :class="{ 'is-active': filters.role_id === tab.id }"
          :aria-pressed="filters.role_id === tab.id"
          @click="filters.role_id = tab.id"
        >
          <span>{{ tab.label }}</span>
          <span class="au-tab__count">{{ tab.count }}</span>
        </button>
      </div>

      <div class="au-toolbar__right">
        <label class="au-sr" for="au-search">{{ t('adminUsers.searchLabel') }}</label>
        <input
          id="au-search"
          v-model="filters.search"
          type="search"
          class="au-input au-input--search"
          :placeholder="t('adminUsers.searchPlaceholder')"
          autocomplete="off"
        />

        <label class="au-sr" for="au-status">{{ t('adminUsers.statusFilter') }}</label>
        <select id="au-status" v-model="filters.status" class="au-input au-input--select">
          <option value="">{{ t('adminUsers.allStatuses') }}</option>
          <option value="active">{{ statusLabel('active') }}</option>
          <option value="inactive">{{ statusLabel('inactive') }}</option>
        </select>

        <button type="button" class="au-btn au-btn--primary" @click="openCreate">
          {{ t('adminUsers.add') }}
        </button>
      </div>
    </div>

    <div class="au-card">
      <!-- load error -->
      <div v-if="loadError" class="au-state" role="alert">
        <p class="au-state__title">{{ t('adminUsers.error.load') }}</p>
        <p class="au-state__hint">{{ loadError }}</p>
        <button type="button" class="au-btn" @click="load()">{{ t('adminUsers.error.retry') }}</button>
      </div>

      <template v-else>
        <div class="au-scroll">
          <table class="au-table">
            <thead>
              <tr>
                <th scope="col">{{ t('adminUsers.columns.user') }}</th>
                <th scope="col">{{ t('adminUsers.columns.role') }}</th>
                <th scope="col">{{ t('adminUsers.columns.contact') }}</th>
                <th scope="col">{{ t('adminUsers.columns.status') }}</th>
                <th scope="col">{{ t('adminUsers.columns.lastLogin') }}</th>
                <th scope="col"><span class="au-sr">{{ t('adminUsers.columns.actions') }}</span></th>
              </tr>
            </thead>
            <tbody>
              <template v-if="loading && !users.length">
                <tr v-for="n in 6" :key="`sk-${n}`" aria-hidden="true">
                  <td colspan="6"><div class="au-skel"></div></td>
                </tr>
              </template>

              <template v-else>
                <tr v-for="u in users" :key="u.id" :class="{ 'is-busy': busy[u.id] }">
                  <td>
                    <div class="au-person">
                      <span class="au-avatar" :class="`au-avatar--${u.role_id}`" aria-hidden="true">
                        {{ initials(u.name) }}
                      </span>
                      <div class="au-person__text">
                        <div class="au-person__name">
                          {{ u.name }}
                          <span v-if="isSelf(u)" class="au-you">{{ t('adminUsers.you') }}</span>
                        </div>
                        <div class="au-sub">{{ u.email }}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <select
                      class="au-role"
                      :class="`au-role--${u.role_id}`"
                      :value="u.role_id"
                      :disabled="busy[u.id] || isSelf(u)"
                      :aria-label="t('adminUsers.roleOf', { name: u.name })"
                      @change="changeRole(u, $event)"
                    >
                      <option v-for="r in ROLES" :key="r.id" :value="r.id">
                        {{ t(`adminUsers.roles.${r.key}`) }}
                      </option>
                    </select>
                  </td>
                  <td>
                    <div>{{ u.phone || '—' }}</div>
                    <div v-if="u.student_id" class="au-sub">
                      {{ t('adminUsers.studentId') }}: {{ u.student_id }}
                    </div>
                  </td>
                  <td>
                    <span class="au-status" :class="`au-status--${u.status}`">{{ statusLabel(u.status) }}</span>
                  </td>
                  <td class="au-sub">{{ formatDate(u.last_login_at) }}</td>
                  <td>
                    <div class="au-actions">
                      <button type="button" class="au-link" @click="openEdit(u)">
                        {{ t('adminUsers.actions.edit') }}
                      </button>
                      <button
                        v-if="!isSelf(u)"
                        type="button"
                        class="au-link"
                        :class="{ 'au-link--danger': u.status === 'active' }"
                        :disabled="busy[u.id]"
                        @click="toggleStatus(u)"
                      >
                        {{ u.status === 'active' ? t('adminUsers.actions.deactivate') : t('adminUsers.actions.activate') }}
                      </button>
                    </div>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>

        <!-- empty -->
        <div v-if="!loading && !users.length" class="au-state">
          <template v-if="hasFilters">
            <p class="au-state__title">{{ t('adminUsers.empty.title') }}</p>
            <p class="au-state__hint">{{ t('adminUsers.empty.hint') }}</p>
            <button type="button" class="au-btn" @click="clearFilters">{{ t('adminUsers.empty.clear') }}</button>
          </template>
          <template v-else>
            <p class="au-state__title">{{ t('adminUsers.empty.none') }}</p>
            <button type="button" class="au-btn au-btn--primary" @click="openCreate">{{ t('adminUsers.add') }}</button>
          </template>
        </div>

        <!-- pagination -->
        <div v-if="meta.total" class="au-pager">
          <span class="au-sub">
            {{ t('adminUsers.pagination.showing', { from: rangeFrom, to: rangeTo, total: meta.total }) }}
          </span>
          <div class="au-pager__buttons">
            <button type="button" class="au-btn" :disabled="meta.page <= 1" @click="goTo(meta.page - 1)">
              {{ t('adminUsers.pagination.prev') }}
            </button>
            <button type="button" class="au-btn" :disabled="meta.page >= meta.last_page" @click="goTo(meta.page + 1)">
              {{ t('adminUsers.pagination.next') }}
            </button>
          </div>
        </div>
      </template>
    </div>

    <!-- create / edit dialog -->
    <div v-if="formOpen" class="au-backdrop" @mousedown.self="closeForm">
      <div
        class="au-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="au-dialog-title"
        @keydown.esc="closeForm"
      >
        <h2 id="au-dialog-title" class="au-dialog__title">
          {{ editing ? t('adminUsers.form.editTitle') : t('adminUsers.form.createTitle') }}
        </h2>

        <form class="au-form" novalidate @submit.prevent="submit">
          <div class="au-field">
            <label for="au-name">{{ t('adminUsers.form.name') }}</label>
            <input id="au-name" ref="nameInput" v-model="form.name" class="au-input" autocomplete="off" />
            <p v-if="formErrors.name" class="au-error">{{ formErrors.name }}</p>
          </div>

          <div class="au-field">
            <label for="au-email">{{ t('adminUsers.form.email') }}</label>
            <input id="au-email" v-model="form.email" type="email" class="au-input" autocomplete="off" />
            <p v-if="formErrors.email" class="au-error">{{ formErrors.email }}</p>
          </div>

          <div class="au-field">
            <label for="au-phone">{{ t('adminUsers.form.phone') }}</label>
            <input id="au-phone" v-model="form.phone" inputmode="tel" class="au-input" autocomplete="off" />
            <p v-if="formErrors.phone" class="au-error">{{ formErrors.phone }}</p>
            <p v-else class="au-hint">{{ t('adminUsers.form.phoneHint') }}</p>
          </div>

          <div class="au-form__row">
            <div class="au-field">
              <label for="au-role">{{ t('adminUsers.form.role') }}</label>
              <select id="au-role" v-model="form.role_id" class="au-input" :disabled="editingSelf">
                <option v-for="r in ROLES" :key="r.id" :value="r.id">
                  {{ t(`adminUsers.roles.${r.key}`) }}
                </option>
              </select>
              <p v-if="formErrors.role_id" class="au-error">{{ formErrors.role_id }}</p>
            </div>

            <div class="au-field">
              <label for="au-form-status">{{ t('adminUsers.form.status') }}</label>
              <select id="au-form-status" v-model="form.status" class="au-input" :disabled="editingSelf">
                <option value="active">{{ statusLabel('active') }}</option>
                <option value="inactive">{{ statusLabel('inactive') }}</option>
              </select>
              <p v-if="formErrors.status" class="au-error">{{ formErrors.status }}</p>
            </div>
          </div>
          <p v-if="editingSelf" class="au-hint">{{ t('adminUsers.form.selfLocked') }}</p>

          <div v-if="Number(form.role_id) === STUDENT_ROLE_ID" class="au-field">
            <label for="au-student">{{ t('adminUsers.form.studentId') }}</label>
            <input id="au-student" v-model="form.student_id" class="au-input" autocomplete="off" />
            <p v-if="formErrors.student_id" class="au-error">{{ formErrors.student_id }}</p>
          </div>

          <div class="au-field">
            <label for="au-password">{{ t('adminUsers.form.password') }}</label>
            <div class="au-password">
              <input
                id="au-password"
                v-model="form.password"
                :type="showPassword ? 'text' : 'password'"
                class="au-input"
                autocomplete="new-password"
              />
              <button type="button" class="au-link" @click="showPassword = !showPassword">
                {{ showPassword ? t('adminUsers.form.hide') : t('adminUsers.form.show') }}
              </button>
            </div>
            <p v-if="formErrors.password" class="au-error">{{ formErrors.password }}</p>
            <p v-else class="au-hint">
              {{ editing ? t('adminUsers.form.passwordHintEdit') : t('adminUsers.form.passwordHintCreate') }}
            </p>
          </div>

          <div class="au-dialog__footer">
            <button type="button" class="au-btn" :disabled="saving" @click="closeForm">
              {{ t('adminUsers.form.cancel') }}
            </button>
            <button type="submit" class="au-btn au-btn--primary" :disabled="saving">
              {{ saving ? t('adminUsers.form.saving') : t('adminUsers.form.save') }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- toast -->
    <div class="au-toast-region" aria-live="polite">
      <div v-if="toast.text" class="au-toast" :class="`au-toast--${toast.kind}`">{{ toast.text }}</div>
    </div>
  </section>
</template>