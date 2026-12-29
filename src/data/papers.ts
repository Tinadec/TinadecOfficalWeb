import papersRaw from './generated/papers.json'

export type PaperLocale = 'zh-CN' | 'en'

export interface PaperEntry {
  id: string
  filename: string
  pdfUrl: string
  sizeBytes: number
  sha8: string
  date: string
  title: Record<PaperLocale, string>
  abstract: Record<PaperLocale, string>
  authors: string[]
  status: Record<PaperLocale, string>
  tags: string[]
  featured: boolean
}

export const PAPERS = papersRaw as PaperEntry[]

export function papersIndexPath(lang: PaperLocale): string {
  return lang === 'en' ? '/en/papers/' : '/papers/'
}

export function formatPaperSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '—'
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function formatPaperDate(isoDate: string, lang: PaperLocale): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}
