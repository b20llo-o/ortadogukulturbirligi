import { createContext, lazy, Suspense, useCallback, useContext, useRef, useState, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, ImagePlus, Link2, Play, Plus, Trash2, UploadCloud, X } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { LANGS, type L10n, type Lang } from '../lib/types'
import { asset, cn, isVideo } from '../lib/utils'
import { uploadMedia } from '../lib/storage'
import { Modal, Skeleton, Spinner } from '../components/ui'

const RichEditor = lazy(() => import('./RichEditor'))

export const LANG_SHORT: Record<Lang, string> = { ar: 'ع', tr: 'TR', en: 'EN' }
export const LANG_NAME: Record<Lang, string> = { ar: 'العربية', tr: 'Türkçe', en: 'English' }

export function PageTitle({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <motion.h1 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-2xl font-black text-navy-800 md:text-3xl">{title}</motion.h1>
        {subtitle && <p className="mt-1 text-navy-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Panel({ title, children, className, actions }: { title?: ReactNode; children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <section className={cn('card p-5 sm:p-6', className)}>
      {(title || actions) && (
        <div className="mb-5 flex items-center justify-between gap-3">
          {title && <h2 className="text-lg font-black text-navy-800">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  )
}

/** One input per language with tabs; dots show which languages are filled. */
export function I18nField({
  label, value, onChange, multiline, rich, required, placeholder, hint, rows = 3,
}: {
  label: string
  value: L10n | undefined
  onChange: (v: L10n) => void
  multiline?: boolean
  rich?: boolean
  required?: boolean
  placeholder?: string
  hint?: string
  rows?: number
}) {
  const [l, setL] = useState<Lang>('ar')
  const v = value || {}
  const set = (s: string) => onChange({ ...v, [l]: s })
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label className="label mb-0">{label}{required && <span className="ms-1 text-rose-500">*</span>}</label>
        <div className="flex gap-1 rounded-xl bg-navy-50 p-1">
          {LANGS.map((x) => (
            <button
              key={x}
              type="button"
              onClick={() => setL(x)}
              className={cn('relative flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-black transition', l === x ? 'bg-white text-navy-800 shadow' : 'text-navy-400 hover:text-navy-700')}
              title={LANG_NAME[x]}
            >
              {LANG_SHORT[x]}
              <span className={cn('size-1.5 rounded-full', (v[x] || '').replace(/<[^>]*>/g, '').trim() ? 'bg-emerald-500' : 'bg-navy-200')} />
            </button>
          ))}
        </div>
      </div>
      <div dir={l === 'ar' ? 'rtl' : 'ltr'} className={l === 'ar' ? 'font-sans' : 'font-latin'}>
        {rich ? (
          <Suspense fallback={<Skeleton className="h-60" />}>
            <RichEditor key={l} value={v[l] || ''} onChange={set} placeholder={placeholder} />
          </Suspense>
        ) : multiline ? (
          <textarea className="input" rows={rows} value={v[l] || ''} onChange={(e) => set(e.target.value)} placeholder={placeholder} />
        ) : (
          <input className="input" value={v[l] || ''} onChange={(e) => set(e.target.value)} placeholder={placeholder} />
        )}
      </div>
      {hint && <p className="mt-1.5 text-xs text-navy-400">{hint}</p>}
    </div>
  )
}

export function Field({ label, children, hint, className }: { label: string; children: ReactNode; hint?: string; className?: string }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-navy-400">{hint}</p>}
    </div>
  )
}

export function ImageInput({ value, onChange, folder = 'images', aspect = 'aspect-video', label }: { value: string | null | undefined; onChange: (v: string | null) => void; folder?: string; aspect?: string; label?: string }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(false)
  const [drag, setDrag] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  const upload = async (file?: File) => {
    if (!file) return
    setBusy(true)
    try {
      onChange(await uploadMedia(file, folder))
      toast.success(t('admin.uploaded'))
    } catch (e) {
      toast.error((e as Error).message || t('errors.generic'))
    } finally {
      setBusy(false)
    }
  }
  const fromUrl = () => {
    const u = prompt(t('admin.imageUrlPrompt'))
    if (u) onChange(u.trim())
  }
  return (
    <div>
      {label && <label className="label">{label}</label>}
      <div
        onDragOver={(e) => { e.preventDefault(); setDrag(true) }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files[0]) }}
        className={cn('group relative overflow-hidden rounded-2xl border-2 border-dashed transition', aspect, drag ? 'border-gold-400 bg-gold-50' : 'border-navy-100 bg-navy-50/40')}
      >
        {value ? (
          <>
            <img src={asset(value)} alt="" className="size-full object-cover" />
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-navy-950/50 opacity-0 transition group-hover:opacity-100">
              <button type="button" onClick={() => ref.current?.click()} className="btn btn-sm bg-white text-navy-800"><UploadCloud className="size-4" />{t('admin.replace')}</button>
              <button type="button" onClick={() => onChange(null)} className="btn btn-sm bg-rose-500 text-white"><Trash2 className="size-4" /></button>
            </div>
          </>
        ) : (
          <button type="button" onClick={() => ref.current?.click()} className="flex size-full flex-col items-center justify-center gap-2 p-4 text-navy-400 hover:text-navy-600">
            <ImagePlus className="size-8" />
            <span className="text-sm font-bold">{t('admin.uploadImage')}</span>
            <span className="text-xs">{t('admin.dragHint')}</span>
          </button>
        )}
        {busy && <div className="absolute inset-0 grid place-items-center bg-white/70"><Spinner className="size-8 text-gold-600" /></div>}
        <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => { upload(e.target.files?.[0]); e.target.value = '' }} />
      </div>
      <button type="button" onClick={fromUrl} className="mt-2 flex items-center gap-1 text-xs font-bold text-navy-400 hover:text-navy-700"><Link2 className="size-3.5" />{t('admin.useUrl')}</button>
    </div>
  )
}

export function GalleryInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { t } = useLang()
  const [busy, setBusy] = useState(0)
  const ref = useRef<HTMLInputElement>(null)
  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    const list = Array.from(files)
    setBusy(list.length)
    const out: string[] = []
    for (const f of list) {
      try { out.push(await uploadMedia(f, 'gallery')) } catch (e) { toast.error((e as Error).message) }
      setBusy((b) => b - 1)
    }
    onChange([...value, ...out])
  }
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
      {value.map((src, i) => (
        <motion.div layout key={src + i} className="group relative aspect-square overflow-hidden rounded-xl">
          {isVideo(src) ? (
            <>
              <video src={`${asset(src)}#t=0.5`} muted playsInline preload="metadata" className="size-full object-cover" />
              <span className="pointer-events-none absolute inset-0 grid place-items-center"><span className="grid size-9 place-items-center rounded-full bg-white/90 text-navy-800"><Play className="size-4 fill-current" /></span></span>
            </>
          ) : (
            <img src={asset(src)} alt="" className="size-full object-cover" />
          )}
          <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="absolute end-1.5 top-1.5 rounded-full bg-rose-500 p-1.5 text-white opacity-0 transition group-hover:opacity-100"><X className="size-3.5" /></button>
        </motion.div>
      ))}
      <button type="button" onClick={() => ref.current?.click()} className="grid aspect-square place-items-center rounded-xl border-2 border-dashed border-navy-100 text-navy-400 hover:border-gold-400 hover:text-gold-600">
        {busy ? <Spinner className="size-6" /> : <div className="flex flex-col items-center gap-1"><Plus className="size-6" /><span className="text-xs font-bold">{t('admin.addImages')}</span></div>}
      </button>
      <input ref={ref} type="file" accept="image/*,video/mp4,video/webm,video/quicktime" multiple className="hidden" onChange={(e) => { upload(e.target.files); e.target.value = '' }} />
    </div>
  )
}

/* ---------------- confirm dialog ---------------- */
type ConfirmOpts = { title: string; text?: string; danger?: boolean; confirmLabel?: string }
const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false)

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const { t } = useLang()
  const [state, setState] = useState<(ConfirmOpts & { resolve: (v: boolean) => void }) | null>(null)
  const confirm = useCallback((o: ConfirmOpts) => new Promise<boolean>((resolve) => setState({ ...o, resolve })), [])
  const close = (v: boolean) => { state?.resolve(v); setState(null) }
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      <Modal
        open={!!state}
        onClose={() => close(false)}
        footer={
          <>
            <button className="btn-ghost text-navy-600" onClick={() => close(false)}>{t('admin.cancel')}</button>
            <button className={cn('btn', state?.danger ? 'bg-rose-600 text-white hover:bg-rose-700' : 'bg-navy-700 text-white')} onClick={() => close(true)}>{state?.confirmLabel || t('admin.confirm')}</button>
          </>
        }
      >
        <div className="flex gap-4">
          <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', state?.danger ? 'bg-rose-100 text-rose-600' : 'bg-gold-100 text-gold-700')}><AlertTriangle className="size-6" /></span>
          <div>
            <h3 className="text-lg font-black text-navy-800">{state?.title}</h3>
            {state?.text && <p className="mt-1 text-navy-500">{state.text}</p>}
          </div>
        </div>
      </Modal>
    </ConfirmCtx.Provider>
  )
}
export const useConfirm = () => useContext(ConfirmCtx)

export function StatusBadge({ status }: { status: string }) {
  const { t } = useLang()
  const cls: Record<string, string> = {
    new: 'bg-sky-100 text-sky-700',
    accepted: 'bg-emerald-100 text-emerald-700',
    rejected: 'bg-rose-100 text-rose-700',
    waitlist: 'bg-gold-100 text-gold-700',
    attended: 'bg-violet-100 text-violet-700',
    cancelled: 'bg-navy-100 text-navy-500',
  }
  return <span className={cn('chip', cls[status] || 'bg-navy-100 text-navy-600')}>{t(`status.${status}`)}</span>
}

export function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: { id: T; label: string; icon?: ReactNode; badge?: number }[] }) {
  return (
    <div className="scrollbar-thin flex gap-1 overflow-x-auto rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-navy-900/5">
      {items.map((it) => (
        <button key={it.id} type="button" onClick={() => onChange(it.id)} className={cn('relative flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition', value === it.id ? 'text-navy-900' : 'text-navy-500 hover:text-navy-800')}>
          {value === it.id && <motion.span layoutId={`tabs-${items.map((i) => i.id).join('')}`} className="absolute inset-0 rounded-xl bg-gold-400" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
          <span className="relative flex items-center gap-2">{it.icon}{it.label}{!!it.badge && <span className="rounded-full bg-navy-800 px-1.5 text-[10px] text-white">{it.badge}</span>}</span>
        </button>
      ))}
    </div>
  )
}

/** datetime-local <-> ISO helpers */
export const toLocalInput = (iso?: string | null) => {
  if (!iso) return ''
  const d = new Date(iso)
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`
}
export const fromLocalInput = (v: string) => (v ? new Date(v).toISOString() : null)
