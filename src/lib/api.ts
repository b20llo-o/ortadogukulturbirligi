import { useQuery } from '@tanstack/react-query'
import { supabase } from './supabase'
import type { Form, Partner, Post, PostType, SiteSettings, TeamMember } from './types'
import { DEFAULT_SETTINGS } from './defaults'

export const qk = {
  settings: ['settings'] as const,
  posts: (o: object) => ['posts', o] as const,
  post: (slug: string) => ['post', slug] as const,
  form: (slug: string) => ['form', slug] as const,
  team: ['team'] as const,
  partners: ['partners'] as const,
}

export function useSettings() {
  return useQuery({
    queryKey: qk.settings,
    staleTime: 5 * 60_000,
    queryFn: async (): Promise<SiteSettings> => {
      const { data, error } = await supabase.from('site_settings').select('key,value')
      if (error) throw error
      const merged: Record<string, unknown> = { ...DEFAULT_SETTINGS }
      for (const row of data || []) merged[row.key] = row.value
      return merged as unknown as SiteSettings
    },
    placeholderData: DEFAULT_SETTINGS,
  })
}

export interface PostQuery {
  type?: PostType
  limit?: number
  featured?: boolean
  when?: 'upcoming' | 'past'
  search?: string
}

export function usePosts(q: PostQuery = {}) {
  return useQuery({
    queryKey: qk.posts(q),
    queryFn: async (): Promise<Post[]> => {
      let req = supabase.from('posts').select('*').eq('published', true)
      if (q.type) req = req.eq('type', q.type)
      if (q.featured) req = req.eq('featured', true)
      const now = new Date().toISOString()
      if (q.when === 'upcoming') req = req.or(`ends_at.gte.${now},and(ends_at.is.null,starts_at.gte.${now})`).order('starts_at', { ascending: true })
      else if (q.when === 'past') req = req.lt('starts_at', now).order('starts_at', { ascending: false })
      else if (q.type === 'event') req = req.order('starts_at', { ascending: false, nullsFirst: false })
      else req = req.order('published_at', { ascending: false })
      if (q.limit) req = req.limit(q.limit)
      const { data, error } = await req
      if (error) throw error
      return (data || []) as Post[]
    },
  })
}

export function usePost(slug: string) {
  return useQuery({
    queryKey: qk.post(slug),
    enabled: !!slug,
    queryFn: async () => {
      const { data, error } = await supabase.from('posts').select('*').eq('slug', slug).maybeSingle()
      if (error) throw error
      return data as Post | null
    },
  })
}

export function useFormBySlug(slug: string) {
  return useQuery({
    queryKey: qk.form(slug),
    enabled: !!slug,
    queryFn: async () => {
      const { data, error } = await supabase.from('forms').select('*').eq('slug', slug).maybeSingle()
      if (error) throw error
      return data as Form | null
    },
  })
}

export function useFormById(id: string | null | undefined) {
  return useQuery({
    queryKey: ['form-id', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from('forms').select('*').eq('id', id!).maybeSingle()
      if (error) throw error
      return data as Form | null
    },
  })
}

export function useFormStats(formId: string | null | undefined) {
  return useQuery({
    queryKey: ['form-stats', formId],
    enabled: !!formId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('form_public_stats', { p_form_id: formId })
      if (error) throw error
      return data as { count: number; max: number | null }
    },
  })
}

export function useTeam() {
  return useQuery({
    queryKey: qk.team,
    queryFn: async () => {
      const { data, error } = await supabase.from('team_members').select('*').eq('visible', true).order('sort')
      if (error) throw error
      return (data || []) as TeamMember[]
    },
  })
}

export function usePartners() {
  return useQuery({
    queryKey: qk.partners,
    queryFn: async () => {
      const { data, error } = await supabase.from('partners').select('*').order('sort')
      if (error) throw error
      return (data || []) as Partner[]
    },
  })
}
