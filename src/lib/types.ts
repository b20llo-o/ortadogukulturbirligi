export type Lang = 'ar' | 'tr' | 'en'
export const LANGS: Lang[] = ['ar', 'tr', 'en']
export type L10n = Partial<Record<Lang, string>>

export type PostType = 'news' | 'event' | 'activity'

export interface Post {
  id: string
  type: PostType
  slug: string
  title: L10n
  excerpt: L10n
  body: L10n
  category: L10n
  cover_url: string | null
  gallery: string[]
  location: L10n
  location_url: string | null
  starts_at: string | null
  ends_at: string | null
  tags: string[]
  featured: boolean
  published: boolean
  published_at: string
  form_id: string | null
  register_url: string | null
  views: number
  created_at: string
  updated_at: string
}

export type FieldType =
  | 'text' | 'textarea' | 'email' | 'phone' | 'number' | 'url'
  | 'date' | 'time' | 'datetime'
  | 'select' | 'radio' | 'checkbox' | 'yesno' | 'country'
  | 'rating' | 'scale' | 'matrix' | 'ranking'
  | 'file' | 'signature' | 'consent'
  | 'heading' | 'paragraph' | 'divider' | 'pagebreak'

export interface FieldOption { id: string; label: L10n }

export type ConditionOp = 'eq' | 'neq' | 'includes' | 'filled' | 'empty' | 'gt' | 'lt'
export interface FieldCondition { field: string; op: ConditionOp; value?: string }

export interface FormField {
  id: string
  type: FieldType
  label: L10n
  help?: L10n
  placeholder?: L10n
  required?: boolean
  width?: 'full' | 'half'
  options?: FieldOption[]
  rows?: FieldOption[]          // matrix rows
  allowOther?: boolean
  minLength?: number
  maxLength?: number
  min?: number
  max?: number
  minSelect?: number
  maxSelect?: number
  pattern?: string
  patternMessage?: L10n
  accept?: string
  maxSizeMb?: number
  maxFiles?: number
  scaleMin?: number
  scaleMax?: number
  minLabel?: L10n
  maxLabel?: L10n
  ratingMax?: number
  content?: L10n                // paragraph / consent text
  condition?: FieldCondition | null
  isEmailKey?: boolean          // used for "one response per e-mail"
}

export interface FormSettings {
  opens_at?: string | null
  closes_at?: string | null
  max_responses?: number | null
  waitlist?: boolean
  one_per_email?: boolean
  show_capacity?: boolean
  show_progress?: boolean
  success_message?: L10n
  submit_label?: L10n
  closed_message?: L10n
  ref_prefix?: string
  theme?: 'navy' | 'gold' | 'light'
  redirect_url?: string
  langs?: Lang[]
  allow_edit_lang?: boolean
}

export interface Form {
  id: string
  slug: string
  title: L10n
  description: L10n
  cover_url: string | null
  fields: FormField[]
  settings: FormSettings
  is_active: boolean
  created_at: string
  updated_at: string
}

export type ResponseStatus = 'new' | 'accepted' | 'rejected' | 'waitlist' | 'attended' | 'cancelled'

export interface FormResponse {
  id: string
  form_id: string
  ref_code: string
  data: Record<string, unknown>
  email: string | null
  lang: string | null
  status: ResponseStatus
  starred: boolean
  notes: string | null
  created_at: string
}

export interface FormTemplate {
  id: string
  name: L10n
  description: L10n
  icon: string
  fields: FormField[]
  settings: FormSettings
  builtin?: boolean
}

export interface TeamMember {
  id: string
  name: L10n
  role: L10n
  bio: L10n
  photo_url: string | null
  socials: Record<string, string>
  sort: number
  visible: boolean
}

export interface Partner {
  id: string
  name: L10n
  logo_url: string | null
  url: string | null
  sort: number
}

export interface ContactMessage {
  id: string
  name: string
  email: string
  phone: string | null
  subject: string | null
  message: string
  is_read: boolean
  created_at: string
}

export interface StatItem { value: number; suffix?: string; label: L10n; icon?: string }
export interface ValueItem { title: L10n; text: L10n; icon?: string }

export interface SiteSettings {
  general: {
    site_name: L10n
    tagline: L10n
    email?: string
    phone?: string
    address?: L10n
    map_url?: string
    socials?: Record<string, string>
  }
  hero: {
    eyebrow: L10n
    title: L10n
    highlight: L10n
    subtitle: L10n
    cta_primary: L10n
    cta_secondary: L10n
  }
  about: {
    intro: L10n
    vision: L10n
    mission: L10n
    story: L10n
    /** Strategic goals (from the bylaws). */
    goals?: ValueItem[]
    values: ValueItem[]
  }
  stats: StatItem[]
  announcement: { enabled: boolean; text: L10n; url?: string }
}
