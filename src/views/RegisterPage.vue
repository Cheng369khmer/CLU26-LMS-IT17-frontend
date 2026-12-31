<script setup>
import { reactive, ref, computed, watch } from 'vue'
import AuthLayout from '../components/AuthLayout.vue'
import AuthField from '../components/AuthField.vue'
import { useAuth } from '../stores/auth'

const { register } = useAuth()

// 1. State Management: រចនាសម្ព័ន្ធទិន្នន័យ Form សម្រាប់ចុះឈ្មោះនិស្សិត
const form = reactive({
  name: '',
  email: '',
  student_id: '',
  phone: '',
  password: '',
  password_confirmation: ''
})

const submitted = ref(false) // Flag តាមដានថាតើ User បានចុច Submit ឬនៅ
const state = ref('idle') // UI State: 'idle' (ធម្មតា) | 'loading' (កំពុងបញ្ជូន API) | 'done' (ជោគជ័យ)
const serverErrors = reactive({}) // ផ្ទុក Validation Errors ដែលបញ្ជូនត្រឡប់ពី Laravel Backend
const formError = ref('') // ផ្ទុក General Error ដូចជាបញ្ហា Network ឬ Server Error

// 2. Real-time Input Sanitization សម្រាប់ Student ID (អក្សរធំទាំងអស់ + លេខ + សញ្ញា '-')
watch(() => form.student_id, (newVal) => {
  if (!newVal) return
  // បម្លែងជាអក្សរធំ (Uppercase) និងលុបតួអក្សរក្រៅពី A-Z, 0-9, '-'
  const sanitized = newVal.toUpperCase().replace(/[^A-Z0-9-]/g, '')
  if (sanitized !== newVal) {
    form.student_id = sanitized
  }
})

// 3. Real-time Input Sanitization សម្រាប់ Mobile Phone (អនុញ្ញាតឱ្យវាយបានតែលេខ 0-9 ប៉ុណ្ណោះ)
watch(() => form.phone, (newVal) => {
  if (!newVal) return
  // លុបអក្សរ ដកឃ្លា ឬសញ្ញាផ្សេងៗចោលទាំងអស់ និងកំណត់ត្រឹម 10 ខ្ទង់
  const digitsOnly = newVal.replace(/\D/g, '').slice(0, 10)
  if (digitsOnly !== newVal) {
    form.phone = digitsOnly
  }
})

// 4. Keydown Filter សម្រាប់ Mobile Phone (ទប់ស្កាត់មិនឱ្យចុចអក្សរ ឬសញ្ញាផ្សេងៗចូលតាំងពីលើ Keyboard)
function onlyNumbers(e) {
  const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter']
  if (allowedKeys.includes(e.key) || e.ctrlKey || e.metaKey) return
  if (!/^[0-9]$/.test(e.key)) {
    e.preventDefault()
  }
}

// 5. UX Enhancement: សម្អាត Server Error ភ្លាមៗនៅពេល User ចាប់ផ្តើមកែទិន្នន័យក្នុង Field នោះឡើងវិញ
for (const key of Object.keys(form)) {
  watch(() => form[key], () => {
    serverErrors[key] = ''
  })
}

// 6. Client-side Validation Rules (Computed Property)
const clientErrors = computed(() => {
  if (!submitted.value) return {}
  const e = {}

  if (Array.from(form.name.trim()).length < 2) {
    e.name = 'Enter your full name (at least 2 letters).'
  }
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
    e.email = 'Enter a valid email address.'
  }
  if (!/^[A-Z0-9-]{6,20}$/.test(form.student_id.trim())) {
    e.student_id = 'Enter a valid student ID (e.g., CLU-2024-0001).'
  }
  if (!/^0\d{8,9}$/.test(form.phone)) {
    e.phone = 'Use a valid number (9–10 digits starting with 0).'
  }
  if (form.password.length < 8) {
    e.password = 'Password must be at least 8 characters.'
  }
  if (form.password_confirmation.length < 8 || form.password_confirmation !== form.password) {
    e.password_confirmation = 'Passwords do not match (min. 8 characters).'
  }
  return e
})

const err = (key) => clientErrors.value[key] || serverErrors[key] || ''

// 7. Password Strength Meter: គណនាកម្រិតរឹងមាំនៃពាក្យសម្ងាត់ (ពិន្ទុពី 0 ដល់ 4)
const strength = computed(() => {
  const p = form.password
  if (!p) return 0
  let s = 0
  if (p.length >= 8) s++
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++
  if (/\d/.test(p)) s++
  if (/[^A-Za-z0-9]/.test(p)) s++
  return Math.max(s, 1)
})
const strengthColor = computed(() => (strength.value <= 1 ? '#c62828' : strength.value === 2 ? '#f3ba47' : '#0f9d6b'))

// 8. Form Submission Handler (Asynchronous API Call)
async function submit() {
  submitted.value = true
  formError.value = ''
  if (Object.keys(clientErrors.value).length) return

  state.value = 'loading'
  try {
    await register({
      name: form.name.trim(),
      email: form.email.trim(),
      student_id: form.student_id.trim(),
      phone: form.phone,
      password: form.password,
      password_confirmation: form.password_confirmation,
    })
    state.value = 'done'
  } catch (e) {
    state.value = 'idle'
    for (const [field, msgs] of Object.entries(e.errors || {})) {
      serverErrors[field] = Array.isArray(msgs) ? msgs[0] : String(msgs)
    }
    if (!Object.keys(e.errors || {}).length) {
      formError.value = e.message || 'Something went wrong. Please try again.'
    }
  }
}
</script>

<template>
  <AuthLayout>
    <!-- View 1: Success Screen -->
    <div v-if="state === 'done'" class="auth-done">
      <div class="auth-done__icon">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7" /></svg>
      </div>
      <h1>Account created</h1>
      <p>Welcome to the CLU Library. You can sign in now.</p>
      <router-link to="/login" class="auth-btn">Go to sign in</router-link>
    </div>

    <!-- View 2: Registration Form -->
    <template v-else>
      <span class="auth-accent"></span>
      <h1 class="auth-title">Create account</h1>
      <p class="auth-subtitle">Register with your student ID card.</p>

      <div v-if="formError" class="auth-banner auth-banner--err" role="alert">
        <span class="auth-banner__icon">!</span>{{ formError }}
      </div>

      <form novalidate @submit.prevent="submit">
        <AuthField
          id="name"
          v-model="form.name"
          label="Full name"
          placeholder="e.g. Sok Dara"
          autocomplete="name"
          :error="err('name')"
          :disabled="state === 'loading'"
        />
        <AuthField
          id="email"
          v-model="form.email"
          label="Email"
          type="email"
          placeholder="name@gmail.com"
          autocomplete="email"
          :error="err('email')"
          :disabled="state === 'loading'"
        />

        <div class="two-cols">
          <AuthField
            id="student_id"
            v-model="form.student_id"
            label="ID Card Student"
            placeholder="CLU-2024-0001"
            autocapitalize="characters"
            style="text-transform: uppercase;"
            :error="err('student_id')"
            :disabled="state === 'loading'"
          />
          <AuthField
            id="phone"
            v-model="form.phone"
            label="Mobile phone"
            placeholder="012345678"
            autocomplete="tel"
            inputmode="numeric"
            pattern="[0-9]*"
            @keydown="onlyNumbers"
            :error="err('phone')"
            :disabled="state === 'loading'"
          />
        </div>

        <AuthField
          id="password"
          v-model="form.password"
          label="Password"
          type="password"
          placeholder="At least 8 characters"
          autocomplete="new-password"
          :error="err('password')"
          :disabled="state === 'loading'"
        >
          <template #after>
            <div class="strength" aria-hidden="true">
              <span v-for="n in 4" :key="n" :style="{ background: n <= strength ? strengthColor : '#e4ddd4' }"></span>
            </div>
          </template>
        </AuthField>

        <AuthField
          id="password_confirmation"
          v-model="form.password_confirmation"
          label="Confirm password"
          type="password"
          placeholder="Re-enter password"
          autocomplete="new-password"
          :error="err('password_confirmation')"
          :disabled="state === 'loading'"
        />

        <button type="submit" class="auth-btn" :disabled="state === 'loading'">
          {{ state === 'loading' ? 'Creating…' : 'Register' }}
        </button>
      </form>

      <p class="auth-foot">Already have an account? <router-link to="/login" class="auth-link">Sign in</router-link></p>
    </template>
  </AuthLayout>
</template>

<style scoped>
.two-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.strength { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 8px; }
.strength span { height: 4px; border-radius: 2px; transition: background-color 0.2s; }
@media (max-width: 480px) { .two-cols { grid-template-columns: 1fr; gap: 0; } }
</style>