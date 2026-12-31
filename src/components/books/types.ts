export type StockStatus = 'out' | 'low' | 'in'

export interface BookItem {
  id: number
  title: string
  author: string
  category: string
  isbn: string
  coverUrl: string | null
  availableCopies: number
  totalCopies: number
  shelfLocation: string
  status: StockStatus
}

export const stockStatus = (available: number): StockStatus =>
  available <= 0 ? 'out' : available <= 2 ? 'low' : 'in'

export const stockClass: Record<StockStatus, string> = {
  out: 'bg-rose-50 text-rose-700',
  low: 'bg-amber-50 text-amber-800',
  in: 'bg-emerald-50 text-emerald-700',
}

export const stockText = (b: BookItem): string =>
  b.status === 'out' ? 'OUT OF STOCK' : `${b.availableCopies}/${b.totalCopies} ${b.status === 'low' ? 'LOW STOCK' : 'IN STOCK'}`
