import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import { Check, ChevronLeft, ChevronRight, Copy, Hourglass, Printer, RotateCcw, Send } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import type { Form, FormField } from '../lib/types'
import { supabase } from '../lib/supabase'
import { uploadFormFile } from '../lib/storage'
import { cn, errorKey, loc } from '../lib/utils'
import { Spinner } from '../components/ui'
import { FieldInput } from './FieldInput'
import { isInput, isVisible, paginate, validateField, type Values } from './logic'

interface Props {
  form: Form
  preview?: boolean
  onDone?: () => void
}

const DRAFT_KEY = (id: string) => `odkb-draft-${id}`
const NO_DRAFT = new Set(['file', 'signature'])

export default function FormRunner({ form, preview }: Props) {
  const { t, lang, isRtl } = useLang()
  const tt = (k: string, o?: Record<string, unknown>) => t(k, o as never) as unknown as string
  const fields = form.fields || []
  const pages = useMemo(() => paginate(fields), [fields])
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [values, setValues] = useState<Values>({})
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState('')
  const [result, setResult] = useState<{ ref_code: string; status: string } | null>(null)
  const [restored, setRestored] = useState(false)
  const [honey, setHoney] = useState('')
  const topRef = useRef<HTMLDivElement>(null)

  // restore draft
  useEffect(() => {
    if (preview) return
    try {
      const raw = localStorage.getItem(DRAFT_KEY(form.id))
      if (raw) {
        const d = JSON.parse(raw)
        if (d && typeof d === 'object' && Object.keys(d).length) {
          setValues(d)
          setRestored(true)
        }
      }
    } catch { /* ignore */ }
  }, [form.id, preview])

  // autosave draft (without files / signatures)
  useEffect(() => {
    if (preview || result) return
    const id = setTimeout(() => {
      const keep: Values = {}
      for (const [k, v] of Object.entries(values)) {
        const f = fields.find((x) => x.id === k)
        if (!f || !NO_DRAFT.has(f.type)) keep[k] = v
      }
      if (Object.keys(keep).length) localStorage.setItem(DRAFT_KEY(form.id), JSON.stringify(keep))
    }, 400)
    return () => clearTimeout(id)
  }, [values, preview, result, form.id, fields])

  const setValue = (k: string, v: unknown) => {
    setValues((s) => ({ ...s, [k]: v }))
    setErrors((e) => {
      if (!e[k.replace(/__other$/, '')]) return e
      const n = { ...e }
      delete n[k.replace(/__other$/, '')]
      return n
    })
  }

  const visible = (f: FormField) => isVisible(f, values, fields)
  const inputCount = fields.filter((f) => isInput(f) && visible(f)).length
  const answered = fields.filter((f) => isInput(f) && visible(f) && values[f.id] !== undefined && values[f.id] !== '' && !(Array.isArray(values[f.id]) && !(values[f.id] as unknown[]).length)).length
  const pct = inputCount ? Math.round((answered / inputCount) * 100) : 0

  const validate = (list: FormField[]) => {
    const errs: Record<string, string> = {}
    for (const f of list) {
      if (!visible(f)) continue
      const e = validateField(f, values[f.id], tt, lang, values)
      if (e) errs[f.id] = e
    }
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      document.getElementById(`fld-${first}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return false
    }
    return true
  }

  const go = (d: number) => {
    if (d > 0 && !validate(pages[step])) return
    setDir(d)
    setStep((s) => Math.min(pages.length - 1, Math.max(0, s + d)))
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const submit = async () => {
    if (!validate(fields)) {
      const badPage = pages.findIndex((p) => p.some((f) => visible(f) && validateField(f, values[f.id], tt, lang, values)))
      if (badPage >= 0 && badPage !== step) setStep(badPage)
      return
    }
    if (preview) {
      toast.success(t('form.previewOk'))
      return
    }
    if (honey) {
      setResult({ ref_code: '—', status: 'new' })
      return
    }
    setBusy(true)
    try {
      const data: Values = {}
      const fileFields = fields.filter((f) => f.type === 'file' && visible(f))
      for (const f of fields) {
        if (!isInput(f) || !visible(f)) continue
        if (values[f.id] !== undefined) data[f.id] = values[f.id]
        if (values[`${f.id}__other`] !== undefined) data[`${f.id}__other`] = values[`${f.id}__other`]
      }
      for (const f of fileFields) {
        const list = (values[f.id] as File[] | undefined) || []
        const up = []
        for (let i = 0; i < list.length; i++) {
          setProgress(`${t('form.uploading')} ${list[i].name}`)
          up.push(list[i] instanceof File ? await uploadFormFile(form.id, list[i]) : list[i])
        }
        data[f.id] = up
      }
      setProgress('')
      const emailField = fields.find((f) => f.type === 'email' && f.isEmailKey && visible(f)) || fields.find((f) => f.type === 'email' && visible(f))
      const email = emailField ? String(values[emailField.id] || '') : null
      const { data: res, error } = await supabase.rpc('submit_form_response', { p_slug: form.slug, p_data: data, p_lang: lang, p_email: email })
      if (error) throw error
      localStorage.removeItem(DRAFT_KEY(form.id))
      setResult(res as { ref_code: string; status: string })
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (form.settings.redirect_url) setTimeout(() => (window.location.href = form.settings.redirect_url!), 5000)
    } catch (e) {
      toast.error(t(errorKey(e)))
    } finally {
      setBusy(false)
      setProgress('')
    }
  }

  const resetDraft = () => {
    localStorage.removeItem(DRAFT_KEY(form.id))
    setValues({})
    setErrors({})
    setRestored(false)
    setStep(0)
  }

  if (result) return <Success form={form} result={result} />

  const page = pages[step] || []
  const last = step === pages.length - 1
  const Prev = isRtl ? ChevronRight : ChevronLeft
  const Next = isRtl ? ChevronLeft : ChevronRight

  return (
    <div ref={topRef} className="scroll-mt-28">
      {(form.settings.show_progress ?? true) && (
        <div className="mb-8">
          <div className="mb-2 flex items-center justify-between text-xs font-bold text-navy-500">
            <span>{pages.length > 1 ? t('form.stepOf', { a: step + 1, b: pages.length }) : t('form.progress')}</span>
            <span className="font-latin">{pct}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-navy-100">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-400 to-gold-500" animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
          </div>
        </div>
      )}

      {restored && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex items-center justify-between gap-3 rounded-2xl bg-gold-50 px-4 py-3 text-sm font-bold text-navy-700 ring-1 ring-gold-200">
          <span>{t('form.draftRestored')}</span>
          <button type="button" onClick={resetDraft} className="flex items-center gap-1 text-gold-700 hover:underline"><RotateCcw className="size-3.5" />{t('form.startOver')}</button>
        </motion.div>
      )}

      <form onSubmit={(e) => { e.preventDefault(); if (last) submit(); else go(1) }} noValidate>
        <input tabIndex={-1} autoComplete="off" value={honey} onChange={(e) => setHoney(e.target.value)} name="website" className="absolute -left-[9999px] h-0 w-0 opacity-0" aria-hidden />
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: (isRtl ? -1 : 1) * dir * 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: (isRtl ? 1 : -1) * dir * 50 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-2 gap-x-5 gap-y-7"
          >
            <AnimatePresence initial={false}>
              {page.filter(visible).map((f) => (
                <motion.div
                  key={f.id}
                  id={`fld-${f.id}`}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto', x: errors[f.id] ? [0, -8, 8, -5, 5, 0] : 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.35 }}
                  className={cn('col-span-2 scroll-mt-32', f.width === 'half' && 'sm:col-span-1')}
                >
                  <FieldBlock f={f} values={values} setValue={setValue} error={errors[f.id]} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between gap-3 border-t border-navy-100 pt-6">
          {step > 0 ? (
            <button type="button" onClick={() => go(-1)} className="btn-ghost text-navy-700"><Prev className="size-4" />{t('form.back')}</button>
          ) : <span />}
          {last ? (
            <button type="submit" disabled={busy} className="btn-gold px-10 py-4 text-base">
              {busy ? <Spinner /> : <Send className="size-5 rtl:-scale-x-100" />}
              {busy ? progress || t('form.sending') : loc(form.settings.submit_label, lang) || t('form.submit')}
            </button>
          ) : (
            <button type="submit" className="btn-navy px-8 py-3.5">{t('form.next')}<Next className="size-4" /></button>
          )}
        </div>
      </form>
    </div>
  )
}

function FieldBlock({ f, values, setValue, error }: { f: FormField; values: Values; setValue: (k: string, v: unknown) => void; error?: string }) {
  const { lang } = useLang()
  if (f.type === 'heading') {
    return (
      <div className="pt-2">
        <h3 className="flex items-center gap-3 text-xl font-black text-navy-800"><span className="h-6 w-1.5 rounded-full bg-gold-400" />{loc(f.label, lang)}</h3>
        {loc(f.help, lang) && <p className="mt-1 ps-4 text-sm text-navy-500">{loc(f.help, lang)}</p>}
      </div>
    )
  }
  if (f.type === 'paragraph') return <p className="rounded-2xl bg-navy-50/60 p-4 leading-relaxed text-navy-600">{loc(f.content, lang)}</p>
  if (f.type === 'divider') return <hr className="border-navy-100" />
  const label = loc(f.label, lang)
  return (
    <div>
      {f.type !== 'consent' && label && (
        <label className="label text-[15px]">
          {label}
          {f.required && <span className="ms-1 text-rose-500">*</span>}
        </label>
      )}
      {loc(f.help, lang) && f.type !== 'consent' && <p className="-mt-0.5 mb-2 text-xs font-semibold text-navy-400">{loc(f.help, lang)}</p>}
      <FieldInput field={f} value={values[f.id]} onChange={(v) => setValue(f.id, v)} values={values} setValue={setValue} error={error} lang={lang} />
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-sm font-bold text-rose-600">{error}</motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function Success({ form, result }: { form: Form; result: { ref_code: string; status: string } }) {
  const { t, lang } = useLang()
  const wait = result.status === 'waitlist'
  const copy = async () => {
    await navigator.clipboard.writeText(result.ref_code)
    toast.success(t('common.copied'))
  }
  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-6 text-center">
      <motion.div
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.1 }}
        className={cn('mx-auto grid size-24 place-items-center rounded-full shadow-xl', wait ? 'bg-gold-400 text-navy-900 shadow-gold-400/40' : 'bg-emerald-500 text-white shadow-emerald-500/40')}
      >
        {wait ? <Hourglass className="size-11" /> : (
          <svg viewBox="0 0 24 24" className="size-12" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.4, duration: 0.5 }} />
          </svg>
        )}
      </motion.div>
      <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-7 text-3xl font-black text-navy-800">
        {wait ? t('form.waitlistTitle') : t('form.successTitle')}
      </motion.h2>
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.45 }} className="mx-auto mt-3 max-w-md leading-relaxed text-navy-500">
        {wait ? t('form.waitlistText') : loc(form.settings.success_message, lang) || t('form.successText')}
      </motion.p>
      {result.ref_code !== '—' && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="mx-auto mt-8 max-w-sm rounded-3xl bg-navy-800 p-6 text-white shadow-2xl">
          <div className="text-xs font-bold text-navy-200">{t('form.refCode')}</div>
          <div className="mt-1 font-latin text-3xl font-black tracking-widest text-gold-400" dir="ltr">{result.ref_code}</div>
          <div className="mx-auto mt-5 w-fit rounded-2xl bg-white p-3"><QRCodeSVG value={result.ref_code} size={132} fgColor="#1A3263" /></div>
          <p className="mt-3 text-xs text-navy-200">{t('form.keepCode')}</p>
          <div className="no-print mt-5 flex justify-center gap-2">
            <button onClick={copy} className="btn btn-sm bg-white/10 text-white hover:bg-white/20"><Copy className="size-4" />{t('common.copy')}</button>
            <button onClick={() => window.print()} className="btn btn-sm bg-white/10 text-white hover:bg-white/20"><Printer className="size-4" />{t('common.print')}</button>
          </div>
        </motion.div>
      )}
      {form.settings.redirect_url && <p className="mt-6 flex items-center justify-center gap-2 text-sm text-navy-400"><Check className="size-4" />{t('form.redirecting')}</p>}
    </motion.div>
  )
}
