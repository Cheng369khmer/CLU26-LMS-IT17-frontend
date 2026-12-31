import { ref, computed } from 'vue'
import { login as apiLogin, register as apiRegister, logout as apiLogout } from '../services/api'

const TOKEN_KEY = 'auth_token'
const USER_KEY = 'auth_user'

function loadStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

// Shared Reactive State ប្រើរួមគ្នាគ្រប់ទំព័រ និង router/index.js
const token = ref(localStorage.getItem(TOKEN_KEY) || '')
const user = ref(loadStoredUser())

export function useAuth() {
  const isLoggedIn = computed(() => Boolean(token.value && user.value))
  const isAdmin = computed(() => user.value?.role === 'admin')
  const isLibrarian = computed(() => ['librarian', 'library'].includes(user.value?.role))
  const isStudent = computed(() => user.value?.role === 'student')

  /**
   * ចូលប្រើប្រាស់ប្រព័ន្ធ (គាំទ្រទាំង login(email, password) និង login({ email, password }))
   */
  async function login(emailOrPayload, passwordArg) {
    const credentials =
      typeof emailOrPayload === 'object'
        ? emailOrPayload
        : { email: emailOrPayload, password: passwordArg }

    const res = await apiLogin(credentials)

    token.value = res.token
    user.value = res.user

    localStorage.setItem(TOKEN_KEY, res.token)
    localStorage.setItem(USER_KEY, JSON.stringify(res.user))

    return res.user
  }

  /**
   * ចុះឈ្មោះគណនីនិស្សិតថ្មី
   */
  async function register(payload) {
    return await apiRegister(payload)
  }

  /**
   * ចាកចេញពីប្រព័ន្ធ និងសម្អាត State ទាំងអស់
   */
  async function logout() {
    const currentToken = token.value
    token.value = ''
    user.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)

    if (currentToken) {
      await apiLogout(currentToken)
    }
  }

  return {
    token,
    user,
    isLoggedIn,
    isAdmin,
    isLibrarian,
    isStudent,
    login,
    register,
    logout,
  }
}