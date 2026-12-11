import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { CalendarDays, ChevronDown, HandHeart, Handshake, Landmark, Lightbulb, MapPin, Sparkles, Users } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { usePartners, usePosts, useSettings } from '../lib/api'
import { asset, cn, fmtDate, fmtTime, loc } from '../lib/utils'
import { CountUp, Countdown, DynIcon, PageTransition, Reveal, SectionHeading, Skeleton, routeOf } from '../components/ui'
import { Arrow, PostCard } from '../components/content'
import type { Post } from '../lib/types'
import { LandmarkBg, LandmarkCaption, LandmarkSlideshow, SlideDots } from '../components/landmarks'

const HERO_KEYS = ['harran', 'petra', 'aqsa', 'hagiasophia', 'giza', 'umayyad', 'isfahan', 'samarra', 'baalbek', 'balikligol', 'gobeklitepe']

function SplitWords({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  return (
    <span className={className}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="inline-block overflow-hidden pb-2 align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '110%', rotate: 4 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ duration: 0.9, delay: delay + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
          >
            {w}&nbsp;
          </motion.span>
        </span>
      ))}
    </span>
  )
}

const ORBIT = [
  { icon: Landmark, key: 'home.orbit.literature' },
  { icon: HandHeart, key: 'home.orbit.music' },
  { icon: Lightbulb, key: 'home.orbit.art' },
  { icon: Handshake, key: 'home.orbit.heritage' },
]

function Hero() {
  const { t, lang } = useLang()
  const { data: s } = useSettings()
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const yText = useTransform(scrollYProgress, [0, 1], [0, -80])
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0])
  const h = s!.hero
  const [slide, setSlide] = useState({ k: HERO_KEYS[0], i: 0 })

  return (
    <section ref={ref} className="relative -mt-px overflow-hidden bg-navy-800 text-white">
      <LandmarkSlideshow keys={HERO_KEYS} onChange={(k, i) => setSlide({ k, i })} />
      <div className="absolute inset-0 bg-stripes opacity-10" />

      <div className="container-x relative grid min-h-[calc(100svh-5rem)] items-center gap-12 pt-16 pb-36 lg:grid-cols-[1.2fr_.8fr] lg:gap-16 lg:pt-10">
        <motion.div style={{ y: yText, opacity: fade }}>
          <motion.span
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold text-gold-300 ring-1 ring-white/15 backdrop-blur"
          >
            <Sparkles className="size-4" /> {loc(h.eyebrow, lang)}
          </motion.span>
          <h1 className="mt-7 text-5xl leading-[1.15] font-black sm:text-6xl xl:text-[4.25rem]">
            <SplitWords text={loc(h.title, lang)} delay={0.15} />
            <br />
            <SplitWords text={loc(h.highlight, lang)} className="text-gradient-gold" delay={0.45} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.8 }}
            className="mt-6 max-w-xl text-lg leading-loose text-navy-100 md:text-xl"
          >
            {loc(h.subtitle, lang)}
          </motion.p>
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1, duration: 0.8 }} className="mt-10 flex flex-wrap gap-3">
            <Link to="/events" className="btn-gold group px-8 py-4 text-base">
              {loc(h.cta_primary, lang)}
              <Arrow className="size-5 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
            <Link to="/about" className="btn-outline-white px-8 py-4 text-base">{loc(h.cta_secondary, lang)}</Link>
          </motion.div>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }} className="mt-12 flex items-center gap-4">
            <div className="flex -space-x-3 rtl:space-x-reverse">
              {['ع', 'T', 'E', 'ک'].map((c, i) => (
                <span key={i} className={cn('grid size-11 place-items-center rounded-full text-sm font-black ring-4 ring-navy-800', i % 2 ? 'bg-gold-400 text-navy-900' : 'bg-white text-navy-800')}>{c}</span>
              ))}
            </div>
            <p className="text-sm font-bold text-navy-100">{t('home.heroSocial')}</p>
          </motion.div>
        </motion.div>

        <div className="relative mx-auto aspect-square w-full max-w-[270px] sm:max-w-[400px]">
          <motion.div className="absolute inset-0 rounded-full border border-white/15 bg-navy-900/25 backdrop-blur-[2px]" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
          <motion.div className="absolute inset-[9%] rounded-full border border-dashed border-gold-400/35 animate-spin-slow" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} />
          <motion.div className="absolute inset-[28%] rounded-full bg-gold-400/15 blur-3xl" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 6, repeat: Infinity }} />
          <div className="absolute inset-[23%_32%] animate-float">
            <motion.img
              src={asset('brand/mark-white.webp')}
              alt=""
              draggable={false}
              className="size-full select-none object-contain drop-shadow-[0_12px_30px_rgba(5,14,34,.45)]"
              initial={{ opacity: 0, scale: 0.8, clipPath: 'inset(0 0 100% 0)' }}
              animate={{ opacity: 1, scale: 1, clipPath: 'inset(0 0 0% 0)' }}
              transition={{ duration: 1.2, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          {ORBIT.map((o, i) => {
            const angle = (i / ORBIT.length) * Math.PI * 2 - Math.PI / 4
            const x = 50 + Math.cos(angle) * 50
            const y = 50 + Math.sin(angle) * 50
            return (
              <motion.div
                key={o.key}
                className="absolute"
                style={{ left: `${x}%`, top: `${y}%` }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.4 + i * 0.15, type: 'spring', stiffness: 200, damping: 14 }}
              >
                <motion.div
                  animate={{ y: [0, i % 2 ? 8 : -8, 0] }}
                  transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut' }}
                  className="-translate-x-1/2 -translate-y-1/2 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-sm font-black whitespace-nowrap text-navy-800 shadow-xl shadow-navy-950/30"
                >
                  <span className="grid size-7 place-items-center rounded-xl bg-gold-400 text-navy-900"><o.icon className="size-4" /></span>
                  {t(o.key)}
                </motion.div>
              </motion.div>
            )
          })}
        </div>
      </div>

      <div className="container-x pointer-events-none absolute inset-x-0 bottom-20 hidden items-center justify-between md:flex">
        <AnimatePresence mode="wait">
          <motion.div key={slide.k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5 }}>
            <LandmarkCaption k={slide.k} />
          </motion.div>
        </AnimatePresence>
        <SlideDots count={HERO_KEYS.length} active={slide.i} />
      </div>
      <motion.a
        href="#discover"
        className="absolute bottom-16 start-1/2 hidden -translate-x-1/2 flex-col items-center gap-1 text-xs font-bold text-navy-200 md:flex rtl:translate-x-1/2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {t('home.scroll')}
        <ChevronDown className="size-5" />
      </motion.a>
      <svg className="relative block h-14 w-full text-cream md:h-24" viewBox="0 0 1440 96" preserveAspectRatio="none" aria-hidden>
        <path fill="currentColor" d="M0 96V60C180 20 360 0 540 16s360 64 540 64 270-40 360-56v72Z" />
      </svg>
    </section>
  )
}

function Marquee() {
  const { t } = useLang()
  const words = (t('home.marquee', { returnObjects: true }) as unknown as string[]) || []
  // one half must be wider than any screen; the strip moves by exactly one half, so the loop never shows a gap
  const half = Array.from({ length: 3 }, () => words).flat()
  const Group = ({ hidden }: { hidden?: boolean }) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {half.map((w, i) => (
        <span key={i} className="flex shrink-0 items-center gap-10 pe-10 text-xl font-black text-navy-800 md:text-2xl">
          {w}
          <img src={asset('brand/mark.webp')} alt="" className="h-7 w-auto" />
        </span>
      ))}
    </div>
  )
  return (
    <div id="discover" className="relative -mt-2 overflow-hidden py-6">
      <div dir="ltr" className="-mx-8 -rotate-2 bg-gold-400 py-4 shadow-lg">
        <div className="flex w-max animate-marquee whitespace-nowrap hover:[animation-play-state:paused]">
          <Group />
          <Group hidden />
        </div>
      </div>
    </div>
  )
}

function AboutTeaser() {
  const { t, lang } = useLang()
  const { data: s } = useSettings()
  const a = s!.about
  return (
    <section className="container-x py-20 md:py-28">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <Reveal><span className="section-eyebrow">{t('home.aboutEyebrow')}</span></Reveal>
          <Reveal delay={0.05}><h2 className="mt-3 text-3xl font-black leading-tight text-navy-800 sm:text-4xl lg:text-5xl">{t('home.aboutTitle')}</h2></Reveal>
          <Reveal delay={0.1}><p className="mt-6 text-lg leading-loose text-navy-600">{loc(a.intro, lang)}</p></Reveal>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[{ k: 'about.vision', v: a.vision }, { k: 'about.mission', v: a.mission }].map((x, i) => (
              <Reveal key={x.k} delay={0.15 + i * 0.08}>
                <div className="h-full rounded-3xl border-s-4 border-gold-400 bg-white p-5 shadow-sm">
                  <h3 className="font-black text-navy-800">{t(x.k)}</h3>
                  <p className="mt-2 line-clamp-4 text-sm leading-relaxed text-navy-500">{loc(x.v, lang)}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal delay={0.3}>
            <Link to="/about" className="btn-navy group mt-9">
              {t('home.aboutCta')}
              <Arrow className="size-4 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
          </Reveal>
        </div>
        <div className="relative">
          <div className="absolute inset-0 -z-10 rounded-[3rem] bg-dots" />
          <div className="grid grid-cols-2 gap-4 sm:gap-5">
            {(a.goals?.length ? a.goals : a.values).slice(0, 4).map((v, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 50, rotate: i % 2 ? 3 : -3 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.8, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -8 }}
                className={cn('card group p-6 sm:p-7', i % 2 === 1 && 'mt-10', i === 0 && 'bg-navy-800 text-white', i === 3 && 'bg-gold-400')}
              >
                <div className={cn('mb-5 grid size-14 place-items-center rounded-2xl transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110',
                  i === 0 ? 'bg-gold-400 text-navy-900' : i === 3 ? 'bg-navy-800 text-gold-400' : 'bg-gold-100 text-navy-800')}>
                  <DynIcon name={v.icon} className="size-7" />
                </div>
                <h3 className={cn('text-xl font-black', i === 0 ? 'text-white' : 'text-navy-800')}>{loc(v.title, lang)}</h3>
                {loc(v.text, lang) && <p className={cn('mt-2 line-clamp-4 text-sm leading-relaxed', i === 0 ? 'text-navy-100' : i === 3 ? 'text-navy-800/80' : 'text-navy-500')}>{loc(v.text, lang)}</p>}
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function Stats() {
  const { lang } = useLang()
  const { data: s } = useSettings()
  return (
    <section className="relative overflow-hidden bg-navy-800 py-20 text-white md:py-28">
      <LandmarkBg k="giza" overlay="deep" parallax />
      <div className="absolute inset-0 bg-stripes opacity-30" />
      <LandmarkCaption k="giza" className="absolute bottom-4 end-4 hidden md:inline-flex" />
      <div className="container-x relative grid grid-cols-2 gap-8 lg:grid-cols-4">
        {s!.stats.map((st, i) => (
          <Reveal key={i} delay={i * 0.1} className="text-center">
            <div className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-white/10 text-gold-400 ring-1 ring-white/15"><DynIcon name={st.icon} className="size-7" /></div>
            <div className="text-4xl font-black text-gold-400 md:text-6xl"><CountUp to={st.value} suffix={st.suffix} lang={lang} /></div>
            <div className="mt-2 font-bold text-navy-100">{loc(st.label, lang)}</div>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function FeaturedEvent({ post }: { post: Post }) {
  const { t, lang } = useLang()
  const href = `/${routeOf(post.type)}/${post.slug}`
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-[2rem] bg-navy-900 text-white shadow-2xl"
    >
      <img src={asset(post.cover_url)} alt="" className="absolute inset-0 size-full object-cover opacity-60 transition-transform duration-[2s] group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/10" />
      <div className="relative flex min-h-[460px] flex-col justify-end p-7 md:p-12">
        <span className="chip mb-4 w-fit bg-gold-400 text-navy-900">{t('home.nextEvent')}</span>
        <h3 className="max-w-2xl text-3xl font-black leading-tight md:text-5xl">{loc(post.title, lang)}</h3>
        <p className="mt-4 max-w-xl line-clamp-2 text-navy-100">{loc(post.excerpt, lang)}</p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-navy-100">
          <span className="flex items-center gap-2"><CalendarDays className="size-4 text-gold-400" />{fmtDate(post.starts_at, lang, { weekday: 'long', day: 'numeric', month: 'long' })} — {fmtTime(post.starts_at, lang)}</span>
          {loc(post.location, lang) && <span className="flex items-center gap-2"><MapPin className="size-4 text-gold-400" />{loc(post.location, lang)}</span>}
        </div>
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <Countdown target={post.starts_at} light labels={[t('time.days'), t('time.hours'), t('time.minutes'), t('time.seconds')]} />
          <Link to={href} className="btn-gold group/b w-fit px-8 py-4">
            {post.form_id ? t('post.registerNow') : t('common.readMore')}
            <Arrow className="size-5 transition group-hover/b:translate-x-1 rtl:group-hover/b:-translate-x-1" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

function Events() {
  const { t } = useLang()
  const { data: upcoming, isLoading } = usePosts({ type: 'event', when: 'upcoming', limit: 4 })
  const { data: recent } = usePosts({ type: 'event', limit: 3 })
  const [first, ...rest] = upcoming?.length ? upcoming : recent || []
  if (!isLoading && !first) return null
  return (
    <section className="container-x py-20 md:py-28">
      <SectionHeading
        eyebrow={t('home.eventsEyebrow')}
        title={t('home.eventsTitle')}
        subtitle={t('home.eventsSubtitle')}
        action={<Link to="/events" className="btn-ghost text-navy-700">{t('common.viewAll')}<Arrow className="size-4" /></Link>}
      />
      {isLoading ? (
        <Skeleton className="h-[460px]" />
      ) : first ? (
        <div className="space-y-8">
          <FeaturedEvent post={first} />
          {rest.length > 0 && (
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {rest.slice(0, 3).map((p, i) => <PostCard key={p.id} post={p} i={i} />)}
            </div>
          )}
        </div>
      ) : null}
    </section>
  )
}

function News() {
  const { t } = useLang()
  const { data, isLoading } = usePosts({ type: 'news', limit: 3 })
  if (!isLoading && !data?.length) return null
  return (
    <section className="relative bg-white py-20 md:py-28">
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-cream to-white" />
      <div className="container-x relative">
        <SectionHeading
          eyebrow={t('home.newsEyebrow')}
          title={t('home.newsTitle')}
          action={<Link to="/news" className="btn-ghost text-navy-700">{t('common.viewAll')}<Arrow className="size-4" /></Link>}
        />
        <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {isLoading
            ? [0, 1, 2].map((i) => <Skeleton key={i} className="h-[420px]" />)
            : data?.map((p, i) => <PostCard key={p.id} post={p} i={i} />)}
        </div>
      </div>
    </section>
  )
}

function Activities() {
  const { t, lang } = useLang()
  const { data } = usePosts({ type: 'activity', limit: 8 })
  if (!data?.length) return null
  return (
    <section className="overflow-hidden py-20 md:py-28">
      <div className="container-x">
        <SectionHeading
          eyebrow={t('home.activitiesEyebrow')}
          title={t('home.activitiesTitle')}
          subtitle={t('home.activitiesSubtitle')}
          action={<Link to="/activities" className="btn-ghost text-navy-700">{t('common.viewAll')}<Arrow className="size-4" /></Link>}
        />
      </div>
      <div className="scrollbar-thin flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-6 sm:px-6 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))]">
        {data.map((p, i) => (
          <motion.div key={p.id} initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.7 }} className="w-[300px] shrink-0 snap-start sm:w-[360px]">
            <Link to={`/activities/${p.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[2rem] shadow-xl">
              <img src={asset(p.cover_url)} alt="" loading="lazy" className="absolute inset-0 size-full object-cover transition-transform duration-[1.2s] group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 text-white">
                {loc(p.category, lang) && <span className="chip mb-3 bg-white/15 text-white backdrop-blur">{loc(p.category, lang)}</span>}
                <h3 className="text-2xl font-black leading-snug">{loc(p.title, lang)}</h3>
                <p className="mt-2 line-clamp-2 max-h-0 text-sm text-navy-100 opacity-0 transition-all duration-500 group-hover:max-h-20 group-hover:opacity-100">{loc(p.excerpt, lang)}</p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-black text-gold-400">{t('common.readMore')}<Arrow className="size-4" /></span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  )
}

function Partners() {
  const { t, lang } = useLang()
  const { data } = usePartners()
  if (!data?.length) return null
  // each half repeats the logos until it is wider than the screen; the strip moves by exactly one half
  const half = Array.from({ length: Math.max(3, Math.ceil(14 / data.length)) }, () => data).flat()
  return (
    <section className="bg-white py-16">
      <div className="container-x mb-8 text-center"><span className="section-eyebrow">{t('home.partners')}</span></div>
      <div dir="ltr" className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
        <div className="flex w-max animate-marquee items-center hover:[animation-play-state:paused]">
          {[0, 1].map((g) => (
            <div key={g} className="flex shrink-0 items-center" aria-hidden={g === 1 || undefined}>
              {half.map((p, i) => (
                <a key={i} href={p.url || undefined} target="_blank" rel="noreferrer" tabIndex={g === 1 ? -1 : undefined} className="flex h-16 shrink-0 items-center pe-14 grayscale transition hover:grayscale-0">
                  {p.logo_url ? <img src={asset(p.logo_url)} alt={loc(p.name, lang)} className="max-h-16 w-auto max-w-[160px] object-contain" /> : <span className="text-xl font-black text-navy-300">{loc(p.name, lang)}</span>}
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function JoinCta() {
  const { t } = useLang()
  return (
    <section className="container-x py-20">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}
        className="relative overflow-hidden rounded-[2.5rem] bg-gold-400 px-8 py-14 md:px-16 md:py-20"
      >
        <LandmarkBg k="isfahan" overlay="gold" parallax />
        <motion.div className="absolute -bottom-20 -start-20 size-72 rounded-full border-[30px] border-navy-800/10" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }} />
        <div className="relative grid items-center gap-10 md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-3xl font-black leading-tight text-navy-900 md:text-5xl">{t('home.ctaTitle')}</h2>
            <p className="mt-4 max-w-xl text-lg font-semibold text-navy-800/80">{t('home.ctaText')}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/f/membership" className="btn-navy px-8 py-4 text-base"><Users className="size-5" />{t('home.ctaPrimary')}</Link>
            <Link to="/contact" className="btn border-2 border-navy-800 px-8 py-4 text-base text-navy-800 hover:bg-navy-800 hover:text-white">{t('home.ctaSecondary')}</Link>
          </div>
        </div>
      </motion.div>
    </section>
  )
}

export default function Home() {
  return (
    <PageTransition>
      <Hero />
      <Marquee />
      <AboutTeaser />
      <Stats />
      <Events />
      <News />
      <Activities />
      <Partners />
      <JoinCta />
    </PageTransition>
  )
}
