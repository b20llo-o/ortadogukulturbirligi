import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import {
  ArrowUp, Camera, ChevronDown, Globe, Mail, MapPin, Megaphone, Menu, Phone, Send, UserPlus, X as XIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { useSettings } from '../lib/api'
import { supabase } from '../lib/supabase'
import { asset, cn, loc } from '../lib/utils'
import { LANDMARKS, landmarkSrc } from '../lib/landmarks'
import { Modal } from './ui'
import type { Lang } from '../lib/types'
import { Logo, MapStripes } from './brand'
import { FacebookIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from './brandIcons'

const NAV = [
  { to: '/', key: 'nav.home' },
  { to: '/about', key: 'nav.about' },
  { to: '/news', key: 'nav.news' },
  { to: '/events', key: 'nav.events' },
  { to: '/activities', key: 'nav.activities' },
  { to: '/contact', key: 'nav.contact' },
]

const LANG_LABEL: Record<Lang, string> = { ar: 'العربية', tr: 'Türkçe', en: 'English' }

export function LangSwitcher({ light, compact }: { light?: boolean; compact?: boolean }) {
  const { lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        className={cn(
          'flex items-center gap-1.5 rounded-full px-3 py-2 text-sm font-bold transition',
          light ? 'text-white hover:bg-white/10' : 'text-navy-700 hover:bg-navy-50',
        )}
        aria-label="language"
      >
        <Globe className="size-4" />
        {!compact && <span>{LANG_LABEL[lang]}</span>}
        <ChevronDown className={cn('size-3.5 transition', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            className="absolute end-0 top-full z-50 mt-2 w-40 overflow-hidden rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-navy-900/5"
          >
            {(Object.keys(LANG_LABEL) as Lang[]).map((l) => (
              <button
                key={l}
                onMouseDown={() => { setLang(l); setOpen(false) }}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-bold transition',
                  l === lang ? 'bg-gold-100 text-navy-800' : 'text-navy-600 hover:bg-navy-50',
                  l === 'ar' ? 'font-sans' : 'font-latin',
                )}
              >
                {LANG_LABEL[l]}
                <span className="font-latin text-[10px] uppercase opacity-50">{l}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Announcement() {
  const { lang } = useLang()
  const { data } = useSettings()
  const [hidden, setHidden] = useState(() => sessionStorage.getItem('odkb-ann') === '1')
  const a = data?.announcement
  if (!a?.enabled || hidden || !loc(a.text, lang)) return null
  const inner = (
    <span className="flex items-center justify-center gap-2">
      <Megaphone className="size-4 shrink-0 text-gold-400" />
      <span className="truncate">{loc(a.text, lang)}</span>
    </span>
  )
  return (
    <div className="relative z-[61] bg-navy-950 px-10 py-2 text-center text-xs font-bold text-white sm:text-sm">
      {a.url ? (a.url.startsWith('/') ? <Link to={a.url} className="hover:text-gold-300">{inner}</Link> : <a href={a.url} target="_blank" rel="noreferrer" className="hover:text-gold-300">{inner}</a>) : inner}
      <button onClick={() => { sessionStorage.setItem('odkb-ann', '1'); setHidden(true) }} className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full p-1 opacity-60 hover:opacity-100" aria-label="close">
        <XIcon className="size-3.5" />
      </button>
    </div>
  )
}

function Navbar() {
  const { t, isRtl } = useLang()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const onDark = pathname === '/' && !scrolled

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-[60] transition-all duration-500',
          scrolled ? 'bg-white/85 shadow-[0_8px_30px_-12px_rgba(13,28,61,.25)] backdrop-blur-xl' : pathname === '/' ? 'bg-navy-800' : 'bg-cream',
        )}
      >
        <nav className={cn('container-x flex items-center justify-between transition-all duration-500', scrolled ? 'h-16' : 'h-20')}>
          <Link to="/" className="flex items-center" aria-label="home">
            <Logo white={onDark} className={cn('w-auto transition-all duration-500', scrolled ? 'h-10' : 'h-12')} />
          </Link>
          <ul className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end={n.to === '/'}
                  className={({ isActive }) =>
                    cn(
                      'relative rounded-full px-4 py-2 text-[15px] font-bold transition',
                      onDark ? 'text-white/85 hover:text-white' : 'text-navy-600 hover:text-navy-900',
                      isActive && (onDark ? 'text-white' : 'text-navy-900'),
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {t(n.key)}
                      {isActive && (
                        <motion.span layoutId="nav-pill" className={cn('absolute inset-x-3 -bottom-0.5 h-[3px] rounded-full', 'bg-gold-400')} transition={{ type: 'spring', stiffness: 500, damping: 35 }} />
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2">
            <LangSwitcher light={onDark} compact={false} />
            <Link to="/f/membership" className="btn-gold btn-sm hidden sm:inline-flex">{t('nav.join')}</Link>
            <button onClick={() => setOpen(true)} className={cn('rounded-full p-2 lg:hidden', onDark ? 'text-white' : 'text-navy-800')} aria-label="menu">
              <Menu className="size-6" />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[70] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm" onClick={() => setOpen(false)} />
            <motion.aside
              initial={{ x: isRtl ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRtl ? '-100%' : '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 34 }}
              className="absolute inset-y-0 end-0 flex w-[82%] max-w-sm flex-col overflow-hidden bg-navy-800 p-6 text-white"
            >
              <MapStripes color="gold" className="absolute -bottom-10 -start-20 w-[140%] opacity-10" />
              <div className="relative flex items-center justify-between">
                <Logo white className="w-24" />
                <button onClick={() => setOpen(false)} className="rounded-full p-2 hover:bg-white/10" aria-label="close"><XIcon className="size-6" /></button>
              </div>
              <ul className="relative mt-10 space-y-1">
                {NAV.map((n, i) => (
                  <motion.li key={n.to} initial={{ opacity: 0, x: isRtl ? -30 : 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.05 }}>
                    <NavLink to={n.to} end={n.to === '/'} className={({ isActive }) => cn('block rounded-2xl px-4 py-3 text-xl font-black transition', isActive ? 'bg-gold-400 text-navy-900' : 'hover:bg-white/10')}>
                      {t(n.key)}
                    </NavLink>
                  </motion.li>
                ))}
              </ul>
              <div className="relative mt-auto"><LangSwitcher light /></div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

const SOCIAL_ICONS: Record<string, React.ComponentType<{ className?: string }>> = { instagram: InstagramIcon, facebook: FacebookIcon, youtube: YoutubeIcon, linkedin: LinkedinIcon, telegram: Send }

function XLogo({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M18.9 2H22l-7.4 8.5L23.3 22h-6.8l-5.3-6.9L5 22H1.9l7.9-9L1.4 2h7l4.8 6.3L18.9 2Zm-1.2 18h1.9L7.4 3.9H5.4L17.7 20Z" /></svg>
}
function WaLogo({ className }: { className?: string }) {
  return <svg viewBox="0 0 24 24" className={className} fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
}

export function SocialLinks({ socials, className }: { socials?: Record<string, string>; className?: string }) {
  const entries = Object.entries(socials || {}).filter(([, v]) => !!v)
  if (!entries.length) return null
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {entries.map(([k, v]) => {
        const I = SOCIAL_ICONS[k]
        const href = k === 'whatsapp' && !v.startsWith('http') ? `https://wa.me/${v.replace(/\D/g, '')}` : v
        return (
          <a key={k} href={href} target="_blank" rel="noreferrer" aria-label={k}
            className="grid size-10 place-items-center rounded-full bg-white/10 text-white transition hover:-translate-y-1 hover:bg-gold-400 hover:text-navy-900">
            {k === 'x' ? <XLogo className="size-4" /> : k === 'whatsapp' ? <WaLogo className="size-4" /> : I ? <I className="size-4" /> : <Globe className="size-4" />}
          </a>
        )
      })}
    </div>
  )
}

function Newsletter() {
  const { t, lang } = useLang()
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error(t('form.errEmail'))
    setBusy(true)
    const { error } = await supabase.from('subscribers').insert({ email: email.trim().toLowerCase(), lang })
    setBusy(false)
    if (error && error.code !== '23505') return toast.error(t('errors.generic'))
    toast.success(t('footer.subscribed'))
    setEmail('')
  }
  return (
    <form onSubmit={submit} className="flex w-full max-w-md gap-2 rounded-full bg-white/10 p-1.5 ring-1 ring-white/15 focus-within:ring-gold-400">
      <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder={t('footer.emailPlaceholder')}
        className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/50 outline-none" />
      <button disabled={busy} className="btn-gold btn-sm">{t('footer.subscribe')}</button>
    </form>
  )
}

/** Attribution for the landmark photographs (required by their CC licences). */
function PhotoCredits() {
  const { t, lang } = useLang()
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 hover:text-gold-300"><Camera className="size-4" />{t('footer.credits')}</button>
      <Modal open={open} onClose={() => setOpen(false)} title={t('footer.creditsTitle')} wide>
        <p className="mb-5 text-sm text-navy-500">{t('footer.creditsText')}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {LANDMARKS.map((l) => (
            <a key={l.key} href={l.source} target="_blank" rel="noreferrer" className="group flex gap-3 rounded-2xl border border-navy-50 p-2 transition hover:border-gold-300 hover:bg-cream">
              <img src={asset(landmarkSrc(l.key))} alt="" loading="lazy" className="h-16 w-24 shrink-0 rounded-xl object-cover" />
              <div className="min-w-0 text-sm">
                <div className="font-black text-navy-800">{loc(l.name, lang)}</div>
                <div className="text-navy-500">{loc(l.place, lang)}</div>
                <div className="mt-0.5 truncate font-latin text-xs text-navy-400" dir="ltr">© {l.author} · {l.license}</div>
              </div>
            </a>
          ))}
        </div>
      </Modal>
    </>
  )
}

function Footer() {
  const { t, lang } = useLang()
  const { data: s } = useSettings()
  const g = s?.general
  const base = import.meta.env.BASE_URL
  return (
    <footer className="relative overflow-hidden bg-navy-900 text-white">
      <div className="h-1 bg-gradient-to-r from-gold-600 via-gold-300 to-gold-600" />
      <div className="absolute inset-0 top-1 bg-stripes opacity-20" />
      <div className="pointer-events-none absolute -top-40 start-1/2 size-[520px] -translate-x-1/2 rounded-full bg-gold-400/10 blur-3xl rtl:translate-x-1/2" />
      <div className="container-x relative">
        <div className="grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-[1.35fr_.8fr_1fr_1.35fr] lg:gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-5">
              <img src={`${base}brand/badge.webp`} alt="" className="size-24 shrink-0 animate-[spin_16s_linear_infinite] drop-shadow-[0_10px_25px_rgba(0,0,0,.35)]" />
              <Logo white className="h-16 w-auto" />
            </div>
            <p className="mt-6 max-w-sm leading-relaxed text-navy-200">{loc(g?.tagline, lang)}</p>
            <SocialLinks socials={g?.socials} className="mt-6" />
          </div>

          {/* Links */}
          <div>
            <h4 className="mb-5 flex items-center gap-2 text-base font-black text-gold-400"><span className="h-px w-6 bg-gold-400" />{t('footer.explore')}</h4>
            <ul className="space-y-3">
              {NAV.slice(1).map((n) => (
                <li key={n.to}><Link to={n.to} className="text-navy-100 transition hover:text-gold-300">{t(n.key)}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="mb-5 flex items-center gap-2 text-base font-black text-gold-400"><span className="h-px w-6 bg-gold-400" />{t('footer.contact')}</h4>
            <ul className="space-y-4 text-navy-100">
              {g?.address && <li className="flex gap-3"><MapPin className="mt-0.5 size-5 shrink-0 text-gold-400" />{loc(g.address, lang)}</li>}
              {g?.email && <li className="flex gap-3"><Mail className="mt-0.5 size-5 shrink-0 text-gold-400" /><a href={`mailto:${g.email}`} className="font-latin hover:text-gold-300">{g.email}</a></li>}
              {g?.phone && <li className="flex gap-3"><Phone className="mt-0.5 size-5 shrink-0 text-gold-400" /><a href={`tel:${g.phone}`} dir="ltr" className="font-latin hover:text-gold-300">{g.phone}</a></li>}
            </ul>
            <Link to="/contact" className="btn-outline-white btn-sm mt-6">{t('nav.contact')}</Link>
          </div>

          {/* Newsletter + membership */}
          <div className="rounded-3xl bg-white/[0.06] p-6 ring-1 ring-white/10 backdrop-blur">
            <h4 className="text-lg font-black">{t('footer.newsTitle')}</h4>
            <p className="mt-1 mb-4 text-sm text-navy-200">{t('footer.newsText')}</p>
            <Newsletter />
            <div className="my-5 h-px bg-white/10" />
            <Link to="/f/membership" className="btn-gold btn-sm w-full justify-center">
              <UserPlus className="size-4" />{t('home.ctaPrimary')}
            </Link>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-3 border-t border-white/10 py-6 text-sm text-navy-300 sm:flex-row">
          <span>© {new Date().getFullYear()} {loc(g?.site_name, lang)} — {t('footer.rights')}</span>
          <PhotoCredits />
        </div>
      </div>
    </footer>
  )
}

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  return <motion.div className="fixed inset-x-0 top-0 z-[90] h-1 origin-[0%] bg-gold-400 rtl:origin-[100%]" style={{ scaleX: x }} />
}

function BackToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900)
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6, y: 20 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 end-6 z-50 grid size-12 place-items-center rounded-full bg-navy-700 text-gold-400 shadow-xl hover:bg-navy-600"
          aria-label="top"
        >
          <ArrowUp className="size-5" />
        </motion.button>
      )}
    </AnimatePresence>
  )
}

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <ScrollProgress />
      <Announcement />
      <Navbar />
      <div className="flex-1">{children}</div>
      <Footer />
      <BackToTop />
    </div>
  )
}
