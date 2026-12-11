import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ArrowRight, ClipboardList, ExternalLink, Link2, Pencil, Plus, Save, Trash2, Unlink } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { Form, FormTemplate, Post, PostType } from '../lib/types'
import { cn, loc, slugify } from '../lib/utils'
import { Skeleton, Spinner, Toggle, routeOf } from '../components/ui'
import { Field, GalleryInput, I18nField, ImageInput, PageTitle, Panel, fromLocalInput, toLocalInput, useConfirm } from './kit'
import TemplatePicker from './TemplatePicker'
import { createFormFromTemplate } from './formsApi'

type Draft = Omit<Post, 'id' | 'created_at' | 'updated_at' | 'views'> & { id?: string; views?: number }

const empty = (type: PostType): Draft => ({
  type, slug: '', title: {}, excerpt: {}, body: {}, category: {}, cover_url: null, gallery: [], location: {}, location_url: null,
  starts_at: null, ends_at: null, tags: [], featured: false, published: true, published_at: new Date().toISOString(), form_id: null, register_url: null,
})

export default function PostEditor() {
  const { id, type: newType } = useParams()
  const { t, lang } = useLang()
  const nav = useNavigate()
  const qc = useQueryClient()
  const confirm = useConfirm()
  const isNew = !id
  const [p, setP] = useState<Draft | null>(isNew ? empty((newType as PostType) || 'news') : null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [picker, setPicker] = useState(false)
  const [creating, setCreating] = useState(false)

  const { isLoading } = useQuery({
    queryKey: ['adm-post', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from('posts').select('*').eq('id', id!).single()
      if (error) throw error
      setP(data as Post)
      return data
    },
  })
  const { data: forms } = useQuery({
    queryKey: ['adm-forms-min'],
    queryFn: async () => (await supabase.from('forms').select('id,slug,title,is_active').order('created_at', { ascending: false })).data as Pick<Form, 'id' | 'slug' | 'title' | 'is_active'>[],
  })

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => {
    setP((s) => (s ? { ...s, [k]: v } : s))
    setDirty(true)
  }

  // auto-slug from the latin title
  useEffect(() => {
    if (!p || slugTouched) return
    const src = p.title.en || p.title.tr || ''
    if (src) setP((s) => (s ? { ...s, slug: slugify(src) } : s))
  }, [p?.title.en, p?.title.tr, slugTouched]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) { e.preventDefault() } }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const save = async () => {
    if (!p) return
    if (!p.title.ar && !p.title.tr && !p.title.en) return toast.error(t('admin.errTitle'))
    const slug = p.slug || slugify(p.title.en || p.title.tr || `${p.type}-${Date.now().toString(36)}`)
    if (!/^[a-z0-9][a-z0-9-]{1,120}$/.test(slug)) return toast.error(t('admin.errSlug'))
    setSaving(true)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id: _id, views, ...row } = { ...p, slug } as Draft & { created_at?: string; updated_at?: string }
    delete (row as { created_at?: string }).created_at
    delete (row as { updated_at?: string }).updated_at
    const res = isNew ? await supabase.from('posts').insert(row).select('*').single() : await supabase.from('posts').update(row).eq('id', id!).select('*').single()
    setSaving(false)
    if (res.error) return toast.error(res.error.code === '23505' ? t('admin.errSlugTaken') : res.error.message)
    setDirty(false)
    toast.success(t('admin.saved'))
    qc.invalidateQueries({ queryKey: ['posts'] })
    qc.invalidateQueries({ queryKey: ['adm-posts'] })
    qc.invalidateQueries({ queryKey: ['post'] })
    if (isNew) nav(`/admin/posts/${res.data.id}`, { replace: true })
    else setP(res.data as Post)
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const remove = async () => {
    if (!(await confirm({ title: t('admin.deleteTitle'), text: loc(p?.title, lang), danger: true, confirmLabel: t('admin.delete') }))) return
    await supabase.from('posts').delete().eq('id', id!)
    toast.success(t('admin.deleted'))
    nav(`/admin/${routeOf(p!.type)}`)
  }

  const createForm = async (tpl: FormTemplate) => {
    if (!p) return
    setCreating(true)
    try {
      const title = {
        ar: p.title.ar ? `التسجيل في: ${p.title.ar}` : undefined,
        tr: p.title.tr ? `Kayıt: ${p.title.tr}` : undefined,
        en: p.title.en ? `Registration: ${p.title.en}` : undefined,
      }
      const f = await createFormFromTemplate(tpl, title, p.slug || p.title.en || p.title.tr)
      set('form_id', f.id)
      setPicker(false)
      qc.invalidateQueries({ queryKey: ['adm-forms-min'] })
      toast.success(t('admin.formCreated'))
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setCreating(false)
    }
  }

  if (!p || (id && isLoading)) return <div className="space-y-4"><Skeleton className="h-12 w-72" /><Skeleton className="h-[70vh]" /></div>

  const route = routeOf(p.type)
  const linkedForm = forms?.find((f) => f.id === p.form_id)

  return (
    <div>
      <PageTitle
        title={isNew ? t(`admin.new.${p.type}`) : t('admin.editPost')}
        subtitle={isNew ? undefined : loc(p.title, lang)}
        actions={
          <>
            <Link to={`/admin/${route}`} className="btn-ghost text-navy-600"><ArrowRight className="size-4 ltr:rotate-180" />{t('admin.back')}</Link>
            {!isNew && <a href={`${import.meta.env.BASE_URL}${route}/${p.slug}`} target="_blank" rel="noreferrer" className="btn-ghost text-navy-600"><ExternalLink className="size-4" />{t('admin.view')}</a>}
            <button onClick={save} disabled={saving} className="btn-gold">{saving ? <Spinner /> : <Save className="size-4" />}{t('admin.save')}{dirty && <span className="size-2 rounded-full bg-rose-500" />}</button>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Panel>
            <div className="space-y-5">
              <I18nField label={t('admin.f.title')} required value={p.title} onChange={(v) => set('title', v)} />
              <Field label={t('admin.f.slug')} hint={t('admin.f.slugHint')}>
                <div className="flex items-center overflow-hidden rounded-2xl border border-navy-100 bg-white focus-within:border-gold-400" dir="ltr">
                  <span className="bg-navy-50 px-3 py-3 font-latin text-sm text-navy-400">/{route}/</span>
                  <input className="flex-1 px-3 py-3 font-latin outline-none" value={p.slug} onChange={(e) => { setSlugTouched(true); set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-')) }} placeholder="my-post" />
                </div>
              </Field>
              <I18nField label={t('admin.f.excerpt')} multiline value={p.excerpt} onChange={(v) => set('excerpt', v)} hint={t('admin.f.excerptHint')} />
              <I18nField label={t('admin.f.body')} rich value={p.body} onChange={(v) => set('body', v)} />
            </div>
          </Panel>
          <Panel title={t('admin.f.gallery')}>
            <GalleryInput value={p.gallery || []} onChange={(v) => set('gallery', v)} />
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title={t('admin.publish')}>
            <div className="space-y-4">
              <Toggle checked={p.published} onChange={(v) => set('published', v)} label={t('admin.published')} />
              <Toggle checked={p.featured} onChange={(v) => set('featured', v)} label={t('admin.featured')} />
              <Field label={t('admin.f.type')}>
                <select className="input" value={p.type} onChange={(e) => set('type', e.target.value as PostType)}>
                  {(['news', 'event', 'activity'] as const).map((x) => <option key={x} value={x}>{t(`types.${x}`)}</option>)}
                </select>
              </Field>
              <Field label={t('admin.f.publishedAt')}>
                <input type="datetime-local" className="input" value={toLocalInput(p.published_at)} onChange={(e) => set('published_at', fromLocalInput(e.target.value) || new Date().toISOString())} />
              </Field>
              {!isNew && <button onClick={remove} className="flex items-center gap-2 text-sm font-bold text-rose-600 hover:underline"><Trash2 className="size-4" />{t('admin.deletePost')}</button>}
            </div>
          </Panel>

          <Panel title={t('admin.f.cover')}>
            <ImageInput value={p.cover_url} onChange={(v) => set('cover_url', v)} folder="covers" />
          </Panel>

          <Panel title={p.type === 'event' ? t('admin.eventDetails') : t('admin.details')}>
            <div className="space-y-4">
              <Field label={t('admin.f.startsAt')}><input type="datetime-local" className="input" value={toLocalInput(p.starts_at)} onChange={(e) => set('starts_at', fromLocalInput(e.target.value))} /></Field>
              <Field label={t('admin.f.endsAt')}><input type="datetime-local" className="input" value={toLocalInput(p.ends_at)} onChange={(e) => set('ends_at', fromLocalInput(e.target.value))} /></Field>
              <I18nField label={t('admin.f.location')} value={p.location} onChange={(v) => set('location', v)} />
              <Field label={t('admin.f.locationUrl')}><input className="input font-latin" dir="ltr" value={p.location_url || ''} onChange={(e) => set('location_url', e.target.value || null)} placeholder="https://maps.google.com/…" /></Field>
              <I18nField label={t('admin.f.category')} value={p.category} onChange={(v) => set('category', v)} />
              <Field label={t('admin.f.tags')} hint={t('admin.f.tagsHint')}>
                <input className="input" value={(p.tags || []).join(', ')} onChange={(e) => set('tags', e.target.value.split(/[,،]/).map((s) => s.trim()).filter(Boolean))} />
              </Field>
            </div>
          </Panel>

          <Panel title={<span className="flex items-center gap-2"><ClipboardList className="size-5 text-gold-600" />{t('admin.registration')}</span>}>
            <div className="space-y-4">
              {linkedForm ? (
                <div className="rounded-2xl bg-emerald-50 p-4 ring-1 ring-emerald-200">
                  <div className="text-xs font-bold text-emerald-700">{t('admin.linkedForm')}</div>
                  <div className="mt-1 font-black text-navy-800">{loc(linkedForm.title, lang)}</div>
                  {!linkedForm.is_active && <div className="mt-1 text-xs font-bold text-rose-600">{t('admin.formInactive')}</div>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Link to={`/admin/forms/${linkedForm.id}`} className="btn btn-sm bg-white text-navy-700 ring-1 ring-navy-100"><Pencil className="size-3.5" />{t('admin.editForm')}</Link>
                    <Link to={`/admin/forms/${linkedForm.id}/responses`} className="btn btn-sm bg-white text-navy-700 ring-1 ring-navy-100">{t('admin.responses')}</Link>
                    <button onClick={() => set('form_id', null)} className="btn btn-sm bg-white text-rose-600 ring-1 ring-rose-100"><Unlink className="size-3.5" />{t('admin.unlink')}</button>
                  </div>
                </div>
              ) : (
                <>
                  <button onClick={() => setPicker(true)} className="btn-navy w-full"><Plus className="size-4" />{t('admin.createRegForm')}</button>
                  <Field label={t('admin.orLinkExisting')}>
                    <select className="input" value={p.form_id || ''} onChange={(e) => set('form_id', e.target.value || null)}>
                      <option value="">—</option>
                      {forms?.map((f) => <option key={f.id} value={f.id}>{loc(f.title, lang)}</option>)}
                    </select>
                  </Field>
                </>
              )}
              <Field label={t('admin.f.externalUrl')} hint={t('admin.f.externalHint')}>
                <div className="relative">
                  <Link2 className="absolute start-3 top-1/2 size-4 -translate-y-1/2 text-navy-300" />
                  <input className={cn('input ps-9 font-latin')} dir="ltr" value={p.register_url || ''} onChange={(e) => set('register_url', e.target.value || null)} placeholder="https://" />
                </div>
              </Field>
            </div>
          </Panel>
        </div>
      </div>
      <TemplatePicker open={picker} onClose={() => setPicker(false)} onPick={createForm} busy={creating} />
    </div>
  )
}
