<script setup>
import { reactive, ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import AuthLayout from '../components/AuthLayout.vue'
import AuthField from '../components/AuthField.vue'
import { useAuth } from '../stores/auth'

const router = useRouter()
const route = useRoute()
const { login } = useAuth()

const form = reactive({ email: '', password: '', remember: false })
const submitted = ref(false)
const state = ref('idle') // idle | loading | success | error
const credError = ref(false) // wrong email / password from the server

const busy = computed(() => state.value === 'loading' || state.value === 'success')

const errors = computed(() => {
  if (!submitted.value) return {}
  const e = {}
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) e.email = 'Enter a valid email address.'
  if (form.password.length < 8) e.password = 'Password must be at least 8 characters'
  return e
})

// Typing again clears the red state
watch(() => [form.email, form.password], () => {
  credError.value = false
  if (state.value === 'error') state.value = 'idle'
})

async function submit() {
  submitted.value = true
  if (Object.keys(errors.value).length) {
    state.value = 'error'
    return
  }
  state.value = 'loading'
  try {
    await login(form.email.trim(), form.password, form.remember)
    state.value = 'success'
    setTimeout(() => router.push(route.query.redirect || '/'), 1200)
  } catch {
    credError.value = true
    state.value = 'error'
  }
}
</script>

<template>
  <AuthLayout>
    <span class="auth-accent"></span>
    <h1 class="auth-title">Sign in</h1>
    <p class="auth-subtitle">Use your member email and password.</p>

    <div v-if="state === 'success'" class="auth-banner auth-banner--ok" role="status">
      <span class="auth-banner__icon">✓</span>Successfully logged in. Redirecting to Home…
    </div>
    <div v-else-if="state === 'error'" class="auth-banner auth-banner--err" role="alert">
      <span class="auth-banner__icon">!</span>Please Check Again
    </div>

    <form novalidate @submit.prevent="submit">
      <AuthField
        id="email"
        v-model="form.email"
        label="Email"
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
        label="Password"
        type="password"
        placeholder="At least 8 characters"
        autocomplete="current-password"
        :error="errors.password"
        :invalid="credError"
        :valid="state === 'success'"
        :disabled="busy"
      />

      <div class="auth-row">
        <label class="auth-check"><input v-model="form.remember" type="checkbox" :disabled="busy" />Remember me</label>
        <button type="button" class="auth-link">Forgot password?</button>
      </div>

      <button type="submit" class="auth-btn" :disabled="busy">{{ state === 'loading' ? 'Signing in…' : 'Sign in' }}</button>
    </form>

    <p class="auth-foot">New student? <router-link to="/register" class="auth-link">Create an account</router-link></p>
  </AuthLayout>
</template>
