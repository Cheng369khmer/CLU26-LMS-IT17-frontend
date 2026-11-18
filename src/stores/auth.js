import { reactive, computed } from 'vue'
import * as api from '../services/api'

const TOKEN_KEY = 'clu_token'
const USER_KEY = 'clu_user'

function readStored() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const user = store.getItem(USER_KEY)
      if (user) return { user: JSON.parse(user), token: store.getItem(TOKEN_KEY) }
    } catch { /* storage blocked or corrupt */ }
  }
  return { user: null, token: null }
}

function clearStored() {
  for (const store of [localStorage, sessionStorage]) {
    try { store.removeItem(USER_KEY); store.removeItem(TOKEN_KEY) } catch { /* ignore */ }
  }
}

// One shared state for the whole app
const state = reactive(readStored())

const user = computed(() => state.user)
const isLoggedIn = computed(() => !!state.user)
const isAdmin = computed(() => state.user?.role === 'admin')
const initials = computed(() => {
  const words = (state.user?.name || '').trim().split(/\s+/).filter(Boolean)
  return words.slice(0, 2).map((w) => Array.from(w)[0].toUpperCase()).join('') || '?'
})

async function login(email, password, remember = false) {
  const { token, user: u } = await api.login({ email, password })
  clearStored()
  const store = remember ? localStorage : sessionStorage
  try {
    store.setItem(USER_KEY, JSON.stringify(u))
    store.setItem(TOKEN_KEY, token)
  } catch { /* storage blocked: still logged in for this page view */ }
  state.user = u
  state.token = token
  return u
}

async function logout() {
  const token = state.token
  state.user = null
  state.token = null
  clearStored()
  await api.logout(token)
}

export function useAuth() {
  return { user, isLoggedIn, isAdmin, initials, login, logout, register: api.register }
}
