import type { Form } from '../lib/types'

export type FormState = 'open' | 'notyet' | 'closed' | 'full' | 'waitlist'

export function formState(form: Form | null | undefined, stats?: { count: number; max: number | null } | null): FormState {
  if (!form || !form.is_active) return 'closed'
  const s = form.settings || {}
  const now = Date.now()
  if (s.opens_at && now < new Date(s.opens_at).getTime()) return 'notyet'
  if (s.closes_at && now > new Date(s.closes_at).getTime()) return 'closed'
  const max = s.max_responses || stats?.max
  if (max && stats && stats.count >= max) return s.waitlist ? 'waitlist' : 'full'
  return 'open'
}
