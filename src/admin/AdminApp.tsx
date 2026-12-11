import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity, CalendarDays, ClipboardList, ExternalLink, Eye, EyeOff, Handshake, KeyRound, LayoutDashboard, LogIn, LogOut, Mail,
  Megaphone, Menu, Newspaper, Settings, Sparkles, UserCog, Users, X,
} from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '../lib/auth'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { cn, loc } from '../lib/utils'
import { AnimatedMark, Logo } from '../components/brand'
import { LandmarkSlideshow } from '../components/landmarks'
import { FullLoader, Skeleton, Spinner } from '../components/ui'
import { LangSwitcher } from '../components/PublicLayout'
import { ConfirmProvider } from './kit'

const Dashboard = lazy(() => import('./Dashboard'))
const PostsAdmin = lazy(() => import('./PostsAdmin'))
const PostEditor = lazy(() => import('./PostEditor'))
const FormsAdmin = lazy(() => import('./FormsAdmin'))
const FormBuilder = lazy(() => import('./FormBuilder'))
const Responses = lazy(() => import('./Responses'))
const Messages = lazy(() => import('./Messages'))
const TeamAdmin = lazy(() => import('./TeamAdmin'))
const PartnersAdmin = lazy(() => import('./PartnersAdmin'))
const SettingsAdmin = lazy(() => import('./SettingsAdmin'))
const ActivityLog = lazy(() => import('./ActivityLog'))
const Account = lazy(() => import('./Account'))

function Login() {
  const { t } = useLang()
  const { signIn, admin } = useAuth()
  const nav = useNavigate()
  const loc_ = useLocation()
  const [id, setId] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  useEffect(() => {
    if (admin) nav((loc_.state as { from?: string })?.from || '/admin', { replace: true })
  }, [admin, nav, loc_.state])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr('')
    if (!/^\d{5,12}$/.test(id.trim())) return setErr(t('admin.login.badId'))
    setBusy(true)
    try {
      await signIn(id, pw)
      toast.success(t('admin.login.welcome'))
    } catch (e) {
      setErr((e as Error).message === 'not_admin' ? t('admin.login.notAdmin') : t('admin.login.failed'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-800 lg:flex lg:flex-col lg:items-center lg:justify-center">
        <LandmarkSlideshow overlay="panel" interval={7000} />
        <div className="absolute inset-0 bg-stripes opacity-30" />
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="relative w-40 drop-shadow-[0_14px_34px_rgba(5,14,34,.5)]"><AnimatedMark white delay={0.2} /></motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="relative mt-10 text-center text-white">
          <h2 className="text-3xl font-black">{t('brand.name')}</h2>
          <p className="mt-2 text-navy-200">{t('admin.login.side')}</p>
        </motion.div>
      </div>
      <div className="flex flex-col bg-cream">
        <div className="flex items-center justify-between p-5">
          <Link to="/" className="text-sm font-bold text-navy-500 hover:text-navy-800">← {t('admin.backToSite')}</Link>
          <LangSwitcher />
        </div>
        <div className="flex flex-1 items-center justify-center p-6">
          <motion.form initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} onSubmit={submit} className="w-full max-w-md">
            <Logo className="mx-auto mb-8 w-40 lg:hidden" />
            <div className="mb-8">
              <span className="grid size-14 place-items-center rounded-2xl bg-gold-400 text-navy-900"><KeyRound className="size-7" /></span>
              <h1 className="mt-5 text-3xl font-black text-navy-800">{t('admin.login.title')}</h1>
              <p className="mt-2 text-navy-500">{t('admin.login.subtitle')}</p>
            </div>
            <div className="space-y-5">
              <div>
                <label className="label">{t('admin.login.memberId')}</label>
                <input className="input font-latin text-lg tracking-widest" dir="ltr" inputMode="numeric" autoComplete="username" value={id} onChange={(e) => setId(e.target.value.replace(/\D/g, ''))} placeholder="100000000" autoFocus />
              </div>
              <div>
                <label className="label">{t('admin.login.password')}</label>
                <div className="relative" dir="ltr">
                  <input className="input pe-12 font-latin" type={show ? 'text' : 'password'} autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} />
                  <button type="button" onClick={() => setShow((s) => !s)} className="absolute end-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-navy-400 hover:text-navy-700" aria-label="toggle">{show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}</button>
                </div>
              </div>
              <AnimatePresence>
                {err && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-600">{err}</motion.p>}
              </AnimatePresence>
              <button disabled={busy || !id || !pw} className="btn-navy w-full py-4 text-base">{busy ? <Spinner /> : <LogIn className="size-5 rtl:-scale-x-100" />}{t('admin.login.submit')}</button>
            </div>
          </motion.form>
        </div>
      </div>
    </div>
  )
}

const NAV = [
  { to: '/admin', key: 'admin.nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/news', key: 'admin.nav.news', icon: Newspaper },
  { to: '/admin/events', key: 'admin.nav.events', icon: CalendarDays },
  { to: '/admin/activities', key: 'admin.nav.activities', icon: Sparkles },
  { to: '/admin/forms', key: 'admin.nav.forms', icon: ClipboardList },
  { to: '/admin/messages', key: 'admin.nav.messages', icon: Mail, badge: 'unread' },
  { to: '/admin/team', key: 'admin.nav.team', icon: Users },
  { to: '/admin/partners', key: 'admin.nav.partners', icon: Handshake },
  { to: '/admin/settings', key: 'admin.nav.settings', icon: Settings },
  { to: '/admin/log', key: 'admin.nav.log', icon: Activity },
  { to: '/admin/account', key: 'admin.nav.account', icon: UserCog },
]

function Sidebar({ onNav }: { onNav?: () => void }) {
  const { t, lang } = useLang()
  const { admin, signOut } = useAuth()
  const { data: unread } = useQuery({
    queryKey: ['unread'],
    refetchInterval: 60_000,
    queryFn: async () => (await supabase.from('contact_messages').select('id', { count: 'exact', head: true }).eq('is_read', false)).count || 0,
  })
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-navy-900 text-white">
      <div className="absolute inset-0 bg-stripes opacity-30" />
      <div className="relative flex items-center gap-3 px-5 py-6">
        <Logo white className="w-24" />
      </div>
      <nav className="scrollbar-thin relative flex-1 space-y-1 overflow-y-auto px-3">
        {NAV.map((n) => (
          <NavLink key={n.to} to={n.to} end={n.end} onClick={onNav} className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition', isActive ? 'text-navy-900' : 'text-navy-200 hover:bg-white/5 hover:text-white')}>
            {({ isActive }) => (
              <>
                {isActive && <motion.span layoutId="adm-nav" className="absolute inset-0 rounded-2xl bg-gold-400" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
                <n.icon className="relative size-5" />
                <span className="relative flex-1">{t(n.key)}</span>
                {n.badge && !!unread && <span className="relative rounded-full bg-rose-500 px-2 py-0.5 text-[10px] text-white">{unread}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="relative border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-400 font-latin font-black text-navy-900">{admin?.full_name?.[0]}</span>
          <div className="min-w-0 flex-1">
            <div className="truncate font-latin text-sm font-black">{admin?.full_name}</div>
            <div className="truncate text-xs text-gold-300">{loc(admin?.title, lang)}</div>
          </div>
          <button onClick={signOut} className="rounded-xl p-2 text-navy-200 hover:bg-white/10 hover:text-white" title={t('admin.logout')}><LogOut className="size-5 rtl:-scale-x-100" /></button>
        </div>
      </div>
    </div>
  )
}

function Shell() {
  const { t } = useLang()
  const [open, setOpen] = useState(false)
  const { isRtl } = useLang()
  const { pathname } = useLocation()
  return (
    <div className="min-h-screen bg-[#f4f6fb]">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-72 lg:block"><Sidebar /></aside>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-navy-950/60" onClick={() => setOpen(false)} />
            <motion.aside className="absolute inset-y-0 start-0 w-72" initial={{ x: isRtl ? '100%' : '-100%' }} animate={{ x: 0 }} exit={{ x: isRtl ? '100%' : '-100%' }} transition={{ type: 'spring', stiffness: 320, damping: 34 }}>
              <Sidebar onNav={() => setOpen(false)} />
              <button onClick={() => setOpen(false)} className="absolute end-3 top-5 rounded-xl p-2 text-white hover:bg-white/10"><X className="size-5" /></button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="lg:ps-72">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-navy-100/60 bg-white/80 px-4 backdrop-blur-xl sm:px-8">
          <button onClick={() => setOpen(true)} className="rounded-xl p-2 text-navy-700 hover:bg-navy-50 lg:hidden"><Menu className="size-6" /></button>
          <div className="hidden items-center gap-2 text-sm font-bold text-navy-400 lg:flex"><Megaphone className="size-4 text-gold-600" />{t('admin.panel')}</div>
          <div className="flex items-center gap-2">
            <LangSwitcher />
            <a href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer" className="btn-ghost btn-sm text-navy-700"><ExternalLink className="size-4" /><span className="hidden sm:inline">{t('admin.viewSite')}</span></a>
          </div>
        </header>
        <main className="mx-auto max-w-[1400px] p-4 sm:p-8">
          <Suspense fallback={<div className="space-y-4"><Skeleton className="h-12 w-64" /><Skeleton className="h-96" /></div>}>
            <AnimatePresence mode="wait">
              <motion.div key={pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <Routes>
                  <Route index element={<Dashboard />} />
                  <Route path="news" element={<PostsAdmin type="news" />} />
                  <Route path="events" element={<PostsAdmin type="event" />} />
                  <Route path="activities" element={<PostsAdmin type="activity" />} />
                  <Route path="posts/new/:type" element={<PostEditor />} />
                  <Route path="posts/:id" element={<PostEditor />} />
                  <Route path="forms" element={<FormsAdmin />} />
                  <Route path="forms/:id" element={<FormBuilder />} />
                  <Route path="forms/:id/responses" element={<Responses />} />
                  <Route path="messages" element={<Messages />} />
                  <Route path="team" element={<TeamAdmin />} />
                  <Route path="partners" element={<PartnersAdmin />} />
                  <Route path="settings" element={<SettingsAdmin />} />
                  <Route path="log" element={<ActivityLog />} />
                  <Route path="account" element={<Account />} />
                  <Route path="*" element={<Navigate to="/admin" replace />} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </Suspense>
        </main>
      </div>
    </div>
  )
}

export default function AdminApp() {
  const { admin, loading } = useAuth()
  const { pathname } = useLocation()
  useEffect(() => {
    document.title = 'Admin | ODKB'
  }, [])
  if (loading) return <FullLoader />
  return (
    <ConfirmProvider>
      <Routes>
        <Route path="login" element={<Login />} />
        <Route path="*" element={admin ? <Shell /> : <Navigate to="/admin/login" replace state={{ from: pathname }} />} />
      </Routes>
    </ConfirmProvider>
  )
}
