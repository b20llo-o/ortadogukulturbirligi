import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDown, ArrowUp, Check, Eraser, FileText, Star, UploadCloud, X } from 'lucide-react'
import type { FormField, Lang } from '../lib/types'
import { cn, loc } from '../lib/utils'
import { useLang } from '../lib/i18n'
import { DIAL_CODES, MIDDLE_EAST, WORLD, countryName, flag } from './logic'

export interface FieldProps {
  field: FormField
  value: unknown
  onChange: (v: unknown) => void
  values: Record<string, unknown>
  setValue: (k: string, v: unknown) => void
  error?: string | null
  lang: Lang
}

const ring = (err?: string | null) => (err ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-400/20' : '')

function OtherInput({ field, values, setValue, lang }: Pick<FieldProps, 'field' | 'values' | 'setValue' | 'lang'>) {
  const { t } = useLang()
  return (
    <motion.input
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className="input mt-2"
      placeholder={t('form.otherPlaceholder')}
      value={String(values[`${field.id}__other`] ?? '')}
      onChange={(e) => setValue(`${field.id}__other`, e.target.value)}
      lang={lang}
    />
  )
}

function ChoiceCard({ checked, onClick, children, type }: { checked: boolean; onClick: () => void; children: React.ReactNode; type: 'radio' | 'checkbox' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-start font-semibold transition-all',
        checked ? 'border-gold-400 bg-gold-50 text-navy-900 shadow-md shadow-gold-400/15' : 'border-navy-100 bg-white text-navy-700 hover:border-navy-200 hover:bg-navy-50/40',
      )}
    >
      <span className={cn('grid size-6 shrink-0 place-items-center border-2 transition', type === 'radio' ? 'rounded-full' : 'rounded-lg', checked ? 'border-gold-500 bg-gold-400' : 'border-navy-200 bg-white group-hover:border-navy-300')}>
        <AnimatePresence>
          {checked && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 600, damping: 25 }}>
              {type === 'radio' ? <span className="block size-2.5 rounded-full bg-navy-900" /> : <Check className="size-4 text-navy-900" strokeWidth={3} />}
            </motion.span>
          )}
        </AnimatePresence>
      </span>
      <span className="flex-1">{children}</span>
    </button>
  )
}

function SignaturePad({ value, onChange, error }: { value: unknown; onChange: (v: unknown) => void; error?: string | null }) {
  const { t } = useLang()
  const ref = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const c = ref.current!
    const ratio = window.devicePixelRatio || 1
    c.width = c.offsetWidth * ratio
    c.height = c.offsetHeight * ratio
    const ctx = c.getContext('2d')!
    ctx.scale(ratio, ratio)
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = '#0d1c3d'
    ctx.lineWidth = 2.4
    if (typeof value === 'string' && value.startsWith('data:')) {
      const img = new Image()
      img.onload = () => ctx.drawImage(img, 0, 0, c.offsetWidth, c.offsetHeight)
      img.src = value
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pos = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const down = (e: React.PointerEvent) => {
    drawing.current = true
    last.current = pos(e)
    ref.current!.setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    if (!drawing.current || !last.current) return
    const p = pos(e)
    const ctx = ref.current!.getContext('2d')!
    ctx.beginPath()
    ctx.moveTo(last.current.x, last.current.y)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
    last.current = p
  }
  const up = () => {
    if (!drawing.current) return
    drawing.current = false
    // export a compact version
    const src = ref.current!
    const out = document.createElement('canvas')
    out.width = 600
    out.height = Math.round((600 * src.height) / src.width)
    out.getContext('2d')!.drawImage(src, 0, 0, out.width, out.height)
    onChange(out.toDataURL('image/png'))
  }
  const clear = () => {
    const c = ref.current!
    c.getContext('2d')!.clearRect(0, 0, c.width, c.height)
    onChange('')
  }
  return (
    <div className={cn('relative overflow-hidden rounded-2xl border-2 border-dashed bg-white', error ? 'border-rose-400' : 'border-navy-200')}>
      <canvas ref={ref} className="h-44 w-full touch-none cursor-crosshair" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} />
      <div className="pointer-events-none absolute inset-x-6 bottom-10 border-b border-navy-100" />
      {!value && <span className="pointer-events-none absolute inset-0 grid place-items-center text-sm font-bold text-navy-300">{t('form.signHere')}</span>}
      <button type="button" onClick={clear} className="absolute end-3 top-3 flex items-center gap-1 rounded-full bg-navy-50 px-3 py-1.5 text-xs font-bold text-navy-600 hover:bg-navy-100">
        <Eraser className="size-3.5" />{t('form.clear')}
      </button>
    </div>
  )
}

function FileInput({ field, value, onChange, error }: FieldProps) {
  const { t } = useLang()
  const files = (Array.isArray(value) ? value : []) as (File | { name: string; size: number })[]
  const [drag, setDrag] = useState(false)
  const [msg, setMsg] = useState('')
  const maxFiles = field.maxFiles || 1
  const add = (list: FileList | null) => {
    if (!list) return
    setMsg('')
    const next = [...files]
    for (const f of Array.from(list)) {
      if (next.length >= maxFiles) { setMsg(t('form.errMaxFiles', { n: maxFiles })); break }
      if (field.maxSizeMb && f.size > field.maxSizeMb * 1024 * 1024) { setMsg(t('form.errFileSize', { n: field.maxSizeMb })); continue }
      next.push(f)
    }
    onChange(next)
  }
  return (
    <div>
      <label
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files) }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-6 py-8 text-center transition',
          drag ? 'border-gold-400 bg-gold-50' : error ? 'border-rose-400 bg-rose-50/40' : 'border-navy-200 bg-navy-50/30 hover:border-gold-400 hover:bg-gold-50/50',
          files.length >= maxFiles && 'pointer-events-none opacity-50',
        )}
      >
        <motion.span animate={drag ? { y: -6, scale: 1.1 } : { y: 0, scale: 1 }} className="grid size-14 place-items-center rounded-2xl bg-white text-gold-600 shadow">
          <UploadCloud className="size-7" />
        </motion.span>
        <span className="font-bold text-navy-700">{t('form.dropFiles')}</span>
        <span className="text-xs font-semibold text-navy-400">
          {field.maxSizeMb ? t('form.maxSize', { n: field.maxSizeMb }) : ''} {maxFiles > 1 ? `· ${t('form.upTo', { n: maxFiles })}` : ''}
        </span>
        <input type="file" className="hidden" multiple={maxFiles > 1} accept={field.accept || undefined} onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      </label>
      {msg && <p className="mt-2 text-sm font-bold text-rose-600">{msg}</p>}
      <ul className="mt-3 space-y-2">
        <AnimatePresence>
          {files.map((f, i) => (
            <motion.li key={f.name + i} initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 20 }} className="flex items-center gap-3 rounded-xl bg-white px-3 py-2 ring-1 ring-navy-100">
              <FileText className="size-5 shrink-0 text-gold-600" />
              <span className="flex-1 truncate text-sm font-semibold text-navy-700">{f.name}</span>
              <span className="font-latin text-xs text-navy-400">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
              <button type="button" onClick={() => onChange(files.filter((_, j) => j !== i))} className="rounded-full p-1 text-navy-400 hover:bg-rose-50 hover:text-rose-600"><X className="size-4" /></button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </div>
  )
}

export function FieldInput(props: FieldProps) {
  const { field: f, value, onChange, error, lang } = props
  const { t } = useLang()
  const ph = loc(f.placeholder, lang)
  const str = value == null ? '' : String(value)
  const countries = useMemo(() => {
    if (f.type !== 'country') return null
    const world = WORLD.map((c) => ({ c, n: countryName(c, lang) })).sort((a, b) => a.n.localeCompare(b.n, lang))
    return { me: MIDDLE_EAST.map((c) => ({ c, n: countryName(c, lang) })), world }
  }, [f.type, lang])

  switch (f.type) {
    case 'text':
    case 'email':
    case 'url':
    case 'number':
    case 'date':
    case 'time':
      return (
        <input
          className={cn('input', ring(error), ['email', 'url', 'number'].includes(f.type) && 'font-latin')}
          type={f.type}
          dir={['email', 'url'].includes(f.type) ? 'ltr' : undefined}
          value={str}
          placeholder={ph}
          min={f.type === 'number' ? f.min : undefined}
          max={f.type === 'number' ? f.max : undefined}
          maxLength={f.maxLength || undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      )
    case 'datetime':
      return <input className={cn('input', ring(error))} type="datetime-local" value={str} onChange={(e) => onChange(e.target.value)} />
    case 'textarea':
      return (
        <div className="relative">
          <textarea className={cn('input min-h-32 resize-y', ring(error))} value={str} placeholder={ph} maxLength={f.maxLength || undefined} onChange={(e) => onChange(e.target.value)} />
          {f.maxLength ? <span className="absolute bottom-3 end-4 font-latin text-xs text-navy-300">{str.length}/{f.maxLength}</span> : null}
        </div>
      )
    case 'phone': {
      const m = str.match(/^(\+\d{1,4})\s?(.*)$/)
      const code = m?.[1] || '+90'
      const num = m ? m[2] : str
      return (
        <div className={cn('flex overflow-hidden rounded-2xl border border-navy-100 bg-white transition focus-within:border-gold-400 focus-within:ring-4 focus-within:ring-gold-400/20', error && 'border-rose-400')} dir="ltr">
          <select value={code} onChange={(e) => onChange(`${e.target.value} ${num}`.trim())} className="border-e border-navy-100 bg-navy-50/50 px-2 font-latin text-sm font-bold text-navy-700 outline-none">
            {DIAL_CODES.map((d) => <option key={d.cc} value={d.code}>{flag(d.cc)} {d.code}</option>)}
          </select>
          <input type="tel" inputMode="tel" className="min-w-0 flex-1 px-4 py-3 font-latin outline-none" value={num} placeholder={ph || '5xx xxx xx xx'} onChange={(e) => onChange(`${code} ${e.target.value.replace(/[^\d\s-]/g, '')}`)} />
        </div>
      )
    }
    case 'select':
      return (
        <>
          <select className={cn('input appearance-none bg-[length:1rem] font-semibold', ring(error))} value={str} onChange={(e) => onChange(e.target.value)}>
            <option value="">{ph || t('form.choose')}</option>
            {f.options?.map((o) => <option key={o.id} value={o.id}>{loc(o.label, lang)}</option>)}
            {f.allowOther && <option value="__other">{t('form.other')}</option>}
          </select>
          {value === '__other' && <OtherInput {...props} />}
        </>
      )
    case 'radio':
      return (
        <div>
          <div className={cn('grid gap-2', (f.options?.length || 0) > 3 && 'sm:grid-cols-2')}>
            {f.options?.map((o) => (
              <ChoiceCard key={o.id} type="radio" checked={value === o.id} onClick={() => onChange(o.id)}>{loc(o.label, lang)}</ChoiceCard>
            ))}
            {f.allowOther && <ChoiceCard type="radio" checked={value === '__other'} onClick={() => onChange('__other')}>{t('form.other')}</ChoiceCard>}
          </div>
          {value === '__other' && <OtherInput {...props} />}
        </div>
      )
    case 'checkbox': {
      const arr = (Array.isArray(value) ? value : []) as string[]
      const toggle = (id: string) => onChange(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id])
      return (
        <div>
          <div className={cn('grid gap-2', (f.options?.length || 0) > 3 && 'sm:grid-cols-2')}>
            {f.options?.map((o) => (
              <ChoiceCard key={o.id} type="checkbox" checked={arr.includes(o.id)} onClick={() => toggle(o.id)}>{loc(o.label, lang)}</ChoiceCard>
            ))}
            {f.allowOther && <ChoiceCard type="checkbox" checked={arr.includes('__other')} onClick={() => toggle('__other')}>{t('form.other')}</ChoiceCard>}
          </div>
          {arr.includes('__other') && <OtherInput {...props} />}
        </div>
      )
    }
    case 'yesno':
      return (
        <div className="grid grid-cols-2 gap-3">
          {(['yes', 'no'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => onChange(k)}
              className={cn(
                'rounded-2xl border-2 py-3.5 text-lg font-black transition-all',
                value === k ? (k === 'yes' ? 'border-emerald-400 bg-emerald-50 text-emerald-700 shadow-md' : 'border-rose-300 bg-rose-50 text-rose-700 shadow-md') : 'border-navy-100 bg-white text-navy-600 hover:border-navy-200',
              )}
            >
              {t(`form.${k}`)}
            </button>
          ))}
        </div>
      )
    case 'country':
      return (
        <select className={cn('input font-semibold', ring(error))} value={str} onChange={(e) => onChange(e.target.value)}>
          <option value="">{ph || t('form.chooseCountry')}</option>
          <optgroup label={t('form.middleEast')}>
            {countries!.me.map((c) => <option key={c.c} value={c.c}>{flag(c.c)} {c.n}</option>)}
          </optgroup>
          <optgroup label={t('form.world')}>
            {countries!.world.map((c) => <option key={c.c} value={c.c}>{flag(c.c)} {c.n}</option>)}
          </optgroup>
        </select>
      )
    case 'rating': {
      const max = f.ratingMax || 5
      return <Rating max={max} value={Number(value) || 0} onChange={onChange} />
    }
    case 'scale': {
      const min = f.scaleMin ?? 1
      const max = f.scaleMax ?? 10
      const nums = Array.from({ length: max - min + 1 }, (_, i) => min + i)
      return (
        <div>
          <div className="flex flex-wrap gap-1.5" dir="ltr">
            {nums.map((n) => (
              <motion.button
                whileTap={{ scale: 0.9 }}
                key={n}
                type="button"
                onClick={() => onChange(n)}
                className={cn('grid h-11 min-w-11 flex-1 place-items-center rounded-xl border-2 font-latin font-black transition', value === n ? 'border-navy-700 bg-navy-700 text-gold-400 shadow-lg' : 'border-navy-100 bg-white text-navy-600 hover:border-gold-400')}
              >
                {n}
              </motion.button>
            ))}
          </div>
          <div className="mt-2 flex justify-between text-xs font-bold text-navy-400" dir="ltr">
            <span>{loc(f.minLabel, lang)}</span>
            <span>{loc(f.maxLabel, lang)}</span>
          </div>
        </div>
      )
    }
    case 'matrix': {
      const m = (value && typeof value === 'object' ? value : {}) as Record<string, string>
      return (
        <div className="scrollbar-thin overflow-x-auto rounded-2xl ring-1 ring-navy-100">
          <table className="w-full min-w-[480px] bg-white text-sm">
            <thead>
              <tr className="bg-navy-50/60">
                <th />
                {f.options?.map((o) => <th key={o.id} className="px-2 py-3 text-center font-bold text-navy-600">{loc(o.label, lang)}</th>)}
              </tr>
            </thead>
            <tbody>
              {f.rows?.map((r) => (
                <tr key={r.id} className="border-t border-navy-50">
                  <td className="px-4 py-3 font-bold text-navy-800">{loc(r.label, lang)}</td>
                  {f.options?.map((o) => (
                    <td key={o.id} className="px-2 py-3 text-center">
                      <button type="button" onClick={() => onChange({ ...m, [r.id]: o.id })} className={cn('mx-auto grid size-6 place-items-center rounded-full border-2 transition', m[r.id] === o.id ? 'border-gold-500 bg-gold-400' : 'border-navy-200 hover:border-gold-400')} aria-label={loc(o.label, lang)}>
                        {m[r.id] === o.id && <span className="size-2.5 rounded-full bg-navy-900" />}
                      </button>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )
    }
    case 'ranking':
      return <Ranking {...props} />
    case 'file':
      return <FileInput {...props} />
    case 'signature':
      return <SignaturePad value={value} onChange={onChange} error={error} />
    case 'consent':
      return (
        <button type="button" onClick={() => onChange(value === true ? false : true)} className={cn('flex w-full items-start gap-3 rounded-2xl border-2 p-4 text-start transition', value === true ? 'border-gold-400 bg-gold-50' : error ? 'border-rose-300 bg-rose-50/40' : 'border-navy-100 bg-white hover:border-navy-200')}>
          <span className={cn('mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 transition', value === true ? 'border-gold-500 bg-gold-400' : 'border-navy-200')}>
            {value === true && <Check className="size-4 text-navy-900" strokeWidth={3} />}
          </span>
          <span className="text-sm leading-relaxed font-semibold text-navy-700">{loc(f.content, lang) || loc(f.label, lang)}</span>
        </button>
      )
    default:
      return null
  }
}

function Rating({ max, value, onChange }: { max: number; value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0)
  return (
    <div className="flex gap-1.5" dir="ltr" onMouseLeave={() => setHover(0)}>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <motion.button key={n} type="button" whileHover={{ scale: 1.2, rotate: -8 }} whileTap={{ scale: 0.85 }} onMouseEnter={() => setHover(n)} onClick={() => onChange(n)} aria-label={`${n}`}>
          <Star className={cn('size-10 transition-colors', (hover || value) >= n ? 'fill-gold-400 text-gold-500' : 'text-navy-200')} />
        </motion.button>
      ))}
    </div>
  )
}

function Ranking({ field: f, value, onChange, lang }: Pick<FieldProps, 'field' | 'value' | 'onChange' | 'lang'>) {
  const ids = f.options?.map((o) => o.id) || []
  const arr = Array.isArray(value) && value.length ? (value as string[]).filter((x) => ids.includes(x)) : ids
  const full = [...arr, ...ids.filter((x) => !arr.includes(x))]
  useEffect(() => {
    if (!Array.isArray(value) || !value.length) onChange(full)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const move = (i: number, d: number) => {
    const n = [...full]
    const j = i + d
    if (j < 0 || j >= n.length) return
    ;[n[i], n[j]] = [n[j], n[i]]
    onChange(n)
  }
  return (
    <ol className="space-y-2">
      {full.map((id, i) => (
        <motion.li layout key={id} className="flex items-center gap-3 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-navy-100">
          <span className="grid size-8 place-items-center rounded-xl bg-navy-700 font-latin text-sm font-black text-gold-400">{i + 1}</span>
          <span className="flex-1 font-semibold text-navy-800">{loc(f.options?.find((o) => o.id === id)?.label, lang)}</span>
          <button type="button" onClick={() => move(i, -1)} disabled={i === 0} className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-50 disabled:opacity-30"><ArrowUp className="size-4" /></button>
          <button type="button" onClick={() => move(i, 1)} disabled={i === full.length - 1} className="rounded-lg p-1.5 text-navy-500 hover:bg-navy-50 disabled:opacity-30"><ArrowDown className="size-4" /></button>
        </motion.li>
      ))}
    </ol>
  )
}
