import { useEffect } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CalendarClock, Lock, Users } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { useFormBySlug, useFormStats, usePost } from '../lib/api'
import { asset, cn, fmtDate, loc } from '../lib/utils'
import { LandmarkBg } from '../components/landmarks'
import { LANDMARKS } from '../lib/landmarks'
import { MapStripes } from '../components/brand'
import { Arrow } from '../components/content'
import { EmptyState, PageTransition, Skeleton, routeOf } from '../components/ui'
import FormRunner from '../forms/FormRunner'
import { formState } from '../forms/status'

export default function FormPage() {
  const { slug = '' } = useParams()
  const [sp] = useSearchParams()
  const { t, lang } = useLang()
  const { data: form, isLoading } = useFormBySlug(slug)
  const { data: stats } = useFormStats(form?.id)
  const { data: post } = usePost(sp.get('from') || '')

  useEffect(() => {
    if (form) document.title = `${loc(form.title, lang)} | ${t('brand.name')}`
  }, [form, lang, t])

  if (isLoading) return <div className="container-x max-w-3xl py-20"><Skeleton className="h-[70vh]" /></div>
  if (!form) {
    return (
      <PageTransition>
        <div className="container-x max-w-2xl py-24">
          <EmptyState icon={<Lock className="size-7" />} title={t('formState.closed')} text={t('form.notFoundText')} action={<Link to="/events" className="btn-navy">{t('nav.events')}</Link>} />
        </div>
      </PageTransition>
    )
  }

  const state = formState(form, stats)
  const theme = form.settings.theme || 'navy'
  const max = form.settings.max_responses
  return (
    <PageTransition>
      <section className={cn('relative overflow-hidden pb-40 pt-14', theme === 'gold' ? 'bg-gold-400' : theme === 'light' ? 'bg-navy-50' : 'bg-navy-800')}>
        {form.cover_url ? (
          <>
            <img src={asset(form.cover_url)} alt="" className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-navy-950/70" />
          </>
        ) : theme === 'navy' ? (
          <>
            <LandmarkBg k={LANDMARKS[[...form.slug].reduce((h, c) => h + c.charCodeAt(0), 0) % LANDMARKS.length].key} overlay="deep" />
            <div className="absolute inset-0 bg-stripes opacity-25" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 bg-stripes opacity-60" />
            <MapStripes color="navy" className="absolute -end-20 -top-10 w-[520px] max-w-none opacity-20" />
          </>
        )}
        <div className={cn('container-x relative max-w-3xl text-center', theme === 'navy' || form.cover_url ? 'text-white' : 'text-navy-900')}>
          {post && (
            <Link to={`/${routeOf(post.type)}/${post.slug}`} className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-bold backdrop-blur hover:bg-white/25">
              <Arrow className="size-4 rotate-180" />{loc(post.title, lang)}
            </Link>
          )}
          <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="text-3xl leading-tight font-black md:text-5xl">{loc(form.title, lang)}</motion.h1>
          {loc(form.description, lang) && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed whitespace-pre-line opacity-85">{loc(form.description, lang)}</motion.p>
          )}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 flex flex-wrap justify-center gap-3 text-sm font-bold">
            {form.settings.show_capacity && max ? (
              <span className="chip bg-white/15 px-4 py-2 backdrop-blur"><Users className="size-4" />{t('form.seatsLeft', { n: Math.max(0, max - (stats?.count || 0)) })}</span>
            ) : null}
            {form.settings.closes_at && <span className="chip bg-white/15 px-4 py-2 backdrop-blur"><CalendarClock className="size-4" />{t('post.closesOn')} {fmtDate(form.settings.closes_at, lang, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</span>}
          </motion.div>
        </div>
      </section>
      <section className="container-x relative z-10 -mt-28 max-w-3xl pb-24">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.7 }} className="card p-6 sm:p-10">
          {state === 'open' || state === 'waitlist' ? (
            <>
              {state === 'waitlist' && <div className="mb-6 rounded-2xl bg-gold-50 px-4 py-3 text-center text-sm font-bold text-gold-700 ring-1 ring-gold-200">{t('form.waitlistNotice')}</div>}
              <FormRunner form={form} />
            </>
          ) : (
            <div className="py-10 text-center">
              <div className="mx-auto grid size-16 place-items-center rounded-2xl bg-navy-50 text-navy-500"><Lock className="size-7" /></div>
              <h2 className="mt-5 text-2xl font-black text-navy-800">{t(`formState.${state}`)}</h2>
              <p className="mt-2 text-navy-500">
                {state === 'notyet' && form.settings.opens_at ? `${t('post.opensOn')} ${fmtDate(form.settings.opens_at, lang, { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : loc(form.settings.closed_message, lang) || t('form.closedText')}
              </p>
            </div>
          )}
        </motion.div>
      </section>
    </PageTransition>
  )
}
