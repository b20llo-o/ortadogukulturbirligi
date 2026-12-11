import type { FieldType, FormField, L10n, Lang } from '../lib/types'
import { loc } from '../lib/utils'

export const LAYOUT_TYPES: FieldType[] = ['heading', 'paragraph', 'divider', 'pagebreak']
export const CHOICE_TYPES: FieldType[] = ['select', 'radio', 'checkbox', 'ranking']
export const isInput = (f: FormField) => !LAYOUT_TYPES.includes(f.type)

export type Values = Record<string, unknown>

export function isEmpty(v: unknown): boolean {
  if (v === undefined || v === null || v === '') return true
  if (Array.isArray(v)) return v.length === 0
  if (typeof v === 'object') return Object.keys(v as object).length === 0
  return false
}

/** Conditional logic: a field shows only when its condition holds (and its source is visible). */
export function isVisible(field: FormField, values: Values, all: FormField[], depth = 0): boolean {
  const c = field.condition
  if (!c || !c.field) return true
  if (depth > 8) return true
  const src = all.find((f) => f.id === c.field)
  if (src && !isVisible(src, values, all, depth + 1)) return false
  const v = values[c.field]
  const target = (c.value ?? '').toString()
  switch (c.op) {
    case 'filled': return !isEmpty(v)
    case 'empty': return isEmpty(v)
    case 'eq': return Array.isArray(v) ? v.includes(target) : String(v ?? '') === target
    case 'neq': return Array.isArray(v) ? !v.includes(target) : String(v ?? '') !== target
    case 'includes': return Array.isArray(v) ? v.includes(target) : String(v ?? '').toLowerCase().includes(target.toLowerCase())
    case 'gt': return Number(v) > Number(target)
    case 'lt': return Number(v) < Number(target)
    default: return true
  }
}

/** Split fields into pages at every page-break. */
export function paginate(fields: FormField[]): FormField[][] {
  const pages: FormField[][] = [[]]
  for (const f of fields) {
    if (f.type === 'pagebreak') pages.push([])
    else pages[pages.length - 1].push(f)
  }
  return pages.filter((p, i) => p.length > 0 || i === 0)
}

type T = (k: string, o?: Record<string, unknown>) => string
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateField(f: FormField, v: unknown, t: T, lang: Lang, values: Values): string | null {
  if (!isInput(f)) return null
  const empty = isEmpty(v) || (f.type === 'consent' && v !== true)
  if (f.required && empty) return f.type === 'consent' ? t('form.errConsent') : t('form.errRequired')
  if (f.type === 'matrix' && f.required && f.rows) {
    const m = (v || {}) as Record<string, string>
    if (f.rows.some((r) => !m[r.id])) return t('form.errMatrix')
  }
  if (empty) return null
  const s = typeof v === 'string' ? v.trim() : ''
  switch (f.type) {
    case 'email':
      if (!EMAIL_RE.test(s)) return t('form.errEmail')
      break
    case 'url':
      if (!/^https?:\/\/[^\s.]+\.[^\s]{2,}/i.test(s)) return t('form.errUrl')
      break
    case 'phone':
      if (s.replace(/\D/g, '').length < 7) return t('form.errPhone')
      break
    case 'number': {
      const n = Number(v)
      if (Number.isNaN(n)) return t('form.errNumber')
      if (f.min != null && n < f.min) return t('form.errMin', { n: f.min })
      if (f.max != null && n > f.max) return t('form.errMax', { n: f.max })
      break
    }
    case 'checkbox': {
      const arr = v as string[]
      if (f.minSelect && arr.length < f.minSelect) return t('form.errMinSelect', { n: f.minSelect })
      if (f.maxSelect && arr.length > f.maxSelect) return t('form.errMaxSelect', { n: f.maxSelect })
      if (arr.includes('__other') && isEmpty(values[`${f.id}__other`])) return t('form.errOther')
      break
    }
    case 'radio':
    case 'select':
      if (v === '__other' && isEmpty(values[`${f.id}__other`])) return t('form.errOther')
      break
  }
  if (typeof v === 'string' && ['text', 'textarea'].includes(f.type)) {
    if (f.minLength && s.length < f.minLength) return t('form.errMinLength', { n: f.minLength })
    if (f.maxLength && s.length > f.maxLength) return t('form.errMaxLength', { n: f.maxLength })
  }
  if (f.pattern && typeof v === 'string') {
    try {
      if (!new RegExp(`^(?:${f.pattern})$`).test(s)) return loc(f.patternMessage, lang) || t('form.errPattern')
    } catch {
      /* invalid admin regex: ignore */
    }
  }
  return null
}

const optLabel = (f: FormField, id: string, lang: Lang) =>
  loc(f.options?.find((o) => o.id === id)?.label, lang) || id

/** Human-readable answer (admin tables, CSV, print). */
export function formatAnswer(f: FormField, values: Values, lang: Lang, yesNo: L10n[] = []): string {
  const v = values[f.id]
  if (isEmpty(v)) return ''
  switch (f.type) {
    case 'select':
    case 'radio':
      return v === '__other' ? `${String(values[`${f.id}__other`] ?? '')}` : optLabel(f, String(v), lang)
    case 'checkbox':
    case 'ranking':
      return (v as string[])
        .map((id) => (id === '__other' ? String(values[`${f.id}__other`] ?? '') : optLabel(f, id, lang)))
        .join(f.type === 'ranking' ? ' › ' : '، ')
    case 'yesno':
      return v === 'yes' ? loc(yesNo[0], lang) || 'Yes' : loc(yesNo[1], lang) || 'No'
    case 'consent':
      return v === true ? '✓' : ''
    case 'country':
      return countryName(String(v), lang)
    case 'rating':
      return `${v} / ${f.ratingMax || 5}`
    case 'matrix': {
      const m = v as Record<string, string>
      return (f.rows || []).map((r) => `${loc(r.label, lang)}: ${m[r.id] ? optLabel(f, m[r.id], lang) : '—'}`).join(' | ')
    }
    case 'file':
      return (v as { name: string }[]).map((x) => x.name).join(', ')
    case 'signature':
      return '✍'
    default:
      return String(v)
  }
}

const names: Record<string, Intl.DisplayNames> = {}
export function countryName(code: string, lang: string) {
  try {
    names[lang] ||= new Intl.DisplayNames([lang === 'ar' ? 'ar' : lang], { type: 'region' })
    return names[lang].of(code) || code
  } catch {
    return code
  }
}

// ISO-3166 codes; Middle East first, then the rest of the world.
export const MIDDLE_EAST = ['TR', 'SY', 'IQ', 'JO', 'LB', 'PS', 'EG', 'SA', 'YE', 'AE', 'KW', 'QA', 'BH', 'OM', 'IR', 'LY', 'TN', 'DZ', 'MA', 'SD', 'MR', 'SO', 'DJ', 'KM', 'AZ', 'AF', 'PK']
export const WORLD = ['AL','AD','AO','AR','AM','AU','AT','BD','BY','BE','BJ','BA','BR','BG','BF','BI','KH','CM','CA','TD','CL','CN','CO','CG','CD','HR','CY','CZ','DK','EC','ER','EE','ET','FI','FR','GA','GM','GE','DE','GH','GR','GN','HU','IS','IN','ID','IE','IT','CI','JP','KZ','KE','XK','KG','LV','LT','LU','MK','MW','MY','ML','MT','MX','MD','MN','ME','MZ','NL','NZ','NE','NG','NO','PH','PL','PT','RO','RU','RW','SN','RS','SL','SG','SK','SI','ZA','KR','ES','LK','SE','CH','TJ','TZ','TH','TG','TM','UG','UA','GB','US','UZ','VE','VN','ZM','ZW']

export const DIAL_CODES: { code: string; cc: string }[] = [
  { cc: 'TR', code: '+90' }, { cc: 'SY', code: '+963' }, { cc: 'IQ', code: '+964' }, { cc: 'JO', code: '+962' },
  { cc: 'LB', code: '+961' }, { cc: 'PS', code: '+970' }, { cc: 'EG', code: '+20' }, { cc: 'SA', code: '+966' },
  { cc: 'YE', code: '+967' }, { cc: 'AE', code: '+971' }, { cc: 'KW', code: '+965' }, { cc: 'QA', code: '+974' },
  { cc: 'BH', code: '+973' }, { cc: 'OM', code: '+968' }, { cc: 'IR', code: '+98' }, { cc: 'LY', code: '+218' },
  { cc: 'TN', code: '+216' }, { cc: 'DZ', code: '+213' }, { cc: 'MA', code: '+212' }, { cc: 'SD', code: '+249' },
  { cc: 'SO', code: '+252' }, { cc: 'AZ', code: '+994' }, { cc: 'AF', code: '+93' }, { cc: 'PK', code: '+92' },
  { cc: 'DE', code: '+49' }, { cc: 'GB', code: '+44' }, { cc: 'FR', code: '+33' }, { cc: 'NL', code: '+31' },
  { cc: 'SE', code: '+46' }, { cc: 'US', code: '+1' }, { cc: 'MY', code: '+60' }, { cc: 'ID', code: '+62' },
]

export const flag = (cc: string) =>
  cc.toUpperCase().replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
