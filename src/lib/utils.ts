import { clsx, type ClassValue } from 'clsx'
import type { L10n, Lang } from './types'

export const cn = (...v: ClassValue[]) => clsx(v)

/** Pick the right translation, falling back to Arabic (the site's source language). */
export function loc(v: L10n | null | undefined, lang: Lang | string): string {
  if (!v) return ''
  const l = lang as Lang
  return v[l] || v.ar || v.en || v.tr || ''
}

/** Resolve stored image paths: absolute URLs stay, relative ones live under the site base. */
export function asset(path?: string | null): string {
  if (!path) return `${import.meta.env.BASE_URL}covers/cover-1.webp`
  if (/^(https?:|data:|blob:)/.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}

/** Gallery items can be videos as well as images. */
export const isVideo = (src?: string | null) => !!src && /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(src)

const LOCALE: Record<string, string> = { ar: 'ar-EG', tr: 'tr-TR', en: 'en-GB' }
export const localeOf = (lang: string) => LOCALE[lang] || 'ar-EG'

export function fmtDate(d: string | Date | null | undefined, lang: string, opts?: Intl.DateTimeFormatOptions) {
  if (!d) return ''
  return new Intl.DateTimeFormat(localeOf(lang), opts ?? { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d))
}
export function fmtTime(d: string | Date | null | undefined, lang: string) {
  if (!d) return ''
  return new Intl.DateTimeFormat(localeOf(lang), { hour: '2-digit', minute: '2-digit' }).format(new Date(d))
}
export function fmtNum(n: number, lang: string) {
  return new Intl.NumberFormat(localeOf(lang)).format(n)
}

export function slugify(s: string) {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u' }
  const base = s
    .toLowerCase()
    .replace(/[çğıİöşü]/g, (c) => map[c] || c)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70)
  return base.length >= 2 ? base : `item-${Date.now().toString(36)}`
}

export const uid = (p = 'f') => `${p}_${Math.random().toString(36).slice(2, 9)}`

export function stripHtml(html: string) {
  const d = document.createElement('div')
  d.innerHTML = html
  return d.textContent || ''
}

export function readingTime(html: string) {
  const words = stripHtml(html).split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 180))
}

export function downloadFile(name: string, content: string | Blob, mime = 'text/plain') {
  const blob = typeof content === 'string' ? new Blob([content], { type: mime }) : content
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export function siteUrl(path: string) {
  return `${window.location.origin}${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`
}

/** Map Postgres/RPC error messages to i18n keys */
export function errorKey(e: unknown): string {
  const msg = (e as { message?: string })?.message || ''
  for (const k of ['form_closed', 'form_full', 'form_not_open', 'duplicate', 'invalid_data']) {
    if (msg.includes(k)) return `errors.${k}`
  }
  return 'errors.generic'
}
