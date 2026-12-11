import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { MapPin } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { LANDMARKS, landmark, landmarkSrc } from '../lib/landmarks'
import { asset, cn, loc } from '../lib/utils'

/** Small "where is this?" label shown over a landmark photo. */
export function LandmarkCaption({ k, className }: { k: string; className?: string }) {
  const { lang } = useLang()
  const l = landmark(k)
  return (
    <span className={cn('inline-flex items-center gap-2 rounded-full bg-navy-950/40 px-3 py-1.5 text-xs font-bold text-white/90 ring-1 ring-white/15 backdrop-blur-md', className)}>
      <MapPin className="size-3.5 text-gold-400" />
      <span>{loc(l.name, lang)}</span>
      <span className="text-white/50">·</span>
      <span className="text-white/70">{loc(l.place, lang)}</span>
    </span>
  )
}

/**
 * A landmark photo filling its (relative) parent, with a brand-coloured overlay.
 * `parallax` drifts the photo while the section scrolls past.
 */
export function LandmarkBg({ k, overlay = 'navy', parallax = false, className }: { k: string; overlay?: 'navy' | 'deep' | 'side' | 'gold' | 'none'; parallax?: boolean; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '12%'])
  return (
    <div ref={ref} aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}>
      <motion.img
        src={asset(landmarkSrc(k))}
        alt=""
        loading="lazy"
        style={parallax && !reduce ? { y } : undefined}
        className={cn('absolute inset-0 size-full object-cover', parallax && 'inset-y-[-14%] h-[128%]')}
      />
      {overlay === 'navy' && <div className="absolute inset-0 bg-navy-900/75" />}
      {overlay === 'deep' && <div className="absolute inset-0 bg-gradient-to-b from-navy-950/80 via-navy-900/75 to-navy-900/90" />}
      {overlay === 'side' && <div className="absolute inset-0 bg-gradient-to-l from-navy-950/95 via-navy-900/80 to-navy-900/40 rtl:bg-gradient-to-r" />}
      {overlay === 'gold' && <div className="absolute inset-0 bg-gradient-to-l from-gold-400/95 via-gold-400/85 to-gold-300/60 rtl:bg-gradient-to-r" />}
    </div>
  )
}

const ALL_KEYS = LANDMARKS.map((l) => l.key)

/** Cross-fading, slowly zooming slideshow of landmark photos. */
export function LandmarkSlideshow({
  keys = ALL_KEYS,
  interval = 6500,
  overlay = 'hero',
  onChange,
  className,
}: {
  keys?: string[]
  interval?: number
  overlay?: 'hero' | 'panel'
  onChange?: (key: string, index: number) => void
  className?: string
}) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(0)
  const key = keys[i % keys.length]
  const cb = useRef(onChange)
  cb.current = onChange

  useEffect(() => {
    cb.current?.(key, i % keys.length)
    // warm the cache for the next photo so the cross-fade never shows a blank frame
    const next = new Image()
    next.src = asset(landmarkSrc(keys[(i + 1) % keys.length]))
    if (reduce) return
    const id = window.setTimeout(() => setI((x) => x + 1), interval)
    return () => window.clearTimeout(id)
  }, [i, key, keys, interval, reduce])

  return (
    <div aria-hidden className={cn('pointer-events-none absolute inset-0 overflow-hidden bg-navy-900', className)}>
      <AnimatePresence initial={false}>
        <motion.img
          key={key}
          src={asset(landmarkSrc(key))}
          alt=""
          className="absolute inset-0 size-full object-cover"
          initial={{ opacity: 0, scale: 1.16 }}
          animate={{ opacity: 1, scale: reduce ? 1.16 : 1.02 }}
          exit={{ opacity: 0 }}
          transition={{ opacity: { duration: 1.6, ease: 'easeInOut' }, scale: { duration: (interval + 1600) / 1000, ease: 'linear' } }}
        />
      </AnimatePresence>
      {overlay === 'hero' ? (
        <>
          <div className="absolute inset-0 bg-gradient-to-l from-navy-950/95 via-navy-900/80 to-navy-900/45 rtl:bg-gradient-to-r" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-950/70 via-transparent to-navy-950/40" />
        </>
      ) : (
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/95 via-navy-900/70 to-navy-900/40" />
      )}
    </div>
  )
}

/** Dots + caption controller paired with LandmarkSlideshow (purely informative). */
export function SlideDots({ count, active }: { count: number; active: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-hidden>
      {Array.from({ length: count }, (_, j) => (
        <span key={j} className={cn('h-1.5 rounded-full transition-all duration-700', j === active ? 'w-7 bg-gold-400' : 'w-1.5 bg-white/35')} />
      ))}
    </div>
  )
}
