/**
 * API layer for authentication.
 *
 * Two modes (set in the frontend .env file):
 *   VITE_USE_MOCK=true   -> login/register run inside the browser (no backend needed, for demo/testing)
 *   VITE_USE_MOCK=false  -> calls the Laravel API at VITE_API_URL (DEFAULT when the variable is missing)
 *
 * If your Laravel routes are named differently, change ONLY the paths below.
 */
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')
// Mock is OFF unless .env says VITE_USE_MOCK=true, so a missing/misspelled variable can never hide the real API.
export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK).trim().toLowerCase() === 'true'

export class ApiError extends Error {
  constructor(message, status = 0, errors = {}) {
    super(message)
    this.status = status
    this.errors = errors // Laravel style: { field: ['message'] }
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json', 'Content-Type': 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`

  let res
  try {
    res = await fetch(`${API_URL}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0)
  }

  let data = null
  try { data = await res.json() } catch { /* empty body */ }

  if (!res.ok) throw new ApiError(data?.message || 'Request failed', res.status, data?.errors || {})
  return data
}

function normalizeUser(u = {}) {
  return {
    id: u.id ?? null,
    name: u.name ?? '',
    email: u.email ?? '',
    role: u.role ?? 'student', // student | library | admin
    avatar: u.avatar ?? u.profile_photo_url ?? null,
  }
}

/* ------------------------------------------------------------------ */
/* Mock mode (demo only: NEVER use for real accounts)                  */
/* ------------------------------------------------------------------ */
const MOCK_USERS_KEY = 'clu_mock_users'
const DEMO_USERS = [
  { id: 1, name: 'Demo Student', email: 'student@gmail.com', password: '12345678', role: 'student' },
  { id: 2, name: 'Admin CLU-LMS', email: 'admin@clu.edu.kh', password: 'admin12345', role: 'admin' },
]
const wait = (ms = 600) => new Promise((r) => setTimeout(r, ms))

function savedMockUsers() {
  try { return JSON.parse(localStorage.getItem(MOCK_USERS_KEY) || '[]') } catch { return [] }
}
const allMockUsers = () => [...DEMO_USERS, ...savedMockUsers()]

/* ------------------------------------------------------------------ */
/* Public functions                                                    */
/* ------------------------------------------------------------------ */

/** Expected Laravel response: { token: '...', user: { name, email, role, avatar } } */
export async function login({ email, password }) {
  if (!USE_MOCK) {
    const data = await request('/login', { method: 'POST', body: { email, password } })
    return { token: data.token, user: normalizeUser(data.user) }
  }
  await wait()
  const found = allMockUsers().find((u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password)
  if (!found) throw new ApiError('Invalid credentials', 422)
  const { password: _pw, ...user } = found
  return { token: `mock-${Date.now()}`, user: normalizeUser(user) }
}

/** Body: { name, email, student_id, phone, password, password_confirmation } */
export async function register(payload) {
  if (!USE_MOCK) return request('/register', { method: 'POST', body: payload })

  await wait()
  const users = allMockUsers()
  const errors = {}
  if (users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) errors.email = ['This email is already registered.']
  if (users.some((u) => u.student_id && u.student_id.toLowerCase() === payload.student_id.toLowerCase())) errors.student_id = ['This student ID is already registered.']
  if (Object.keys(errors).length) throw new ApiError('Validation failed', 422, errors)

  const saved = savedMockUsers()
  saved.push({ id: Date.now(), name: payload.name, email: payload.email, student_id: payload.student_id, phone: payload.phone, password: payload.password, role: 'student' })
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(saved))
  return { message: 'Account created' }
}

export async function logout(token) {
  if (USE_MOCK) return
  try { await request('/logout', { method: 'POST', token }) } catch { /* ignore: we clear local state anyway */ }
}