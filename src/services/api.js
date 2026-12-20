import router from '../router'

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status = 0, errors = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

function buildUrl(path, params) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  const base = `${API_URL}${cleanPath}`
  if (!params || typeof params !== 'object') return base

  const searchParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value))
    }
  })

  const query = searchParams.toString()
  return query ? `${base}?${query}` : base
}

function getStoredToken() {
  return (
    localStorage.getItem('auth_token') ||
    sessionStorage.getItem('auth_token') ||
    ''
  )
}

function clearStoredAuth() {
  localStorage.removeItem('auth_token')
  localStorage.removeItem('auth_user')
  sessionStorage.removeItem('auth_token')
  sessionStorage.removeItem('auth_user')
}

// មុខងារកណ្តាលសម្រាប់ហៅ API ទាំងអស់ (ភ្ជាប់ Token ស្វ័យប្រវត្តិ + ចាប់ 401/403)
async function request(path, { method = 'GET', body, token, params } = {}) {
  const savedToken = token || getStoredToken()
  const headers = { Accept: 'application/json' }

  if (!(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  if (savedToken) {
    headers.Authorization = `Bearer ${savedToken}`
  }

  let res
  try {
    res = await fetch(buildUrl(path, params), {
      method,
      headers,
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0)
  }

  let data = null
  try {
    data = await res.json()
  } catch {
    /* empty body */
  }

  // ចាប់ Error 401 (អស់សុពលភាព Token) និង 403 (គ្មានសិទ្ធិ Role)
  if (res.status === 401 && path !== '/login') {
    clearStoredAuth()
    router.push('/login')
  } else if (res.status === 403) {
    router.push('/unauthorized')
  }

  if (!res.ok) {
    throw new ApiError(data?.message || 'Request failed', res.status, data?.errors || {})
  }
  return data
}

function resolveRoleName(u = {}) {
  if (typeof u.role === 'string' && u.role) return u.role
  if (u.role?.name) return u.role.name
  const roleMap = { 1: 'admin', 2: 'librarian', 3: 'student' }
  return roleMap[Number(u.role_id)] || 'student'
}

export function normalizeUser(u = {}) {
  return {
    id: u.id ?? null,
    role_id: u.role_id ?? u.role?.id ?? null,
    full_name: u.full_name ?? u.name ?? '',
    name: u.full_name ?? u.name ?? '',
    email: u.email ?? '',
    phone: u.phone ?? '',
    status: u.status ?? 'active',
    failed_logins: u.failed_logins ?? 0,
    last_login_at: u.last_login_at ?? null,
    role: resolveRoleName(u),
    avatar: u.avatar ?? u.profile_photo_url ?? null,
  }
}

/* 1. Named Exports សម្រាប់ LoginPage, RegisterPage និង stores/auth.js (រក្សាទុកដូចដើម) */
export async function login({ email, password }) {
  const data = await request('/login', { method: 'POST', body: { email, password } })
  return { token: data.token, user: normalizeUser(data.user) }
}

export async function register(payload) {
  return request('/register', { method: 'POST', body: payload })
}

export async function logout(token) {
  try {
    await request('/logout', { method: 'POST', token })
  } catch {
    /* ignore */
  }
}

/* 2. Default Export សម្រាប់ទំព័រផ្សេងៗហៅប្រើ (ឧ. api.get('/admin/users', { params })) */
const api = {
  get: (path, options = {}) => request(path, { method: 'GET', ...options }),
  post: (path, body, options = {}) => request(path, { method: 'POST', body, ...options }),
  put: (path, body, options = {}) => request(path, { method: 'PUT', body, ...options }),
  patch: (path, body, options = {}) => request(path, { method: 'PATCH', body, ...options }),
  delete: (path, options = {}) => request(path, { method: 'DELETE', ...options }),
}

export default api