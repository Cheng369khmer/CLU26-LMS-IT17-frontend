import api from './api'

export const REPORT_CODES = ['r1', 'r2', 'r3']

const API_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api').replace(/\/$/, '')

// api.js បញ្ជូន JSON មកផ្ទាល់ ដូច្នេះមិនត្រូវសរសេរ const { data } ទេ
export function getReport(code, params = {}) {
  return api.get(`/staff/reports/${code}`, { params })
}

export function getCategories() {
  return api.get('/staff/reports/categories')
}

async function download(code, format, params = {}) {
  const query = new URLSearchParams(
    Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''),
  )
  const token = localStorage.getItem('auth_token') || sessionStorage.getItem('auth_token') || ''
  const res = await fetch(`${API_URL}/staff/reports/${code}/${format}?${query}`, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  })
  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new Error(data?.message || `Export failed (HTTP ${res.status})`)
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(await res.blob())
  link.download = `${code}.${format}`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}

export const downloadReportCsv = (code, params) => download(code, 'csv', params)
export const downloadReportPdf = (code, params) => download(code, 'pdf', params)