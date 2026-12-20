import api from './api'

export const STUDENT_ROLE_ID = 3

export const ROLES = [
  { id: 1, key: 'admin' },
  { id: 2, key: 'librarian' },
  { id: 3, key: 'student' },
]

const ROLE_KEY_MAP = Object.fromEntries(ROLES.map((r) => [r.id, r.key]))

export function roleKey(roleId) {
  return ROLE_KEY_MAP[Number(roleId)] || 'student'
}

function normalizeAdminUser(raw = {}) {
  const roleId = Number(raw.role_id ?? raw.role?.id ?? STUDENT_ROLE_ID)
  return {
    id: raw.id ?? null,
    role_id: roleId,
    role_name: raw.role?.name ?? raw.role_name ?? roleKey(roleId),
    name: raw.full_name ?? raw.name ?? '',
    email: raw.email ?? '',
    phone: raw.phone ?? '',
    student_id: raw.student_id ?? raw.student?.student_card_no ?? raw.student?.student_id ?? '',
    status: raw.status ?? 'active',
    failed_logins: raw.failed_logins ?? 0,
    last_login_at: raw.last_login_at ?? null,
    created_at: raw.created_at ?? null,
  }
}

function normalizeCounts(rawCounts, list) {
  const src = rawCounts && typeof rawCounts === 'object' ? rawCounts : {}
  const normalized = {
    1: Number(src[1] ?? src['1'] ?? 0),
    2: Number(src[2] ?? src['2'] ?? 0),
    3: Number(src[3] ?? src['3'] ?? 0),
  }

  const hasAny = normalized[1] + normalized[2] + normalized[3] > 0
  if (hasAny || Object.keys(src).length > 0) {
    return normalized
  }

  return list.reduce(
    (acc, u) => {
      const id = Number(u.role_id)
      if (acc[id] !== undefined) acc[id] += 1
      return acc
    },
    { 1: 0, 2: 0, 3: 0 },
  )
}

export async function listUsers(params = {}) {
  const cleanParams = {}
  Object.entries(params).forEach(([key, value]) => {
    if (value !== '' && value !== null && value !== undefined) {
      cleanParams[key] = value
    }
  })

  const res = await api.get('/admin/users', { params: cleanParams })
  const root = res?.data && !Array.isArray(res.data) && res.data.users ? res.data.users : res ?? {}
  const paginator = root?.users ?? root

  const rawList = Array.isArray(res?.data)
    ? res.data
    : Array.isArray(paginator?.data)
      ? paginator.data
      : Array.isArray(paginator)
        ? paginator
        : []

  const data = rawList.map(normalizeAdminUser)
  const rawMeta = res?.meta ?? paginator?.meta ?? paginator ?? {}
  const rawCounts = res?.counts ?? res?.data?.counts ?? paginator?.counts ?? {}

  return {
    data,
    meta: {
      page: Number(rawMeta.current_page ?? rawMeta.page ?? params.page ?? 1),
      per_page: Number(rawMeta.per_page ?? params.per_page ?? 15),
      total: Number(rawMeta.total ?? data.length),
      last_page: Number(rawMeta.last_page ?? 1),
    },
    counts: normalizeCounts(rawCounts, data),
  }
}

function toBackendPayload(payload = {}) {
  const body = {
    name: (payload.name ?? payload.full_name ?? '').trim(),
    email: (payload.email ?? '').trim(),
    phone: (payload.phone ?? '').trim(),
    role_id: Number(payload.role_id),
    status: payload.status ?? 'active',
  }

  if (payload.student_id !== undefined) {
    body.student_id = String(payload.student_id).trim()
  }
  if (payload.password) {
    body.password = payload.password
  }

  return body
}

export async function createUser(payload) {
  const res = await api.post('/admin/users', toBackendPayload(payload))
  return normalizeAdminUser(res?.data ?? res?.user ?? res)
}

export async function updateUser(id, payload) {
  const res = await api.put(`/admin/users/${id}`, toBackendPayload(payload))
  return normalizeAdminUser(res?.data ?? res?.user ?? res)
}