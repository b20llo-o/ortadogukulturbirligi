import { motion } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { asset, cn } from '../lib/utils'

/** Full lock-up: the Arabic version for Arabic, the Turkish version for Turkish & English. */
export function Logo({ white, className }: { white?: boolean; className?: string }) {
  const { lang } = useLang()
  const file = `${lang === 'ar' ? 'logo-ar' : 'logo-tr'}${white ? '-white' : ''}.webp`
  return <img src={asset(`brand/${file}`)} alt="Orta Doğu Kültür Birliği" className={cn('select-none', className)} draggable={false} />
}


/**
 * The real emblem artwork, revealed top-to-bottom on first paint.
 * With `loop` it breathes gently (used as the loading indicator).
 */
export function AnimatedMark({ white, loop, className, delay = 0 }: { white?: boolean; loop?: boolean; className?: string; delay?: number }) {
  const src = asset(white ? 'brand/mark-white.webp' : 'brand/mark.webp')
  const cls = cn('h-auto w-full select-none', className)
  if (loop) {
    return (
      <motion.img
        src={src} alt="" aria-hidden draggable={false} className={cls}
        initial={{ opacity: 0.45, scale: 0.94 }}
        animate={{ opacity: [0.45, 1, 0.45], scale: [0.94, 1, 0.94] }}
        transition={{ duration: 1.8, delay, repeat: Infinity, ease: 'easeInOut' }}
      />
    )
  }
  return (
    <motion.img
      src={src} alt="" aria-hidden draggable={false} className={cls}
      initial={{ opacity: 0, scale: 0.85, clipPath: 'inset(0 0 100% 0)' }}
      animate={{ opacity: 1, scale: 1, clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 1.2, delay, ease: [0.22, 1, 0.36, 1] }}
    />
  )
}

/** Striped regional map used as a decorative, slowly-drifting texture. */
export function MapStripes({ color = 'gold', className, delay = 0 }: { color?: 'gold' | 'navy' | 'white'; className?: string; delay?: number }) {
  return (
    <motion.img
      src={asset(`brand/map-${color}.webp`)}
      alt=""
      aria-hidden
      draggable={false}
      className={cn('pointer-events-none select-none', className)}
      // only the clip animates, so an opacity-* class on the element keeps working
      initial={{ clipPath: 'inset(0 0 100% 0)' }}
      animate={{ clipPath: 'inset(0 0 0% 0)' }}
      transition={{ duration: 1.6, delay, ease: [0.65, 0, 0.35, 1] }}
    />
  )
}
