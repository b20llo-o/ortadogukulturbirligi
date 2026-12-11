import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  ArrowRight, BarChart3, CheckCircle2, ChevronLeft, ChevronRight, Download, FileText, List, Printer, Radio, ScanLine, Search, Star,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { signedUploadUrl } from '../lib/storage'
import type { Form, FormField, FormResponse, Lang, ResponseStatus } from '../lib/types'
import { cn, downloadFile, fmtDate, loc } from '../lib/utils'
import { EmptyState, Modal, Skeleton } from '../components/ui'
import { formatAnswer, isInput, isEmpty } from '../forms/logic'
import { PageTitle, Panel, StatusBadge, Tabs, useConfirm } from './kit'

const STATUSES: ResponseStatus[] = ['new', 'accepted', 'waitlist', 'attended', 'rejected', 'cancelled']
const COLORS = ['#1A3263', '#FFC570', '#4f67a0', '#f5ad45', '#8296c2', '#b96c17', '#c6ccd8', '#233d74']
const YES_NO = [{ ar: 'نعم', tr: 'Evet', en: 'Yes' }, { ar: 'لا', tr: 'Hayır', en: 'No' }]

function Answer({ f, r, lang }: { f: FormField; r: FormResponse; lang: Lang }) {
  const { t } = useLang()
  const v = r.data[f.id]
  if (isEmpty(v)) return <span className="text-navy-300">—</span>
  if (f.type === 'signature' && typeof v === 'string') return <img src={v} alt="signature" className="h-24 rounded-xl bg-white ring-1 ring-navy-100" />
  if (f.type === 'file') {
    return (
      <div className="flex flex-wrap gap-2">
        {(v as { path: string; name: string }[]).map((file) => (
          <button key={file.path} onClick={async () => { try { window.open(await signedUploadUrl(file.path), '_blank') } catch (e) { toast.error((e as Error).message) } }} className="flex items-center gap-2 rounded-xl bg-navy-50 px-3 py-2 text-sm font-bold text-navy-700 hover:bg-gold-100">
            <FileText className="size-4 text-gold-600" />{file.name}
          </button>
        ))}
      </div>
    )
  }
  if (f.type === 'email') return <a href={`mailto:${v}`} className="font-latin text-navy-700 hover:underline" dir="ltr">{String(v)}</a>
  if (f.type === 'phone') return <span className="flex flex-wrap gap-3"><a href={`tel:${String(v).replace(/\s/g, '')}`} className="font-latin" dir="ltr">{String(v)}</a><a href={`https://wa.me/${String(v).replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="text-xs font-bold text-emerald-600 hover:underline">WhatsApp</a></span>
  if (f.type === 'rating') return <span className="flex gap-0.5">{Array.from({ length: f.ratingMax || 5 }, (_, i) => <Star key={i} className={cn('size-4', i < Number(v) ? 'fill-gold-400 text-gold-500' : 'text-navy-200')} />)}</span>
  if (f.type === 'consent') return <span className="flex items-center gap-1 font-bold text-emerald-600"><CheckCircle2 className="size-4" />{t('admin.agreed')}</span>
  return <span className="whitespace-pre-wrap">{formatAnswer(f, r.data, lang, YES_NO)}</span>
}

function Summary({ form, rows }: { form: Form; rows: FormResponse[] }) {
  const { t, lang } = useLang()
  const inputs = form.fields.filter(isInput)
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Panel title={t('admin.r.byStatus')}>
        <div className="h-64" dir="ltr">
          <ResponsiveContainer>
            <PieChart>
              <Pie data={STATUSES.map((s) => ({ name: t(`status.${s}`), value: rows.filter((r) => r.status === s).length })).filter((x) => x.value)} dataKey="value" innerRadius={55} outerRadius={95} paddingAngle={3}>
                {STATUSES.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, fontFamily: 'inherit' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      {inputs.map((f) => {
        const answered = rows.filter((r) => !isEmpty(r.data[f.id]))
        let body: React.ReactNode = null
        if (['radio', 'select', 'checkbox', 'yesno', 'country'].includes(f.type)) {
          const counts = new Map<string, number>()
          for (const r of answered) {
            const v = r.data[f.id]
            const ids = Array.isArray(v) ? (v as string[]) : [String(v)]
            for (const id of ids) {
              const label = f.type === 'yesno' ? loc(YES_NO[id === 'yes' ? 0 : 1], lang) : formatAnswer({ ...f, type: f.type === 'checkbox' ? 'radio' : f.type }, { [f.id]: id, [`${f.id}__other`]: r.data[`${f.id}__other`] }, lang)
              counts.set(label, (counts.get(label) || 0) + 1)
            }
          }
          const data = [...counts.entries()].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 12)
          body = (
            <div style={{ height: Math.max(140, data.length * 38) }} dir="ltr">
              <ResponsiveContainer>
                <BarChart data={data} layout="vertical" margin={{ left: 10, right: 30 }}>
                  <XAxis type="number" hide allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={150} tick={{ fontSize: 12, fill: '#1a3263' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: '#eef1f8' }} contentStyle={{ borderRadius: 12, fontFamily: 'inherit' }} />
                  <Bar dataKey="value" radius={[0, 8, 8, 0]} label={{ position: 'right', fontSize: 12, fill: '#1a3263' }}>
                    {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )
        } else if (f.type === 'rating' || f.type === 'scale' || f.type === 'number') {
          const nums = answered.map((r) => Number(r.data[f.id])).filter((n) => !Number.isNaN(n))
          const avg = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0
          const dist = new Map<number, number>()
          nums.forEach((n) => dist.set(n, (dist.get(n) || 0) + 1))
          const data = [...dist.entries()].sort((a, b) => a[0] - b[0]).map(([k, v]) => ({ name: String(k), value: v }))
          body = (
            <div className="flex items-center gap-6">
              <div className="text-center">
                <div className="font-latin text-5xl font-black text-navy-800">{avg.toFixed(1)}</div>
                <div className="text-xs font-bold text-navy-400">{t('admin.r.average')}</div>
              </div>
              <div className="h-36 flex-1" dir="ltr">
                <ResponsiveContainer>
                  <BarChart data={data}><XAxis dataKey="name" tickLine={false} axisLine={false} /><Tooltip contentStyle={{ borderRadius: 12 }} /><Bar dataKey="value" fill="#FFC570" radius={[8, 8, 0, 0]} /></BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )
        } else if (f.type === 'matrix') {
          body = (
            <table className="w-full text-sm">
              <thead><tr><th />{f.options?.map((o) => <th key={o.id} className="p-2 text-center text-xs text-navy-500">{loc(o.label, lang)}</th>)}</tr></thead>
              <tbody>
                {f.rows?.map((row) => (
                  <tr key={row.id} className="border-t border-navy-50">
                    <td className="p-2 font-bold">{loc(row.label, lang)}</td>
                    {f.options?.map((o) => {
                      const n = answered.filter((r) => (r.data[f.id] as Record<string, string>)?.[row.id] === o.id).length
                      const pct = answered.length ? n / answered.length : 0
                      return <td key={o.id} className="p-2 text-center"><span className="inline-block min-w-10 rounded-lg px-2 py-1 font-latin font-bold" style={{ background: `rgba(255,197,112,${0.15 + pct * 0.85})` }}>{n}</span></td>
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          )
        } else if (['text', 'textarea', 'email', 'url', 'phone', 'date'].includes(f.type)) {
          body = (
            <ul className="scrollbar-thin max-h-56 space-y-2 overflow-y-auto">
              {answered.slice(0, 30).map((r) => <li key={r.id} className="rounded-xl bg-navy-50/60 px-3 py-2 text-sm text-navy-700">{String(r.data[f.id])}</li>)}
            </ul>
          )
        } else return null
        return (
          <Panel key={f.id} title={<span className="text-base">{loc(f.label, lang)}</span>} actions={<span className="chip bg-navy-50 text-navy-500">{answered.length} {t('admin.r.answers')}</span>}>
            {answered.length ? body : <p className="py-6 text-center text-sm text-navy-400">{t('admin.r.noAnswers')}</p>}
          </Panel>
        )
      })}
    </div>
  )
}

export default function Responses() {
  const { id } = useParams()
  const { t, lang } = useLang()
  const qc = useQueryClient()
  const confirm = useConfirm()
  const [sp, setSp] = useSearchParams()
  const [tab, setTab] = useState<'list' | 'summary'>(sp.get('tab') === 'summary' ? 'summary' : 'list')
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<string>('')
  const [starred, setStarred] = useState(false)
  const [picked, setPicked] = useState<Set<string>>(new Set())
  const [open, setOpen] = useState<string | null>(sp.get('r'))
  const [checkin, setCheckin] = useState('')
  const [live, setLive] = useState(false)

  const { data: form } = useQuery({
    queryKey: ['adm-form', id],
    queryFn: async () => (await supabase.from('forms').select('*').eq('id', id!).single()).data as Form,
  })
  const { data: rows, isLoading, refetch } = useQuery({
    queryKey: ['adm-responses', id],
    queryFn: async () => {
      const all: FormResponse[] = []
      for (let from = 0; ; from += 1000) {
        const { data, error } = await supabase.from('form_responses').select('*').eq('form_id', id!).order('created_at', { ascending: false }).range(from, from + 999)
        if (error) throw error
        all.push(...(data as FormResponse[]))
        if (!data || data.length < 1000) break
      }
      return all
    },
  })

  // live updates
  useEffect(() => {
    const ch = supabase
      .channel(`responses-${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'form_responses', filter: `form_id=eq.${id}` }, (p) => {
        refetch()
        if (p.eventType === 'INSERT') toast.info(t('admin.r.newResponse'))
      })
      .subscribe((s) => setLive(s === 'SUBSCRIBED'))
    return () => { supabase.removeChannel(ch) }
  }, [id, refetch, t])

  const inputs = useMemo(() => (form?.fields || []).filter(isInput), [form])
  const cols = useMemo(() => inputs.filter((f) => !['file', 'signature', 'matrix', 'consent', 'textarea', 'ranking'].includes(f.type)).slice(0, 4), [inputs])

  const list = useMemo(() => {
    let l = rows || []
    if (status) l = l.filter((r) => r.status === status)
    if (starred) l = l.filter((r) => r.starred)
    const s = q.trim().toLowerCase()
    if (s) l = l.filter((r) => `${r.ref_code} ${r.email || ''} ${inputs.map((f) => formatAnswer(f, r.data, lang)).join(' ')}`.toLowerCase().includes(s))
    return l
  }, [rows, status, starred, q, inputs, lang])

  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s, (rows || []).filter((r) => r.status === s).length])), [rows])

  const updateRows = async (ids: string[], patch: Partial<FormResponse>) => {
    const { error } = await supabase.from('form_responses').update(patch).in('id', ids)
    if (error) return toast.error(error.message)
    qc.setQueryData<FormResponse[]>(['adm-responses', id], (old) => old?.map((r) => (ids.includes(r.id) ? { ...r, ...patch } : r)))
  }
  const removeRows = async (ids: string[]) => {
    if (!(await confirm({ title: t('admin.r.deleteTitle', { n: ids.length }), danger: true, confirmLabel: t('admin.delete') }))) return
    const { error } = await supabase.from('form_responses').delete().in('id', ids)
    if (error) return toast.error(error.message)
    setPicked(new Set())
    setOpen(null)
    refetch()
    toast.success(t('admin.deleted'))
  }

  const doCheckin = async (e: React.FormEvent) => {
    e.preventDefault()
    const code = checkin.trim().toUpperCase()
    if (!code) return
    const r = rows?.find((x) => x.ref_code.toUpperCase() === code || x.ref_code.toUpperCase().endsWith(code))
    if (!r) return toast.error(t('admin.r.notFound'))
    if (r.status === 'attended') toast.info(t('admin.r.already'))
    else {
      await updateRows([r.id], { status: 'attended' })
      toast.success(`${t('admin.r.checkedIn')} — ${r.ref_code}`)
    }
    setCheckin('')
    setOpen(r.id)
  }

  const exportCsv = () => {
    if (!form || !rows) return
    const esc = (s: string) => `"${s.replace(/"/g, '""')}"`
    const head = [t('admin.ref'), t('admin.date'), t('admin.status'), t('admin.email'), ...inputs.map((f) => loc(f.label, lang) || f.id), t('admin.r.notes')]
    const lines = list.map((r) => [
      r.ref_code, new Date(r.created_at).toLocaleString(), t(`status.${r.status}`), r.email || '',
      ...inputs.map((f) => (f.type === 'signature' ? (r.data[f.id] ? '✓' : '') : formatAnswer(f, r.data, lang, YES_NO))), r.notes || '',
    ])
    const csv = '﻿' + [head, ...lines].map((row) => row.map((c) => esc(String(c))).join(',')).join('\r\n')
    downloadFile(`${form.slug}-${new Date().toISOString().slice(0, 10)}.csv`, csv, 'text/csv;charset=utf-8')
  }

  if (!form) return <div className="space-y-4"><Skeleton className="h-12 w-72" /><Skeleton className="h-[60vh]" /></div>

  const current = rows?.find((r) => r.id === open) || null
  const idx = current ? list.findIndex((r) => r.id === current.id) : -1
  const allPicked = list.length > 0 && list.every((r) => picked.has(r.id))

  return (
    <div>
      <Link to="/admin/forms" className="mb-2 inline-flex items-center gap-1 text-sm font-bold text-navy-400 hover:text-navy-700 no-print"><ArrowRight className="size-4 ltr:rotate-180" />{t('admin.nav.forms')}</Link>
      <PageTitle
        title={loc(form.title, lang)}
        subtitle={t('admin.r.subtitle', { n: rows?.length ?? 0 })}
        actions={
          <div className="no-print flex flex-wrap gap-2">
            <span className={cn('chip self-center', live ? 'bg-emerald-100 text-emerald-700' : 'bg-navy-100 text-navy-400')}><Radio className={cn('size-3.5', live && 'animate-pulse')} />{t('admin.r.live')}</span>
            <Link to={`/admin/forms/${form.id}`} className="btn-ghost text-navy-700">{t('admin.editForm')}</Link>
            <button onClick={() => window.print()} className="btn-ghost text-navy-700"><Printer className="size-4" /></button>
            <button onClick={exportCsv} className="btn-gold"><Download className="size-4" />{t('admin.r.export')}</button>
          </div>
        }
      />

      <div className="no-print mb-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {STATUSES.map((s) => (
          <button key={s} onClick={() => setStatus(status === s ? '' : s)} className={cn('card p-3 text-start transition', status === s && 'ring-2 ring-gold-400')}>
            <div className="font-latin text-2xl font-black text-navy-800">{counts[s] || 0}</div>
            <StatusBadge status={s} />
          </button>
        ))}
      </div>

      <div className="no-print mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={tab} onChange={(v) => { setTab(v); setSp(v === 'summary' ? { tab: 'summary' } : {}, { replace: true }) }} items={[
          { id: 'list', label: t('admin.r.list'), icon: <List className="size-4" /> },
          { id: 'summary', label: t('admin.summary'), icon: <BarChart3 className="size-4" /> },
        ]} />
        <form onSubmit={doCheckin} className="flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-navy-900/5">
          <ScanLine className="ms-2 size-5 text-gold-600" />
          <input value={checkin} onChange={(e) => setCheckin(e.target.value)} placeholder={t('admin.r.checkinPh')} className="w-44 bg-transparent px-1 font-latin text-sm font-bold uppercase outline-none placeholder:font-sans placeholder:normal-case" dir="ltr" />
          <button className="btn-navy btn-sm">{t('admin.r.checkin')}</button>
        </form>
      </div>

      {tab === 'summary' ? (
        rows?.length ? <Summary form={form} rows={rows} /> : <EmptyState title={t('admin.noResponses')} />
      ) : (
        <>
          <div className="no-print mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-navy-300" />
              <input className="input ps-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('admin.r.search')} />
            </div>
            <button onClick={() => setStarred((s) => !s)} className={cn('btn', starred ? 'bg-gold-400 text-navy-900' : 'bg-white text-navy-600 ring-1 ring-navy-100')}><Star className={cn('size-4', starred && 'fill-navy-900')} />{t('admin.r.starred')}</button>
          </div>

          <AnimatePresence>
            {picked.size > 0 && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="no-print sticky top-20 z-20 mb-4 flex flex-wrap items-center gap-2 rounded-2xl bg-navy-800 p-3 text-white shadow-xl">
                <span className="px-2 font-bold">{t('admin.r.selected', { n: picked.size })}</span>
                <select onChange={(e) => { if (e.target.value) { updateRows([...picked], { status: e.target.value as ResponseStatus }); e.target.value = '' } }} className="rounded-xl bg-white/10 px-3 py-2 text-sm font-bold outline-none" defaultValue="">
                  <option value="" className="text-navy-800">{t('admin.r.setStatus')}</option>
                  {STATUSES.map((s) => <option key={s} value={s} className="text-navy-800">{t(`status.${s}`)}</option>)}
                </select>
                <button onClick={() => removeRows([...picked])} className="btn btn-sm bg-rose-500 text-white"><Trash2 className="size-4" />{t('admin.delete')}</button>
                <button onClick={() => setPicked(new Set())} className="btn btn-sm bg-white/10">{t('admin.cancel')}</button>
              </motion.div>
            )}
          </AnimatePresence>

          {isLoading ? <Skeleton className="h-96" /> : !list.length ? (
            <EmptyState title={t('admin.noResponses')} text={t('admin.r.emptyText')} />
          ) : (
            <div className="card scrollbar-thin overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-navy-50/70 text-xs text-navy-500">
                  <tr>
                    <th className="no-print w-10 p-3"><input type="checkbox" checked={allPicked} onChange={() => setPicked(allPicked ? new Set() : new Set(list.map((r) => r.id)))} className="size-4 accent-navy-700" /></th>
                    <th className="no-print w-8" />
                    <th className="p-3 text-start">{t('admin.ref')}</th>
                    {cols.map((f) => <th key={f.id} className="max-w-48 truncate p-3 text-start">{loc(f.label, lang)}</th>)}
                    <th className="p-3 text-start">{t('admin.status')}</th>
                    <th className="p-3 text-start">{t('admin.date')}</th>
                  </tr>
                </thead>
                <tbody>
                  {list.map((r) => (
                    <tr key={r.id} onClick={() => setOpen(r.id)} className={cn('cursor-pointer border-t border-navy-50 transition hover:bg-gold-50/40', picked.has(r.id) && 'bg-gold-50/60', r.status === 'new' && 'font-bold')}>
                      <td className="no-print p-3" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" checked={picked.has(r.id)} onChange={() => setPicked((s) => { const n = new Set(s); if (n.has(r.id)) n.delete(r.id); else n.add(r.id); return n })} className="size-4 accent-navy-700" />
                      </td>
                      <td className="no-print" onClick={(e) => { e.stopPropagation(); updateRows([r.id], { starred: !r.starred }) }}>
                        <Star className={cn('size-4', r.starred ? 'fill-gold-400 text-gold-500' : 'text-navy-200 hover:text-gold-400')} />
                      </td>
                      <td className="p-3 font-latin font-black text-navy-700" dir="ltr">{r.ref_code}</td>
                      {cols.map((f) => <td key={f.id} className="max-w-56 truncate p-3 text-navy-700">{formatAnswer(f, r.data, lang, YES_NO) || '—'}</td>)}
                      <td className="p-3"><StatusBadge status={r.status} /></td>
                      <td className="p-3 whitespace-nowrap text-navy-400">{fmtDate(r.created_at, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      <Modal
        open={!!current}
        onClose={() => { setOpen(null); setSp({}, { replace: true }) }}
        wide
        title={current && <span className="flex items-center gap-3"><span className="font-latin" dir="ltr">{current.ref_code}</span><StatusBadge status={current.status} /></span>}
        footer={current && (
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            <div className="flex gap-1">
              <button disabled={idx <= 0} onClick={() => setOpen(list[idx - 1]?.id)} className="btn-ghost btn-sm text-navy-600"><ChevronRight className="size-4 ltr:rotate-180" /></button>
              <button disabled={idx < 0 || idx >= list.length - 1} onClick={() => setOpen(list[idx + 1]?.id)} className="btn-ghost btn-sm text-navy-600"><ChevronLeft className="size-4 ltr:rotate-180" /></button>
            </div>
            <button onClick={() => removeRows([current.id])} className="btn btn-sm bg-rose-50 text-rose-600 hover:bg-rose-100"><Trash2 className="size-4" />{t('admin.delete')}</button>
          </div>
        )}
      >
        {current && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {STATUSES.map((s) => (
                <button key={s} onClick={() => updateRows([current.id], { status: s })} className={cn('btn btn-sm', current.status === s ? 'bg-navy-700 text-white' : 'bg-navy-50 text-navy-600 hover:bg-navy-100')}>{t(`status.${s}`)}</button>
              ))}
              <button onClick={() => updateRows([current.id], { starred: !current.starred })} className={cn('btn btn-sm', current.starred ? 'bg-gold-400 text-navy-900' : 'bg-navy-50 text-navy-600')}><Star className={cn('size-4', current.starred && 'fill-navy-900')} /></button>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-bold text-navy-400">
              <span>{fmtDate(current.created_at, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
              {current.lang && <span className="uppercase">{t('admin.r.filledIn')}: {current.lang}</span>}
            </div>
            <dl className="divide-y divide-navy-50 rounded-2xl ring-1 ring-navy-100">
              {inputs.map((f) => (
                <div key={f.id} className="grid gap-1 p-4 sm:grid-cols-[200px_1fr] sm:gap-4">
                  <dt className="text-sm font-bold text-navy-500">{loc(f.label, lang) || t(`fieldTypes.${f.type}`)}</dt>
                  <dd className="font-semibold text-navy-800"><Answer f={f} r={current} lang={lang} /></dd>
                </div>
              ))}
            </dl>
            <div>
              <label className="label">{t('admin.r.notes')}</label>
              <textarea key={current.id} className="input" rows={3} defaultValue={current.notes || ''} onBlur={(e) => { if (e.target.value !== (current.notes || '')) updateRows([current.id], { notes: e.target.value }).then(() => toast.success(t('admin.saved'))) }} placeholder={t('admin.r.notesPh')} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
