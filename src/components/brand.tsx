import { motion } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { asset, cn } from '../lib/utils'

/** Full lock-up: the Arabic version for Arabic, the Turkish version for Turkish & English. */
export function Logo({ white, className }: { white?: boolean; className?: string }) {
  const { lang } = useLang()
  const file = `${lang === 'ar' ? 'logo-ar' : 'logo-tr'}${white ? '-white' : ''}.webp`
  return <img src={asset(`brand/${file}`)} alt="Orta Doğu Kültür Birliği" className={cn('h-auto select-none', className)} draggable={false} />
}

const NAVY = '#1A3263'
const GOLD = '#FFC570'

/**
 * The emblem redrawn as SVG so it can animate: two orbits (the region & the world),
 * gold arcs (people reaching up) and navy arches (heritage) drawing themselves in.
 */
export function AnimatedMark({ white, loop, className, delay = 0 }: { white?: boolean; loop?: boolean; className?: string; delay?: number }) {
  const base = white ? '#ffffff' : NAVY
  const rep = loop ? { repeat: Infinity, repeatType: 'reverse' as const, repeatDelay: 0.4 } : {}
  const draw = (d: number, dur = 1.1) => ({
    initial: { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { pathLength: { duration: dur, delay: delay + d, ease: [0.65, 0, 0.35, 1] as const, ...rep }, opacity: { duration: 0.2, delay: delay + d } },
  })
  return (
    <svg viewBox="-4 -4 508 740" className={cn('h-auto w-full overflow-visible', className)} aria-hidden>
      <defs>
        <clipPath id={`mk-clip-${white ? 'w' : 'n'}`}>
          <circle cx="165" cy="163" r="160" />
        </clipPath>
      </defs>
      {/* filled orbit */}
      <motion.circle
        cx="165" cy="163" r="163" fill={base}
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        style={{ transformOrigin: '165px 163px' }}
        transition={{ type: 'spring', stiffness: 120, damping: 14, delay: delay + 0.1, ...(loop ? { repeat: Infinity, repeatType: 'reverse', repeatDelay: 1.2 } : {}) }}
      />
      {/* map of the region inside */}
      <g clipPath={`url(#mk-clip-${white ? 'w' : 'n'})`}>
        <motion.image
          href={asset(white ? 'brand/map-navy.webp' : 'brand/map-gold.webp')}
          x="48" y="60" width="240" height="206"
          initial={{ clipPath: 'inset(0 100% 0 0)' }}
          animate={{ clipPath: 'inset(0 0% 0 0)' }}
          transition={{ duration: 1.2, delay: delay + 0.55, ease: 'easeOut', ...rep }}
        />
      </g>
      {/* open orbit */}
      <motion.circle cx="313" cy="163" r="151" fill="none" stroke={base} strokeWidth="27" {...draw(0.35, 1.3)} />
      {/* gold arcs */}
      <motion.path d="M14 357 A149 149 0 0 0 312 357" fill="none" stroke={GOLD} strokeWidth="28" {...draw(0.9)} />
      <motion.path d="M166 357 A149 149 0 0 0 464 357" fill="none" stroke={GOLD} strokeWidth="28" {...draw(1.05)} />
      {/* navy arches */}
      <motion.path d="M14 700 A149 149 0 0 1 312 700" fill="none" stroke={base} strokeWidth="28" {...draw(1.3)} />
      <motion.path d="M166 700 A149 149 0 0 1 464 700" fill="none" stroke={base} strokeWidth="28" {...draw(1.45)} />
    </svg>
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
