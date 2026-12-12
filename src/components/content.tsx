import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CalendarDays, ChevronLeft, ChevronRight, Clock, Copy, Home, MapPin, Play, Share2, X } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { LandmarkBg, LandmarkCaption } from './landmarks'
import type { Post } from '../lib/types'
import { asset, cn, fmtDate, fmtTime, isVideo, loc } from '../lib/utils'
import { MapStripes } from './brand'
import { FacebookIcon } from './brandIcons'
import { routeOf } from './ui'

export function Arrow({ className }: { className?: string }) {
  const { isRtl } = useLang()
  const I = isRtl ? ArrowLeft : ArrowRight
  return <I className={className} />
}

export function typeChip(type: Post['type']) {
  return type === 'event' ? 'bg-gold-400 text-navy-900' : type === 'news' ? 'bg-navy-700 text-white' : 'bg-white text-navy-800'
}

/**
 * A cover shown whole at Instagram-post size (4:5). Images of another shape are
 * letterboxed over a blurred copy of themselves instead of being cropped.
 */
export function Poster({ src, className, imgClassName, eager }: { src: string | null | undefined; className?: string; imgClassName?: string; eager?: boolean }) {
  const url = asset(src)
  return (
    <div className={cn('relative aspect-[4/5] overflow-hidden bg-navy-900', className)}>
      <img src={url} alt="" aria-hidden loading={eager ? undefined : 'lazy'} className="absolute inset-0 size-full scale-110 object-cover opacity-60 blur-2xl" />
      <img src={url} alt="" loading={eager ? undefined : 'lazy'} className={cn('relative size-full object-contain', imgClassName)} />
    </div>
  )
}

export function isUpcoming(p: Post) {
  const end = p.ends_at || p.starts_at
  return !!end && new Date(end).getTime() > Date.now()
}

export function PostCard({ post, i = 0, variant = 'default' }: { post: Post; i?: number; variant?: 'default' | 'wide' }) {
  const { t, lang } = useLang()
  const href = `/${routeOf(post.type)}/${post.slug}`
  const date = post.type === 'event' && post.starts_at ? post.starts_at : post.published_at
  const d = new Date(date)
  const upcoming = post.type === 'event' && isUpcoming(post)
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.7, delay: (i % 3) * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className={cn('group card relative flex h-full flex-col overflow-hidden transition-shadow duration-500 hover:shadow-[0_30px_60px_-20px_rgba(13,28,61,.35)]', variant === 'wide' && 'md:flex-row')}
    >
      <Link to={href} className={cn('relative block overflow-hidden', variant === 'wide' && 'md:w-1/2')}>
        <Poster src={post.cover_url} imgClassName="transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
        <span className={cn('chip absolute start-4 top-4 shadow-lg', typeChip(post.type))}>{t(`types.${post.type}`)}</span>
        {post.type === 'event' && post.starts_at && (
          <div className="absolute end-4 top-4 flex flex-col items-center rounded-2xl bg-white/95 px-3 py-2 text-navy-800 shadow-lg backdrop-blur">
            <span className="font-latin text-2xl leading-none font-black">{d.getDate()}</span>
            <span className="text-[11px] font-bold text-gold-700">{fmtDate(d, lang, { month: 'short' })}</span>
          </div>
        )}
        {upcoming && post.form_id && (
          <span className="chip absolute bottom-4 start-4 bg-emerald-500 text-white shadow-lg">
            <span className="relative flex size-2"><span className="absolute inline-flex size-full animate-ping rounded-full bg-white opacity-75" /><span className="relative inline-flex size-2 rounded-full bg-white" /></span>
            {t('post.registrationOpen')}
          </span>
        )}
      </Link>
      <div className={cn('flex flex-1 flex-col p-6', variant === 'wide' && 'md:p-10 md:justify-center')}>
        <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-navy-400">
          <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5 text-gold-600" />{fmtDate(date, lang)}</span>
          {post.type === 'event' && post.starts_at && <span className="flex items-center gap-1.5"><Clock className="size-3.5 text-gold-600" />{fmtTime(post.starts_at, lang)}</span>}
          {loc(post.location, lang) && <span className="flex items-center gap-1.5"><MapPin className="size-3.5 text-gold-600" />{loc(post.location, lang)}</span>}
        </div>
        <Link to={href}>
          <h3 className={cn('font-black leading-snug text-navy-800 transition-colors group-hover:text-navy-600', variant === 'wide' ? 'text-2xl md:text-3xl' : 'text-xl')}>
            {loc(post.title, lang)}
          </h3>
        </Link>
        <p className={cn('mt-3 flex-1 leading-relaxed text-navy-500', variant === 'wide' ? 'line-clamp-4' : 'line-clamp-3')}>{loc(post.excerpt, lang)}</p>
        <div className="mt-6 flex items-center justify-between">
          <Link to={href} className="group/btn inline-flex items-center gap-2 font-extrabold text-navy-700">
            <span className="relative">
              {t('common.readMore')}
              <span className="absolute -bottom-1 start-0 h-0.5 w-0 bg-gold-400 transition-all duration-300 group-hover/btn:w-full" />
            </span>
            <span className="grid size-8 place-items-center rounded-full bg-gold-100 text-navy-800 transition-all duration-300 group-hover/btn:bg-gold-400 group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1">
              <Arrow className="size-4" />
            </span>
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

export function PageHeader({ title, subtitle, crumbs, children, landmark }: { title: string; subtitle?: string; crumbs?: { to?: string; label: string }[]; children?: ReactNode; landmark?: string }) {
  const { t } = useLang()
  return (
    <section className="relative overflow-hidden bg-navy-800 pb-20 pt-14 text-white md:pb-28 md:pt-20">
      {landmark ? (
        <>
          <motion.div className="absolute inset-0" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}>
            <LandmarkBg k={landmark} overlay="side" />
          </motion.div>
          <div className="absolute inset-0 bg-stripes opacity-25" />
          <LandmarkCaption k={landmark} className="absolute bottom-16 end-4 hidden md:inline-flex md:bottom-24 lg:end-8" />
        </>
      ) : (
        <>
          <div className="absolute inset-0 bg-stripes opacity-60" />
          <MapStripes color="gold" className="absolute -end-24 top-1/2 w-[560px] max-w-none -translate-y-1/2 opacity-20" delay={0.2} />
        </>
      )}
      <motion.div className="absolute -start-28 -top-28 size-80 rounded-full border-[28px] border-gold-400/15" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.4, ease: 'easeOut' }} />
      <div className="container-x relative">
        {crumbs && (
          <motion.nav initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-6 flex flex-wrap items-center gap-2 text-sm font-bold text-navy-200">
            <Link to="/" className="flex items-center gap-1 hover:text-gold-300"><Home className="size-4" />{t('nav.home')}</Link>
            {crumbs.map((c, i) => (
              <span key={i} className="flex items-center gap-2">
                <ChevronLeft className="size-4 opacity-50 ltr:rotate-180" />
                {c.to ? <Link to={c.to} className="hover:text-gold-300">{c.label}</Link> : <span className="text-gold-300">{c.label}</span>}
              </span>
            ))}
          </motion.nav>
        )}
        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-4xl text-4xl font-black leading-tight md:text-6xl"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }} className="mt-5 max-w-2xl text-lg leading-relaxed text-navy-100 md:text-xl">
            {subtitle}
          </motion.p>
        )}
        {children}
      </div>
      <svg className="absolute -bottom-px inset-x-0 h-12 w-full text-cream md:h-20" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0 80V40C240 0 480 0 720 30s480 50 720 10v40Z" />
      </svg>
    </section>
  )
}

export function ShareBar({ title }: { title: string }) {
  const { t } = useLang()
  const url = window.location.href
  const enc = encodeURIComponent
  const copy = async () => {
    await navigator.clipboard.writeText(url)
    toast.success(t('common.linkCopied'))
  }
  const native = async () => {
    if (navigator.share) await navigator.share({ title, url }).catch(() => {})
    else copy()
  }
  const btn = 'grid size-10 place-items-center rounded-full bg-navy-50 text-navy-700 transition hover:-translate-y-0.5 hover:bg-gold-400 hover:text-navy-900'
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="me-1 text-sm font-black text-navy-700">{t('common.share')}</span>
      <a className={btn} href={`https://wa.me/?text=${enc(`${title} ${url}`)}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
      </a>
      <a className={btn} href={`https://x.com/intent/post?text=${enc(title)}&url=${enc(url)}`} target="_blank" rel="noreferrer" aria-label="X">
        <svg viewBox="0 0 24 24" className="size-4" fill="currentColor"><path d="M18.9 2H22l-7.4 8.5L23.3 22h-6.8l-5.3-6.9L5 22H1.9l7.9-9L1.4 2h7l4.8 6.3L18.9 2Z" /></svg>
      </a>
      <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noreferrer" aria-label="Facebook"><FacebookIcon className="size-4" /></a>
      <button className={btn} onClick={copy} aria-label="copy"><Copy className="size-4" /></button>
      <button className={btn} onClick={native} aria-label="share"><Share2 className="size-4" /></button>
    </div>
  )
}

export function Gallery({ images }: { images: string[] }) {
  const [idx, setIdx] = useState<number | null>(null)
  const { isRtl } = useLang()
  if (!images?.length) return null
  const go = (d: number) => setIdx((i) => (i === null ? null : (i + d + images.length) % images.length))
  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((src, i) => (
          <motion.button
            key={src + i}
            onClick={() => setIdx(i)}
            initial={{ opacity: 0, scale: 0.92 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className={cn('group relative overflow-hidden rounded-2xl', i === 0 && images.length > 2 && 'col-span-2 row-span-2')}
          >
            {isVideo(src) ? (
              <video src={`${asset(src)}#t=0.5`} muted playsInline preload="metadata" className="aspect-square size-full object-cover transition duration-700 group-hover:scale-110" />
            ) : (
              <img src={asset(src)} alt="" loading="lazy" className="aspect-square size-full object-cover transition duration-700 group-hover:scale-110" />
            )}
            <span className="absolute inset-0 bg-navy-900/0 transition group-hover:bg-navy-900/25" />
            {isVideo(src) && (
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid size-14 place-items-center rounded-full bg-white/90 text-navy-800 shadow-xl transition group-hover:scale-110"><Play className="size-6 translate-x-0.5 fill-current" /></span>
              </span>
            )}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {idx !== null && (
          <motion.div className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/95 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIdx(null)}>
            <button className="absolute end-5 top-5 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" aria-label="close"><X /></button>
            <button className="absolute left-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); go(isRtl ? 1 : -1) }} aria-label="prev"><ChevronLeft /></button>
            <AnimatePresence mode="wait">
              {isVideo(images[idx]) ? (
                <motion.video key={idx} src={asset(images[idx])} controls autoPlay playsInline className="max-h-[85vh] max-w-full rounded-2xl bg-black shadow-2xl" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} onClick={(e) => e.stopPropagation()} />
              ) : (
                <motion.img key={idx} src={asset(images[idx])} alt="" className="max-h-[85vh] max-w-full rounded-2xl shadow-2xl" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} onClick={(e) => e.stopPropagation()} />
              )}
            </AnimatePresence>
            <button className="absolute right-4 rounded-full bg-white/10 p-3 text-white hover:bg-white/20" onClick={(e) => { e.stopPropagation(); go(isRtl ? -1 : 1) }} aria-label="next"><ChevronRight /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
