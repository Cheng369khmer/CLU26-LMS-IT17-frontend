import api from './api'

export const REPORT_CODES = ['r1', 'r2', 'r3']

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

function getToken() {
  return localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token') || ''
}

/** ទាញរបាយការណ៍ជា JSON សម្រាប់បង្ហាញក្នុងតារាង */
export async function getReport(code, { lang = 'en', threshold } = {}) {
  const res = await api.get(`/staff/reports/${code}`, { params: { lang, threshold } })
  return res?.data ?? res
}

/** Export CSV: ត្រូវប្រើ fetch ព្រោះត្រូវភ្ជាប់ Bearer token ហើយទទួលជា blob (api.js អានតែ JSON) */
export async function downloadReportCsv(code, { lang = 'en', threshold } = {}) {
  const qs = new URLSearchParams({ lang })
  if (threshold !== undefined && threshold !== null && threshold !== '') qs.set('threshold', String(threshold))

  let res
  try {
    res = await fetch(`${API_URL}/staff/reports/${code}/export?${qs}`, {
      headers: { Accept: 'text/csv', Authorization: `Bearer ${getToken()}` },
    })
  } catch {
    throw new Error('Cannot reach the server. Is the backend running?')
  }
  if (!res.ok) throw new Error(`Export failed (${res.status})`)

  const blob = await res.blob()
  const match = /filename="?([^";]+)"?/i.exec(res.headers.get('Content-Disposition') || '')
  const filename = match?.[1] || `report-${code}.csv`

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}
