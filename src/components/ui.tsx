import { useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, animate, motion, useInView, type Variants } from 'framer-motion'
import {
  BookOpen, Bus, Calendar, FilePlus, FileText, Globe, GraduationCap, HandHeart, Handshake, Heart, IdCard, Landmark,
  Loader2, MessageSquareHeart, Music, Palette, Sparkles, Star, Ticket, Trophy, Users, X, type LucideIcon,
  BadgeCheck, Briefcase, Building2, Clock, Ear, Gem, Lightbulb, Link2, Megaphone, Moon, Repeat, Scale, ShieldCheck, Smile, Target, TrendingUp,
} from 'lucide-react'
import { cn } from '../lib/utils'
import type { PostType } from '../lib/types'
import { AnimatedMark } from './brand'

export const ICONS: Record<string, LucideIcon> = {
  handshake: Handshake, palette: Palette, landmark: Landmark, users: Users, calendar: Calendar, globe: Globe,
  heart: Heart, star: Star, music: Music, book: BookOpen, sparkles: Sparkles, ticket: Ticket, 'hand-heart': HandHeart,
  'id-card': IdCard, 'graduation-cap': GraduationCap, trophy: Trophy, bus: Bus, 'message-square-heart': MessageSquareHeart,
  'file-plus': FilePlus, 'file-text': FileText,
  link: Link2, megaphone: Megaphone, smile: Smile, lightbulb: Lightbulb, 'shield-check': ShieldCheck, gem: Gem, target: Target,
  clock: Clock, repeat: Repeat, scale: Scale, ear: Ear, 'badge-check': BadgeCheck, briefcase: Briefcase, 'trending-up': TrendingUp,
  moon: Moon, building: Building2,
}
export function DynIcon({ name, className }: { name?: string; className?: string }) {
  const I = (name && ICONS[name]) || Sparkles
  return <I className={className} />
}

export const routeOf = (type: PostType) => (type === 'news' ? 'news' : type === 'event' ? 'events' : 'activities')

export function FullLoader() {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-navy-800">
      <div className="w-20"><AnimatedMark loop /></div>
    </div>
  )
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={cn('animate-spin', className || 'size-5')} />
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('animate-pulse rounded-2xl bg-navy-100/60', className)} />
}

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 36 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] } }),
}

export function Reveal({ children, className, delay = 0, y = 36, as = 'div' }: { children: ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'section' | 'li' }) {
  const C = motion[as]
  return (
    <C
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </C>
  )
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-[60vh]"
    >
      {children}
    </motion.main>
  )
}

export function SectionHeading({ eyebrow, title, subtitle, center, light, action }: { eyebrow?: string; title: string; subtitle?: string; center?: boolean; light?: boolean; action?: ReactNode }) {
  return (
    <div className={cn('mb-10 flex flex-col gap-4 md:mb-14', center ? 'items-center text-center' : 'md:flex-row md:items-end md:justify-between')}>
      <div className={cn('max-w-2xl', center && 'mx-auto')}>
        {eyebrow && <Reveal><span className="section-eyebrow">{eyebrow}</span></Reveal>}
        <Reveal delay={0.05}>
          <h2 className={cn('mt-3 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl', light ? 'text-white' : 'text-navy-800')}>{title}</h2>
        </Reveal>
        {subtitle && (
          <Reveal delay={0.1}>
            <p className={cn('mt-4 text-lg leading-relaxed', light ? 'text-navy-100' : 'text-navy-500')}>{subtitle}</p>
          </Reveal>
        )}
      </div>
      {action && <Reveal delay={0.15}>{action}</Reveal>}
    </div>
  )
}

export function CountUp({ to, suffix = '', lang }: { to: number; suffix?: string; lang: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true })
  const [v, setV] = useState(0)
  useEffect(() => {
    if (!inView) return
    const c = animate(0, to, { duration: 2.2, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => c.stop()
  }, [inView, to])
  return (
    <span ref={ref} className="tabular-nums">
      {new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : lang).format(v)}
      {suffix}
    </span>
  )
}

export function useCountdown(target?: string | null) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!target) return
    const i = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(i)
  }, [target])
  if (!target) return null
  const diff = new Date(target).getTime() - now
  if (diff <= 0) return null
  return {
    d: Math.floor(diff / 864e5),
    h: Math.floor((diff / 36e5) % 24),
    m: Math.floor((diff / 6e4) % 60),
    s: Math.floor((diff / 1e3) % 60),
  }
}

export function Countdown({ target, labels, compact, light }: { target?: string | null; labels: [string, string, string, string]; compact?: boolean; light?: boolean }) {
  const c = useCountdown(target)
  if (!c) return null
  const parts = [c.d, c.h, c.m, c.s]
  return (
    <div className="flex gap-2" dir="ltr">
      {parts.map((n, i) => (
        <div
          key={i}
          className={cn(
            'flex flex-col items-center rounded-2xl',
            compact ? 'min-w-11 px-2 py-1.5' : 'min-w-16 px-3 py-3',
            light ? 'bg-white/10 text-white ring-1 ring-white/15 backdrop-blur' : 'bg-navy-50 text-navy-800',
          )}
        >
          <AnimatePresence mode="popLayout">
            <motion.span
              key={n}
              initial={{ y: -12, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 12, opacity: 0 }}
              className={cn('font-latin font-black tabular-nums', compact ? 'text-base' : 'text-2xl')}
            >
              {String(n).padStart(2, '0')}
            </motion.span>
          </AnimatePresence>
          <span className={cn('font-bold opacity-70', compact ? 'text-[10px]' : 'text-xs')}>{labels[i]}</span>
        </div>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, label, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; disabled?: boolean }) {
  return (
    <label className={cn('inline-flex cursor-pointer items-center gap-3 select-none', disabled && 'opacity-50')}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-gold-400' : 'bg-navy-200')}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 600, damping: 32 }}
          className={cn('absolute top-0.5 size-5 rounded-full bg-white shadow', checked ? 'end-0.5' : 'start-0.5')}
        />
      </button>
      {label && <span className="text-sm font-semibold text-navy-800">{label}</span>}
    </label>
  )
}

export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean | 'xl'; footer?: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-navy-950/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            initial={{ y: 40, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className={cn(
              'relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl',
              wide === 'xl' ? 'sm:max-w-6xl' : wide ? 'sm:max-w-3xl' : 'sm:max-w-lg',
            )}
          >
            {title && (
              <div className="flex items-center justify-between gap-4 border-b border-navy-50 px-6 py-4">
                <h3 className="text-lg font-black text-navy-800">{title}</h3>
                <button onClick={onClose} className="rounded-full p-2 text-navy-400 hover:bg-navy-50 hover:text-navy-700" aria-label="close"><X className="size-5" /></button>
              </div>
            )}
            <div className="scrollbar-thin flex-1 overflow-y-auto p-6">{children}</div>
            {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-navy-50 bg-navy-50/40 px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function EmptyState({ title, text, action, icon }: { title: string; text?: string; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-navy-100 bg-white/50 px-6 py-16 text-center">
      <div className="mb-4 grid size-16 place-items-center rounded-2xl bg-gold-100 text-gold-700">{icon || <Sparkles className="size-7" />}</div>
      <h3 className="text-xl font-black text-navy-800">{title}</h3>
      {text && <p className="mt-2 max-w-md text-navy-500">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
