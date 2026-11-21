import router from '../router'

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message, status = 0, errors = {}) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

// មុខងារកណ្តាលសម្រាប់ហៅ API ទាំងអស់ (ភ្ជាប់ Token ស្វ័យប្រវត្តិ + ចាប់ 401/403)
async function request(path, { method = 'GET', body, token } = {}) {
  const savedToken = token || localStorage.getItem('auth_token')
  const headers = { Accept: 'application/json' }

  if (!(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
  }
  if (savedToken) {
    headers.Authorization = `Bearer ${savedToken}`
  }

  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body ? (body instanceof FormData ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new ApiError('Cannot reach the server. Is the backend running?', 0)
  }

  let data = null
  try { data = await res.json() } catch { /* empty body */ }

  // ចាប់ Error 401 (អស់សុពលភាព Token) និង 403 (គ្មានសិទ្ធិ Role)
  if (res.status === 401 && path !== '/login') {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
    router.push('/login')
  } else if (res.status === 403) {
    router.push('/unauthorized')
  }

  if (!res.ok) {
    throw new ApiError(data?.message || 'Request failed', res.status, data?.errors || {})
  }
  return data
}

function normalizeUser(u = {}) {
  return {
    id: u.id ?? null,
    name: u.name ?? '',
    email: u.email ?? '',
    role: u.role ?? 'student', // student | librarian | admin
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
  try { await request('/logout', { method: 'POST', token }) } catch { /* ignore */ }
}

/* 2. Default Export សម្រាប់ទំព័រផ្សេងៗហៅប្រើ (ឧ. api.get('/admin/books')) */
const api = {
  get: (path) => request(path, { method: 'GET' }),
  post: (path, body) => request(path, { method: 'POST', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  delete: (path) => request(path, { method: 'DELETE' }),
}

export default api