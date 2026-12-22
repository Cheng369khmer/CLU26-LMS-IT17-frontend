import api from './api'

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

export const REPORT_CODES = ['r1', 'r2', 'r3']

const NAMES = { r1: 'book-inventory', r2: 'by-category', r3: 'low-stock' }

// api.js ត្រឡប់ JSON ផ្ទាល់ (មិនមែន { data } ដូច axios ទេ)
export function getReport(code, params) {
  return api.get(`/staff/reports/${code}`, { params })
}

export function getCategories() {
  return api.get('/staff/reports/categories')
}

async function download(code, type, params) {
  // api.js អានតែ JSON ដូច្នេះប្រើ fetch ដើម្បីទទួលឯកសារជា blob
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  )
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token') || ''
  const res = await fetch(`${API_URL}/staff/reports/${code}/${type}?${query}`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Export failed (${res.status})`)
  const data = await res.blob()
  const url = URL.createObjectURL(data)
  const a = document.createElement('a')
  a.href = url
  const day = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Phnom_Penh' })
  a.download = `${code.toUpperCase()}-${NAMES[code]}-${day}.${type}`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const downloadReportCsv = (code, params) => download(code, 'csv', params)
export const downloadReportPdf = (code, params) => download(code, 'pdf', params)