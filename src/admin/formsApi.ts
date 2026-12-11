import { supabase } from '../lib/supabase'
import type { FormTemplate, L10n } from '../lib/types'
import { slugify } from '../lib/utils'
import { cloneFields } from '../forms/schema'
import { BUILTIN_TEMPLATES } from '../forms/templates'

export async function loadTemplates(): Promise<FormTemplate[]> {
  const { data } = await supabase.from('form_templates').select('*').order('created_at', { ascending: false })
  return [...BUILTIN_TEMPLATES, ...((data || []) as FormTemplate[])]
}

export async function uniqueFormSlug(base: string) {
  const root = slugify(base).slice(0, 60) || 'form'
  let slug = root
  for (let i = 2; i < 50; i++) {
    const { data } = await supabase.from('forms').select('id').eq('slug', slug).maybeSingle()
    if (!data) return slug
    slug = `${root}-${i}`
  }
  return `${root}-${Date.now().toString(36)}`
}

export async function createFormFromTemplate(tpl: FormTemplate, title?: L10n, slugBase?: string) {
  const t = title && (title.ar || title.en || title.tr) ? title : tpl.name
  const slug = await uniqueFormSlug(slugBase || t.en || t.tr || 'form')
  const { data, error } = await supabase
    .from('forms')
    .insert({
      slug,
      title: t,
      description: {},
      fields: cloneFields(tpl.fields),
      settings: { show_progress: true, ...tpl.settings },
      is_active: true,
    })
    .select('id, slug')
    .single()
  if (error) throw error
  return data as { id: string; slug: string }
}
