import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { QRCodeCanvas } from 'qrcode.react'
import { BarChart3, ClipboardList, Copy, Download, ExternalLink, Pencil, Plus, QrCode, Search, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { Form, FormTemplate } from '../lib/types'
import { cn, fmtDate, loc, siteUrl } from '../lib/utils'
import { EmptyState, Modal, Skeleton, Toggle } from '../components/ui'
import { cloneFields } from '../forms/schema'
import { formState } from '../forms/status'
import { PageTitle, useConfirm } from './kit'
import TemplatePicker from './TemplatePicker'
import { createFormFromTemplate, uniqueFormSlug } from './formsApi'

export function QrModal({ open, onClose, url, name }: { open: boolean; onClose: () => void; url: string; name: string }) {
  const { t } = useLang()
  const download = () => {
    const c = document.getElementById('qr-dl') as HTMLCanvasElement
    const a = document.createElement('a')
    a.href = c.toDataURL('image/png')
    a.download = `${name}-qr.png`
    a.click()
  }
  return (
    <Modal open={open} onClose={onClose} title={t('admin.qr')}>
      <div className="flex flex-col items-center text-center">
        <div className="rounded-3xl bg-white p-5 shadow-xl ring-1 ring-navy-100">
          <QRCodeCanvas id="qr-dl" value={url} size={260} fgColor="#1A3263" level="H" marginSize={2} imageSettings={{ src: `${import.meta.env.BASE_URL}brand/icon-180.png`, height: 54, width: 54, excavate: true }} />
        </div>
        <p className="mt-4 break-all font-latin text-sm text-navy-500" dir="ltr">{url}</p>
        <button onClick={download} className="btn-gold mt-5"><Download className="size-4" />{t('admin.downloadQr')}</button>
      </div>
    </Modal>
  )
}

export default function FormsAdmin() {
  const { t, lang } = useLang()
  const qc = useQueryClient()
  const nav = useNavigate()
  const confirm = useConfirm()
  const [sp, setSp] = useSearchParams()
  const [picker, setPicker] = useState(false)
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const [qr, setQr] = useState<Form | null>(null)

  useEffect(() => {
    if (sp.get('new')) { setPicker(true); setSp({}, { replace: true }) }
  }, [sp, setSp])

  const { data: forms, isLoading } = useQuery({
    queryKey: ['adm-forms'],
    queryFn: async () => {
      const { data, error } = await supabase.from('forms').select('*').order('created_at', { ascending: false })
      if (error) throw error
      return data as Form[]
    },
  })
  const { data: counts } = useQuery({
    queryKey: ['adm-form-counts'],
    queryFn: async () => {
      const { data } = await supabase.rpc('admin_form_counts')
      return Object.fromEntries(((data || []) as { form_id: string; total: number; new_count: number }[]).map((r) => [r.form_id, r]))
    },
  })
  const { data: links } = useQuery({
    queryKey: ['adm-form-links'],
    queryFn: async () => {
      const { data } = await supabase.from('posts').select('id,title,form_id,type').not('form_id', 'is', null)
      return data || []
    },
  })

  const create = async (tpl: FormTemplate) => {
    setBusy(true)
    try {
      const f = await createFormFromTemplate(tpl)
      qc.invalidateQueries({ queryKey: ['adm-forms'] })
      nav(`/admin/forms/${f.id}`)
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const toggle = async (f: Form, v: boolean) => {
    const { error } = await supabase.from('forms').update({ is_active: v }).eq('id', f.id)
    if (error) return toast.error(error.message)
    qc.invalidateQueries({ queryKey: ['adm-forms'] })
  }

  const duplicate = async (f: Form) => {
    const slug = await uniqueFormSlug(`${f.slug}-copy`)
    const { data, error } = await supabase.from('forms').insert({
      slug, title: Object.fromEntries(Object.entries(f.title).map(([k, v]) => [k, `${v} (${t('admin.copy')})`])),
      description: f.description, cover_url: f.cover_url, fields: cloneFields(f.fields), settings: f.settings, is_active: false,
    }).select('id').single()
    if (error) return toast.error(error.message)
    toast.success(t('admin.duplicated'))
    nav(`/admin/forms/${data.id}`)
  }

  const remove = async (f: Form) => {
    const n = counts?.[f.id]?.total || 0
    if (!(await confirm({ title: t('admin.deleteForm'), text: n ? t('admin.deleteFormWarn', { n }) : loc(f.title, lang), danger: true, confirmLabel: t('admin.delete') }))) return
    const { error } = await supabase.from('forms').delete().eq('id', f.id)
    if (error) return toast.error(error.message)
    toast.success(t('admin.deleted'))
    qc.invalidateQueries({ queryKey: ['adm-forms'] })
  }

  const copyLink = async (f: Form) => {
    await navigator.clipboard.writeText(siteUrl(`f/${f.slug}`))
    toast.success(t('common.linkCopied'))
  }

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return (forms || []).filter((f) => !s || [f.title.ar, f.title.tr, f.title.en, f.slug].join(' ').toLowerCase().includes(s))
  }, [forms, q])

  return (
    <div>
      <PageTitle title={t('admin.nav.forms')} subtitle={t('admin.formsSubtitle')} actions={<button onClick={() => setPicker(true)} className="btn-gold"><Plus className="size-4" />{t('admin.newForm')}</button>} />
      <div className="relative mb-6">
        <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-navy-300" />
        <input className="input ps-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.search')} />
      </div>
      {isLoading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-64" />)}</div>
      ) : !list.length ? (
        <EmptyState icon={<ClipboardList className="size-7" />} title={t('admin.emptyForms')} text={t('admin.emptyFormsText')} action={<button onClick={() => setPicker(true)} className="btn-navy"><Plus className="size-4" />{t('admin.newForm')}</button>} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((f, i) => {
            const c = counts?.[f.id]
            const st = formState(f, c ? { count: c.total, max: f.settings.max_responses ?? null } : null)
            const linked = links?.filter((l) => l.form_id === f.id) || []
            const max = f.settings.max_responses
            return (
              <motion.div key={f.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="card group flex flex-col overflow-hidden">
                <div className="relative h-2 bg-navy-50"><div className={cn('h-full', st === 'open' ? 'bg-emerald-500' : st === 'notyet' ? 'bg-sky-400' : st === 'closed' ? 'bg-navy-300' : 'bg-gold-400')} style={{ width: max && c ? `${Math.min(100, (c.total / max) * 100)}%` : '100%' }} /></div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <Link to={`/admin/forms/${f.id}`} className="text-lg leading-snug font-black text-navy-800 hover:text-navy-600">{loc(f.title, lang)}</Link>
                    <Toggle checked={f.is_active} onChange={(v) => toggle(f, v)} />
                  </div>
                  <div className="mt-1 font-latin text-xs text-navy-400" dir="ltr">/f/{f.slug}</div>
                  <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold">
                    <span className={cn('chip', st === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-navy-100 text-navy-500')}>{t(`formState.${st}`)}</span>
                    <span className="chip bg-navy-50 text-navy-600">{t('admin.fieldsCount', { n: f.fields.filter((x) => !['heading', 'paragraph', 'divider', 'pagebreak'].includes(x.type)).length })}</span>
                    {f.settings.closes_at && <span className="chip bg-navy-50 text-navy-600">{t('admin.closes')} {fmtDate(f.settings.closes_at, lang, { day: 'numeric', month: 'short' })}</span>}
                  </div>
                  {linked.length > 0 && <div className="mt-3 truncate text-xs text-navy-400">↳ {linked.map((l) => loc(l.title, lang)).join('، ')}</div>}
                  <Link to={`/admin/forms/${f.id}/responses`} className="mt-5 flex items-center justify-between rounded-2xl bg-navy-50/70 p-4 transition hover:bg-gold-50">
                    <span className="flex items-center gap-2 font-bold text-navy-600"><Users className="size-5 text-gold-600" />{t('admin.responses')}</span>
                    <span className="flex items-center gap-2">
                      {!!c?.new_count && <span className="rounded-full bg-sky-500 px-2 py-0.5 text-xs font-black text-white">+{c.new_count}</span>}
                      <span className="font-latin text-2xl font-black text-navy-800">{c?.total || 0}{max ? <span className="text-sm text-navy-400">/{max}</span> : null}</span>
                    </span>
                  </Link>
                  <div className="mt-4 flex items-center justify-between border-t border-navy-50 pt-4">
                    <div className="flex gap-1">
                      <Link to={`/admin/forms/${f.id}`} title={t('admin.edit')} className="rounded-xl p-2 text-navy-500 hover:bg-navy-50 hover:text-navy-800"><Pencil className="size-[18px]" /></Link>
                      <Link to={`/admin/forms/${f.id}/responses?tab=summary`} title={t('admin.summary')} className="rounded-xl p-2 text-navy-500 hover:bg-navy-50 hover:text-navy-800"><BarChart3 className="size-[18px]" /></Link>
                      <button onClick={() => copyLink(f)} title={t('admin.copyLink')} className="rounded-xl p-2 text-navy-500 hover:bg-navy-50 hover:text-navy-800"><Copy className="size-[18px]" /></button>
                      <button onClick={() => setQr(f)} title={t('admin.qr')} className="rounded-xl p-2 text-navy-500 hover:bg-navy-50 hover:text-navy-800"><QrCode className="size-[18px]" /></button>
                      <a href={siteUrl(`f/${f.slug}`)} target="_blank" rel="noreferrer" title={t('admin.view')} className="rounded-xl p-2 text-navy-500 hover:bg-navy-50 hover:text-navy-800"><ExternalLink className="size-[18px]" /></a>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => duplicate(f)} title={t('admin.duplicate')} className="rounded-xl p-2 text-navy-400 hover:bg-navy-50 hover:text-navy-800"><ClipboardList className="size-[18px]" /></button>
                      <button onClick={() => remove(f)} title={t('admin.delete')} className="rounded-xl p-2 text-navy-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-[18px]" /></button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
      <TemplatePicker open={picker} onClose={() => setPicker(false)} onPick={create} busy={busy} />
      {qr && <QrModal open={!!qr} onClose={() => setQr(null)} url={siteUrl(`f/${qr.slug}`)} name={qr.slug} />}
    </div>
  )
}
