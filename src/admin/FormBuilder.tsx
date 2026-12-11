import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import {
  ArrowRight, BookmarkPlus, Code2, Copy, Eye, GitBranch, GripVertical, Hammer, Monitor, Plus, QrCode, Save, Settings2, Share2,
  Smartphone, Trash2, Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { FieldType, Form, FormField, FormSettings } from '../lib/types'
import { cn, loc, siteUrl, uid } from '../lib/utils'
import { EmptyState, Skeleton, Spinner, Toggle } from '../components/ui'
import FormRunner from '../forms/FormRunner'
import { FIELD_TYPES, metaOf, newField } from '../forms/schema'
import { isInput } from '../forms/logic'
import FieldInspector from './FieldInspector'
import { Field, I18nField, ImageInput, Panel, Tabs, fromLocalInput, toLocalInput, useConfirm } from './kit'
import { QrModal } from './FormsAdmin'

type Tab = 'build' | 'settings' | 'preview' | 'share'

function FieldCard({ f, i, selected, onSelect, onDup, onDel, fields }: { f: FormField; i: number; selected: boolean; onSelect: () => void; onDup: () => void; onDel: () => void; fields: FormField[] }) {
  const { t, lang } = useLang()
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: f.id })
  const meta = metaOf(f.type)
  const style = { transform: CSS.Transform.toString(transform), transition, zIndex: isDragging ? 20 : undefined }
  const condSrc = f.condition ? fields.find((x) => x.id === f.condition!.field) : null

  if (f.type === 'pagebreak') {
    return (
      <div ref={setNodeRef} style={style} onClick={onSelect} className={cn('group relative flex items-center gap-3 py-3', isDragging && 'opacity-70')}>
        <button {...attributes} {...listeners} className="cursor-grab touch-none rounded-lg p-1 text-navy-300 hover:text-navy-600"><GripVertical className="size-5" /></button>
        <div className="h-px flex-1 border-t-2 border-dashed border-gold-400" />
        <span className={cn('chip bg-gold-100 text-gold-700', selected && 'ring-2 ring-gold-400')}>{t('fieldTypes.pagebreak')}</span>
        <div className="h-px flex-1 border-t-2 border-dashed border-gold-400" />
        <button onClick={(e) => { e.stopPropagation(); onDel() }} className="rounded-lg p-1 text-navy-300 hover:text-rose-600"><Trash2 className="size-4" /></button>
      </div>
    )
  }
  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={onSelect}
      className={cn(
        'group relative flex cursor-pointer gap-3 rounded-2xl border-2 bg-white p-4 transition-shadow',
        selected ? 'border-gold-400 shadow-lg shadow-gold-400/15' : 'border-transparent shadow-sm ring-1 ring-navy-100 hover:ring-navy-200',
        isDragging && 'shadow-2xl',
        f.width === 'half' && 'sm:col-span-1',
      )}
    >
      <button {...attributes} {...listeners} onClick={(e) => e.stopPropagation()} className="cursor-grab touch-none self-start rounded-lg p-1 text-navy-300 hover:bg-navy-50 hover:text-navy-600 active:cursor-grabbing"><GripVertical className="size-5" /></button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-navy-400">
          <span className="flex items-center gap-1 rounded-lg bg-navy-50 px-2 py-0.5 text-navy-600"><meta.icon className="size-3.5" />{t(`fieldTypes.${f.type}`)}</span>
          {isInput(f) && <span className="font-latin">#{i + 1}</span>}
          {f.width === 'half' && <span className="rounded-lg bg-navy-50 px-2 py-0.5">½</span>}
          {f.condition && <span className="flex items-center gap-1 rounded-lg bg-violet-50 px-2 py-0.5 text-violet-700"><GitBranch className="size-3" />{loc(condSrc?.label, lang) || '?'}</span>}
        </div>
        {f.type === 'divider' ? (
          <hr className="mt-3 border-navy-200" />
        ) : (
          <div className={cn('mt-1.5 font-bold text-navy-800', f.type === 'heading' && 'text-lg font-black')}>
            {f.type === 'paragraph' ? <span className="line-clamp-2 font-normal text-navy-500">{loc(f.content, lang)}</span> : loc(f.label, lang) || <span className="text-navy-300">{t('admin.b.untitled')}</span>}
            {f.required && <span className="ms-1 text-rose-500">*</span>}
          </div>
        )}
        {f.options && ['radio', 'checkbox', 'select', 'ranking'].includes(f.type) && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {f.options.slice(0, 5).map((o) => <span key={o.id} className="rounded-full bg-navy-50 px-2.5 py-0.5 text-xs text-navy-600">{loc(o.label, lang)}</span>)}
            {f.options.length > 5 && <span className="text-xs text-navy-400">+{f.options.length - 5}</span>}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 opacity-0 transition group-hover:opacity-100">
        <button onClick={(e) => { e.stopPropagation(); onDup() }} className="rounded-lg p-1.5 text-navy-400 hover:bg-navy-50 hover:text-navy-700" title={t('admin.duplicate')}><Copy className="size-4" /></button>
        <button onClick={(e) => { e.stopPropagation(); onDel() }} className="rounded-lg p-1.5 text-navy-400 hover:bg-rose-50 hover:text-rose-600" title={t('admin.delete')}><Trash2 className="size-4" /></button>
      </div>
    </div>
  )
}

export default function FormBuilder() {
  const { id } = useParams()
  const { t, lang } = useLang()
  const nav = useNavigate()
  const qc = useQueryClient()
  const confirm = useConfirm()
  const [form, setForm] = useState<Form | null>(null)
  const [tab, setTab] = useState<Tab>('build')
  const [sel, setSel] = useState<string | null>(null)
  const [dirty, setDirty] = useState(false)
  const [saving, setSaving] = useState(false)
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop')
  const [qr, setQr] = useState(false)

  const { isLoading } = useQuery({
    queryKey: ['adm-form', id],
    queryFn: async () => {
      const { data, error } = await supabase.from('forms').select('*').eq('id', id!).single()
      if (error) throw error
      setForm(data as Form)
      return data
    },
  })
  const { data: linked } = useQuery({
    queryKey: ['adm-form-posts', id],
    queryFn: async () => (await supabase.from('posts').select('id,title,type,slug').eq('form_id', id!)).data || [],
  })
  const { data: count } = useQuery({
    queryKey: ['adm-form-count', id],
    queryFn: async () => (await supabase.from('form_responses').select('id', { count: 'exact', head: true }).eq('form_id', id!)).count || 0,
  })

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault() }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const patch = (p: Partial<Form>) => { setForm((f) => (f ? { ...f, ...p } : f)); setDirty(true) }
  const setS = <K extends keyof FormSettings>(k: K, v: FormSettings[K]) => patch({ settings: { ...form!.settings, [k]: v } })
  const fields = form?.fields || []
  const setFields = (fs: FormField[]) => patch({ fields: fs })
  const selected = useMemo(() => fields.find((f) => f.id === sel) || null, [fields, sel])

  const add = (type: FieldType) => {
    const f = newField(type)
    const i = sel ? fields.findIndex((x) => x.id === sel) : -1
    const next = [...fields]
    next.splice(i >= 0 ? i + 1 : next.length, 0, f)
    setFields(next)
    setSel(f.id)
    setTimeout(() => document.getElementById(`card-${f.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80)
  }
  const dup = (f: FormField) => {
    const c = { ...structuredClone(f), id: uid('q') }
    const i = fields.findIndex((x) => x.id === f.id)
    const next = [...fields]
    next.splice(i + 1, 0, c)
    setFields(next)
    setSel(c.id)
  }
  const del = (f: FormField) => {
    setFields(fields.filter((x) => x.id !== f.id).map((x) => (x.condition?.field === f.id ? { ...x, condition: null } : x)))
    if (sel === f.id) setSel(null)
  }
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return
    const a = fields.findIndex((f) => f.id === e.active.id)
    const b = fields.findIndex((f) => f.id === e.over!.id)
    setFields(arrayMove(fields, a, b))
  }

  const save = async () => {
    if (!form) return
    if (!/^[a-z0-9][a-z0-9-]{1,80}$/.test(form.slug)) return toast.error(t('admin.errSlug'))
    setSaving(true)
    const { error } = await supabase.from('forms').update({
      slug: form.slug, title: form.title, description: form.description, cover_url: form.cover_url, fields: form.fields, settings: form.settings, is_active: form.is_active,
    }).eq('id', form.id)
    setSaving(false)
    if (error) return toast.error(error.code === '23505' ? t('admin.errSlugTaken') : error.message)
    setDirty(false)
    toast.success(t('admin.saved'))
    qc.invalidateQueries({ queryKey: ['adm-forms'] })
    qc.invalidateQueries({ queryKey: ['form'] })
    qc.invalidateQueries({ queryKey: ['form-id'] })
  }

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save() } }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const saveTemplate = async () => {
    if (!form) return
    const ok = await confirm({ title: t('admin.saveAsTemplate'), text: t('admin.saveAsTemplateText') })
    if (!ok) return
    const { error } = await supabase.from('form_templates').insert({ name: form.title, description: form.description, fields: form.fields, settings: form.settings, icon: 'layers' })
    if (error) return toast.error(error.message)
    qc.invalidateQueries({ queryKey: ['templates'] })
    toast.success(t('admin.templateSaved'))
  }

  if (isLoading || !form) return <div className="space-y-4"><Skeleton className="h-12 w-72" /><Skeleton className="h-[70vh]" /></div>

  const url = siteUrl(`f/${form.slug}`)
  const groups = ['basic', 'choice', 'advanced', 'layout'] as const

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <Link to="/admin/forms" className="mb-1 inline-flex items-center gap-1 text-sm font-bold text-navy-400 hover:text-navy-700"><ArrowRight className="size-4 ltr:rotate-180" />{t('admin.nav.forms')}</Link>
          <h1 className="truncate text-2xl font-black text-navy-800">{loc(form.title, lang) || t('admin.b.untitled')}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Toggle checked={form.is_active} onChange={(v) => patch({ is_active: v })} label={form.is_active ? t('admin.active') : t('admin.inactive')} />
          <Link to={`/admin/forms/${form.id}/responses`} className="btn-ghost text-navy-700"><Users className="size-4" />{t('admin.responses')} <span className="font-latin">({count ?? 0})</span></Link>
          <button onClick={saveTemplate} className="btn-ghost text-navy-700" title={t('admin.saveAsTemplate')}><BookmarkPlus className="size-4" /><span className="hidden xl:inline">{t('admin.saveAsTemplate')}</span></button>
          <button onClick={save} disabled={saving} className="btn-gold">{saving ? <Spinner /> : <Save className="size-4" />}{t('admin.save')}{dirty && <span className="size-2 rounded-full bg-rose-500" />}</button>
        </div>
      </div>

      <div className="mb-6">
        <Tabs<Tab> value={tab} onChange={setTab} items={[
          { id: 'build', label: t('admin.b.tabBuild'), icon: <Hammer className="size-4" /> },
          { id: 'settings', label: t('admin.b.tabSettings'), icon: <Settings2 className="size-4" /> },
          { id: 'preview', label: t('admin.b.tabPreview'), icon: <Eye className="size-4" /> },
          { id: 'share', label: t('admin.b.tabShare'), icon: <Share2 className="size-4" /> },
        ]} />
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {tab === 'build' && (
            <div className="grid gap-6 lg:grid-cols-[220px_1fr] xl:grid-cols-[220px_1fr_380px]">
              <aside className="lg:sticky lg:top-24 lg:self-start">
                <div className="card scrollbar-thin max-h-[calc(100vh-8rem)] overflow-y-auto p-3">
                  {groups.map((g) => (
                    <div key={g} className="mb-3">
                      <div className="px-2 py-1.5 text-[11px] font-black tracking-wide text-navy-400 uppercase">{t(`admin.b.group.${g}`)}</div>
                      <div className="grid grid-cols-2 gap-1 lg:grid-cols-1">
                        {FIELD_TYPES.filter((m) => m.group === g).map((m) => (
                          <motion.button whileTap={{ scale: 0.95 }} key={m.type} onClick={() => add(m.type)} className="flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-start text-sm font-bold text-navy-700 transition hover:bg-gold-50 hover:text-navy-900">
                            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-navy-50 text-navy-600"><m.icon className="size-4" /></span>
                            {t(`fieldTypes.${m.type}`)}
                          </motion.button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </aside>

              <div className="min-w-0">
                <div className="card mb-4 overflow-hidden">
                  <div className="h-2 bg-gradient-to-r from-navy-700 via-navy-600 to-gold-400" />
                  <div className="p-5">
                    <div className="text-xl font-black text-navy-800">{loc(form.title, lang)}</div>
                    {loc(form.description, lang) && <p className="mt-1 text-sm text-navy-500">{loc(form.description, lang)}</p>}
                    <button onClick={() => setTab('settings')} className="mt-2 text-xs font-bold text-gold-700 hover:underline">{t('admin.b.editTitle')}</button>
                  </div>
                </div>
                {fields.length === 0 ? (
                  <EmptyState title={t('admin.b.emptyTitle')} text={t('admin.b.emptyText')} icon={<Plus className="size-7" />} />
                ) : (
                  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
                    <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
                      <div className="space-y-2.5">
                        {fields.map((f) => (
                          <div key={f.id} id={`card-${f.id}`}>
                            <FieldCard f={f} i={fields.filter(isInput).indexOf(f)} fields={fields} selected={sel === f.id} onSelect={() => setSel(f.id)} onDup={() => dup(f)} onDel={() => del(f)} />
                          </div>
                        ))}
                      </div>
                    </SortableContext>
                  </DndContext>
                )}
              </div>

              <aside className="lg:col-span-2 xl:col-span-1 xl:sticky xl:top-24 xl:self-start">
                <div className="card scrollbar-thin max-h-[calc(100vh-8rem)] overflow-y-auto p-5">
                  <AnimatePresence mode="wait">
                    {selected ? (
                      <motion.div key={selected.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
                        <FieldInspector field={selected} fields={fields} onChange={(nf) => setFields(fields.map((x) => (x.id === nf.id ? nf : x)))} onDelete={() => del(selected)} />
                      </motion.div>
                    ) : (
                      <motion.div key="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-16 text-center">
                        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gold-100 text-gold-700"><Settings2 className="size-6" /></div>
                        <p className="mt-4 font-bold text-navy-600">{t('admin.b.selectField')}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </aside>
            </div>
          )}

          {tab === 'settings' && (
            <div className="grid gap-6 xl:grid-cols-2">
              <Panel title={t('admin.b.general')}>
                <div className="space-y-5">
                  <I18nField label={t('admin.f.title')} required value={form.title} onChange={(v) => patch({ title: v })} />
                  <I18nField label={t('admin.b.description')} multiline value={form.description} onChange={(v) => patch({ description: v })} />
                  <Field label={t('admin.f.slug')} hint={t('admin.b.slugHint')}>
                    <div className="flex items-center overflow-hidden rounded-2xl border border-navy-100 bg-white focus-within:border-gold-400" dir="ltr">
                      <span className="bg-navy-50 px-3 py-3 font-latin text-sm text-navy-400">/f/</span>
                      <input className="flex-1 px-3 py-3 font-latin outline-none" value={form.slug} onChange={(e) => patch({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} />
                    </div>
                  </Field>
                  <Field label={t('admin.b.theme')}>
                    <div className="grid grid-cols-3 gap-2">
                      {(['navy', 'gold', 'light'] as const).map((th) => (
                        <button key={th} type="button" onClick={() => setS('theme', th)} className={cn('rounded-2xl border-2 p-2 transition', (form.settings.theme || 'navy') === th ? 'border-gold-400' : 'border-navy-100')}>
                          <div className={cn('h-10 rounded-xl', th === 'navy' ? 'bg-navy-800' : th === 'gold' ? 'bg-gold-400' : 'bg-navy-50')} />
                          <div className="mt-1.5 text-xs font-bold text-navy-600">{t(`admin.b.themes.${th}`)}</div>
                        </button>
                      ))}
                    </div>
                  </Field>
                  <ImageInput label={t('admin.b.cover')} value={form.cover_url} onChange={(v) => patch({ cover_url: v })} folder="forms" aspect="aspect-[3/1]" />
                </div>
              </Panel>
              <div className="space-y-6">
                <Panel title={t('admin.b.availability')}>
                  <div className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label={t('admin.b.opensAt')}><input type="datetime-local" className="input" value={toLocalInput(form.settings.opens_at)} onChange={(e) => setS('opens_at', fromLocalInput(e.target.value))} /></Field>
                      <Field label={t('admin.b.closesAt')}><input type="datetime-local" className="input" value={toLocalInput(form.settings.closes_at)} onChange={(e) => setS('closes_at', fromLocalInput(e.target.value))} /></Field>
                    </div>
                    <Field label={t('admin.b.maxResponses')} hint={t('admin.b.maxHint')}>
                      <input type="number" min={0} className="input" value={form.settings.max_responses ?? ''} onChange={(e) => setS('max_responses', e.target.value ? Number(e.target.value) : null)} />
                    </Field>
                    <div className="space-y-3 rounded-2xl bg-navy-50/60 p-4">
                      <Toggle checked={!!form.settings.waitlist} onChange={(v) => setS('waitlist', v)} label={t('admin.b.waitlist')} />
                      <Toggle checked={!!form.settings.show_capacity} onChange={(v) => setS('show_capacity', v)} label={t('admin.b.showCapacity')} />
                      <Toggle checked={!!form.settings.one_per_email} onChange={(v) => setS('one_per_email', v)} label={t('admin.b.onePerEmail')} />
                      <Toggle checked={form.settings.show_progress ?? true} onChange={(v) => setS('show_progress', v)} label={t('admin.b.showProgress')} />
                    </div>
                  </div>
                </Panel>
                <Panel title={t('admin.b.afterSubmit')}>
                  <div className="space-y-4">
                    <I18nField label={t('admin.b.submitLabel')} value={form.settings.submit_label} onChange={(v) => setS('submit_label', v)} placeholder={t('form.submit')} />
                    <I18nField label={t('admin.b.successMessage')} multiline value={form.settings.success_message} onChange={(v) => setS('success_message', v)} placeholder={t('form.successText')} />
                    <I18nField label={t('admin.b.closedMessage')} multiline value={form.settings.closed_message} onChange={(v) => setS('closed_message', v)} placeholder={t('form.closedText')} />
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label={t('admin.b.refPrefix')} hint="ODKK-3F9A1C"><input className="input font-latin uppercase" dir="ltr" maxLength={6} value={form.settings.ref_prefix || ''} onChange={(e) => setS('ref_prefix', e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase())} /></Field>
                      <Field label={t('admin.b.redirect')}><input className="input font-latin" dir="ltr" value={form.settings.redirect_url || ''} onChange={(e) => setS('redirect_url', e.target.value)} placeholder="https://" /></Field>
                    </div>
                  </div>
                </Panel>
              </div>
            </div>
          )}

          {tab === 'preview' && (
            <div>
              <div className="mb-4 flex justify-center gap-2">
                {(['desktop', 'mobile'] as const).map((d) => (
                  <button key={d} onClick={() => setDevice(d)} className={cn('btn btn-sm', device === d ? 'bg-navy-700 text-white' : 'bg-white text-navy-600 ring-1 ring-navy-100')}>
                    {d === 'desktop' ? <Monitor className="size-4" /> : <Smartphone className="size-4" />}{t(`admin.b.${d}`)}
                  </button>
                ))}
              </div>
              <motion.div layout className={cn('mx-auto overflow-hidden rounded-[2rem] bg-cream shadow-2xl ring-1 ring-navy-100', device === 'mobile' ? 'max-w-[400px]' : 'max-w-3xl')}>
                <div className="relative bg-navy-800 px-6 py-10 text-center text-white">
                  <div className="absolute inset-0 bg-stripes opacity-60" />
                  <h2 className="relative text-2xl font-black">{loc(form.title, lang)}</h2>
                  {loc(form.description, lang) && <p className="relative mt-2 text-sm text-navy-100">{loc(form.description, lang)}</p>}
                </div>
                <div className="p-6 sm:p-8">
                  <div className="mb-6 rounded-2xl bg-gold-50 px-4 py-2 text-center text-xs font-bold text-gold-700">{t('admin.b.previewNote')}</div>
                  <FormRunner key={JSON.stringify(form.fields).length} form={form} preview />
                </div>
              </motion.div>
            </div>
          )}

          {tab === 'share' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <Panel title={t('admin.b.link')}>
                <div className="flex items-center gap-2 rounded-2xl bg-navy-50 p-2" dir="ltr">
                  <input readOnly value={url} className="flex-1 bg-transparent px-2 font-latin text-sm text-navy-700 outline-none" />
                  <button onClick={() => { navigator.clipboard.writeText(url); toast.success(t('common.linkCopied')) }} className="btn-navy btn-sm"><Copy className="size-4" />{t('common.copy')}</button>
                </div>
                {dirty && <p className="mt-2 text-xs font-bold text-rose-600">{t('admin.b.saveFirst')}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <a href={url} target="_blank" rel="noreferrer" className="btn-ghost btn-sm text-navy-700"><Eye className="size-4" />{t('admin.view')}</a>
                  <button onClick={() => setQr(true)} className="btn-ghost btn-sm text-navy-700"><QrCode className="size-4" />{t('admin.qr')}</button>
                  <a href={`https://wa.me/?text=${encodeURIComponent(`${loc(form.title, lang)}\n${url}`)}`} target="_blank" rel="noreferrer" className="btn-ghost btn-sm text-navy-700"><Share2 className="size-4" />WhatsApp</a>
                </div>
                <div className="mt-6">
                  <label className="label flex items-center gap-2"><Code2 className="size-4" />{t('admin.b.embed')}</label>
                  <textarea readOnly className="input font-latin text-xs" rows={3} dir="ltr" value={`<iframe src="${url}" width="100%" height="900" style="border:0;border-radius:16px"></iframe>`} onFocus={(e) => e.target.select()} />
                </div>
              </Panel>
              <Panel title={t('admin.b.linkedPosts')}>
                {linked?.length ? (
                  <ul className="space-y-2">
                    {linked.map((p) => (
                      <li key={p.id} className="flex items-center justify-between rounded-2xl bg-navy-50/60 p-3">
                        <span className="font-bold text-navy-800">{loc(p.title, lang)}</span>
                        <Link to={`/admin/posts/${p.id}`} className="text-sm font-bold text-gold-700 hover:underline">{t('admin.edit')}</Link>
                      </li>
                    ))}
                  </ul>
                ) : <p className="text-sm text-navy-400">{t('admin.b.noLinked')}</p>}
                <p className="mt-4 text-xs text-navy-400">{t('admin.b.linkHint')}</p>
                <button onClick={() => nav('/admin/posts/new/event')} className="btn-navy btn-sm mt-4"><Plus className="size-4" />{t('admin.new.event')}</button>
              </Panel>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
      <QrModal open={qr} onClose={() => setQr(false)} url={url} name={form.slug} />
    </div>
  )
}
