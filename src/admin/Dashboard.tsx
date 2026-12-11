import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarDays, ClipboardList, Eye, Inbox, Mail, Newspaper, Plus, Sparkles, UserPlus } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { fmtDate, fmtNum, loc } from '../lib/utils'
import type { Form, FormResponse, Post } from '../lib/types'
import { CountUp, Skeleton } from '../components/ui'
import { Panel, StatusBadge } from './kit'

interface Stats {
  news: number; events: number; activities: number; forms: number; responses: number; responses_7d: number
  unread: number; subscribers: number; views: number; daily: { day: string; count: number }[]
}

export default function Dashboard() {
  const { t, lang } = useLang()
  const { admin } = useAuth()
  const { data: s, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('admin_dashboard_stats')
      if (error) throw error
      return data as Stats
    },
  })
  const { data: latest } = useQuery({
    queryKey: ['latest-responses'],
    queryFn: async () => {
      const { data } = await supabase.from('form_responses').select('*, forms(title,slug,fields)').order('created_at', { ascending: false }).limit(6)
      return (data || []) as (FormResponse & { forms: Pick<Form, 'title' | 'slug' | 'fields'> })[]
    },
  })
  const { data: upcoming } = useQuery({
    queryKey: ['adm-upcoming'],
    queryFn: async () => {
      const { data } = await supabase.from('posts').select('id,title,starts_at,slug,form_id').eq('type', 'event').gte('starts_at', new Date().toISOString()).order('starts_at').limit(4)
      return (data || []) as Pick<Post, 'id' | 'title' | 'starts_at' | 'slug' | 'form_id'>[]
    },
  })

  const cards = [
    { k: 'admin.stats.responses', v: s?.responses, sub: `+${s?.responses_7d ?? 0} ${t('admin.stats.thisWeek')}`, icon: ClipboardList, color: 'bg-gold-400 text-navy-900', to: '/admin/forms' },
    { k: 'admin.stats.events', v: s?.events, icon: CalendarDays, color: 'bg-navy-700 text-gold-400', to: '/admin/events' },
    { k: 'admin.stats.news', v: s?.news, icon: Newspaper, color: 'bg-sky-100 text-sky-700', to: '/admin/news' },
    { k: 'admin.stats.activities', v: s?.activities, icon: Sparkles, color: 'bg-violet-100 text-violet-700', to: '/admin/activities' },
    { k: 'admin.stats.unread', v: s?.unread, icon: Mail, color: 'bg-rose-100 text-rose-700', to: '/admin/messages' },
    { k: 'admin.stats.views', v: s?.views, icon: Eye, color: 'bg-emerald-100 text-emerald-700' },
    { k: 'admin.stats.subscribers', v: s?.subscribers, icon: UserPlus, color: 'bg-amber-100 text-amber-700', to: '/admin/messages?tab=subscribers' },
    { k: 'admin.stats.forms', v: s?.forms, icon: Inbox, color: 'bg-teal-100 text-teal-700', to: '/admin/forms' },
  ]

  const hour = new Date().getHours()
  const greet = hour < 12 ? t('admin.greet.morning') : hour < 18 ? t('admin.greet.afternoon') : t('admin.greet.evening')

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-[2rem] bg-navy-800 p-7 text-white sm:p-10">
        <div className="absolute inset-0 bg-stripes opacity-60" />
        <img src={`${import.meta.env.BASE_URL}brand/map-gold.webp`} alt="" className="pointer-events-none absolute -end-10 -top-10 w-96 opacity-20" />
        <div className="relative">
          <p className="font-bold text-gold-300">{greet} 👋</p>
          <h1 className="mt-1 font-latin text-3xl font-black sm:text-4xl">{admin?.full_name}</h1>
          <p className="mt-1 text-navy-200">{loc(admin?.title, lang)} — {fmtDate(new Date(), lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link to="/admin/posts/new/event" className="btn-gold btn-sm"><Plus className="size-4" />{t('admin.quick.event')}</Link>
            <Link to="/admin/posts/new/news" className="btn-outline-white btn-sm"><Plus className="size-4" />{t('admin.quick.news')}</Link>
            <Link to="/admin/forms?new=1" className="btn-outline-white btn-sm"><Plus className="size-4" />{t('admin.quick.form')}</Link>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((c, i) => {
          const inner = (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} whileHover={{ y: -4 }} className="card h-full p-5">
              <div className="flex items-start justify-between">
                <span className={`grid size-11 place-items-center rounded-2xl ${c.color}`}><c.icon className="size-5" /></span>
              </div>
              <div className="mt-4 text-3xl font-black text-navy-800">{isLoading ? <Skeleton className="h-9 w-16" /> : <CountUp to={c.v || 0} lang={lang} />}</div>
              <div className="mt-1 text-sm font-bold text-navy-500">{t(c.k)}</div>
              {c.sub && <div className="mt-1 text-xs font-bold text-emerald-600">{c.sub}</div>}
            </motion.div>
          )
          return c.to ? <Link key={c.k} to={c.to}>{inner}</Link> : <div key={c.k}>{inner}</div>
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <Panel title={t('admin.chart.title')}>
          <div className="h-72" dir="ltr">
            {s?.daily ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={s.daily.map((d) => ({ ...d, label: fmtDate(d.day, lang, { day: 'numeric', month: 'short' }) }))}>
                  <defs>
                    <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFC570" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="#FFC570" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eef1f8" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#8296c2' }} tickLine={false} axisLine={false} interval={4} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#8296c2' }} tickLine={false} axisLine={false} width={30} />
                  <Tooltip contentStyle={{ borderRadius: 14, border: 'none', boxShadow: '0 10px 30px -10px rgba(13,28,61,.3)', fontFamily: 'inherit' }} formatter={(v) => [fmtNum(Number(v), lang), t('admin.chart.responses')]} />
                  <Area type="monotone" dataKey="count" stroke="#1A3263" strokeWidth={2.5} fill="url(#g1)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : <Skeleton className="size-full" />}
          </div>
        </Panel>
        <Panel title={t('admin.upcoming')} actions={<Link to="/admin/events" className="text-sm font-bold text-gold-700 hover:underline">{t('common.viewAll')}</Link>}>
          <ul className="space-y-3">
            {upcoming?.length ? upcoming.map((p) => (
              <li key={p.id}>
                <Link to={`/admin/posts/${p.id}`} className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-navy-50">
                  <div className="flex w-14 shrink-0 flex-col items-center rounded-xl bg-navy-800 py-2 text-white">
                    <span className="font-latin text-lg leading-none font-black">{new Date(p.starts_at!).getDate()}</span>
                    <span className="text-[10px] font-bold text-gold-400">{fmtDate(p.starts_at, lang, { month: 'short' })}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-bold text-navy-800">{loc(p.title, lang)}</div>
                    <div className="text-xs text-navy-400">{p.form_id ? t('admin.hasForm') : t('admin.noForm')}</div>
                  </div>
                </Link>
              </li>
            )) : <p className="py-8 text-center text-sm text-navy-400">{t('admin.noUpcoming')}</p>}
          </ul>
        </Panel>
      </div>

      <Panel title={t('admin.latestResponses')}>
        {latest?.length ? (
          <div className="scrollbar-thin overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-start text-xs text-navy-400"><th className="p-3 text-start">{t('admin.ref')}</th><th className="p-3 text-start">{t('admin.form')}</th><th className="p-3 text-start">{t('admin.email')}</th><th className="p-3 text-start">{t('admin.status')}</th><th className="p-3 text-start">{t('admin.date')}</th></tr></thead>
              <tbody>
                {latest.map((r) => (
                  <tr key={r.id} className="border-t border-navy-50 hover:bg-navy-50/50">
                    <td className="p-3 font-latin font-black text-navy-700"><Link to={`/admin/forms/${r.form_id}/responses?r=${r.id}`}>{r.ref_code}</Link></td>
                    <td className="p-3 font-semibold">{loc(r.forms?.title, lang)}</td>
                    <td className="p-3 font-latin text-navy-500" dir="ltr">{r.email || '—'}</td>
                    <td className="p-3"><StatusBadge status={r.status} /></td>
                    <td className="p-3 text-navy-400">{fmtDate(r.created_at, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="py-8 text-center text-sm text-navy-400">{t('admin.noResponses')}</p>}
      </Panel>
    </div>
  )
}
