<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import AuthLayout from '../components/AuthLayout.vue'
import AuthField from '../components/AuthField.vue'
import { useAuth } from '../stores/auth'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const { login, user } = useAuth()

const form = reactive({ email: '', password: '', remember: false })
const submitted = ref(false)
const state = ref('idle') // idle | loading | success | error
const credError = ref(false) // true ពេល Server បដិសេធ Email / Password
const serverError = ref('') // ផ្ទុកសារ Error ពិតប្រាកដពី Laravel API

const busy = computed(() => state.value === 'loading' || state.value === 'success')

const errors = computed(() => {
  if (!submitted.value) return {}
  const e = {}
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address.'
  if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
  return e
})

// សម្អាតសារ Error ភ្លាមៗពេល User ចាប់ផ្តើមវាយកែទិន្នន័យឡើងវិញ
watch(() => [form.email, form.password], () => {
  credError.value = false
  serverError.value = ''
  if (state.value === 'error') state.value = 'idle'
})

async function submit() {
  submitted.value = true
  serverError.value = ''

  if (Object.keys(errors.value).length) {
    state.value = 'error'
    return
  }

  state.value = 'loading'
  try {
    const res = await login(form.email.trim(), form.password, form.remember)
    state.value = 'success'

    // ពិនិត្យ Role របស់ User ដើម្បីបញ្ជូនទៅ Dashboard ឱ្យចំគោលដៅ 100%
    const role = String(
      user.value?.role || res?.user?.role || res?.data?.user?.role || ''
    ).toLowerCase()

    let roleDashboard = '/student/dashboard'
    if (role === 'admin') {
      roleDashboard = '/admin/dashboard'
    } else if (role === 'librarian' || role === 'library') {
      roleDashboard = '/librarian/dashboard'
    }

    const target = route.query.redirect || roleDashboard
    setTimeout(() => router.push(target), 800)
  } catch (err) {
    credError.value = true
    serverError.value = err?.message || t('auth.loginError')
    state.value = 'error'
  }
}
</script>

<template>
  <AuthLayout>
    <span class="auth-accent"></span>
    <h1 class="auth-title">{{ t('auth.loginTitle') }}</h1>
    <p class="auth-subtitle">{{ t('auth.loginSubtitle') }}</p>

    <div v-if="state === 'success'" class="auth-banner auth-banner--ok" role="status">
      <span class="auth-banner__icon">✓</span>{{ t('auth.loginSuccess') }}
    </div>
    <div v-else-if="state === 'error'" class="auth-banner auth-banner--err" role="alert">
      <span class="auth-banner__icon">!</span>{{ serverError || t('auth.loginError') }}
    </div>

    <form novalidate @submit.prevent="submit">
      <AuthField
        id="email"
        v-model="form.email"
        :label="t('auth.email')"
        type="email"
        placeholder="name@gmail.com"
        autocomplete="username"
        :error="errors.email"
        :invalid="credError"
        :valid="state === 'success'"
        :disabled="busy"
      />
      <AuthField
        id="password"
        v-model="form.password"
        :label="t('auth.password')"
        type="password"
        :placeholder="t('auth.passwordPlaceholder')"
        autocomplete="current-password"
        :error="errors.password"
        :invalid="credError"
        :valid="state === 'success'"
        :disabled="busy"
      />

      <div class="auth-row">
        <label class="auth-check">
          <input v-model="form.remember" type="checkbox" :disabled="busy" />
          {{ t('auth.rememberMe') }}
        </label>
        <button type="button" class="auth-link">{{ t('auth.forgotPassword') }}</button>
      </div>

      <button type="submit" class="auth-btn" :disabled="busy">
        {{ state === 'loading' ? t('auth.signingInBtn') : t('auth.signInBtn') }}
      </button>
    </form>

    <p class="auth-foot">
      {{ t('auth.newStudent') }}
      <router-link to="/register" class="auth-link">{{ t('auth.createAccountLink') }}</router-link>
    </p>
  </AuthLayout>
</template>