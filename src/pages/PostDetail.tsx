import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import DOMPurify from 'dompurify'
import { CalendarDays, Clock, ExternalLink, Eye, MapPin, Tag, Timer, Users } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { useFormById, useFormStats, usePost, usePosts } from '../lib/api'
import { supabase } from '../lib/supabase'
import type { PostType } from '../lib/types'
import { asset, cn, fmtDate, fmtTime, loc, readingTime } from '../lib/utils'
import { Arrow, Gallery, PostCard, Poster, ShareBar, isUpcoming, typeChip } from '../components/content'
import { Countdown, PageTransition, Reveal, Skeleton, routeOf } from '../components/ui'
import { formState } from '../forms/status'
import NotFound from './NotFound'

function RegisterBox({ formId, externalUrl, postSlug }: { formId: string | null; externalUrl: string | null; postSlug: string }) {
  const { t, lang } = useLang()
  const { data: form, isLoading } = useFormById(formId)
  const { data: stats } = useFormStats(formId)
  if (!formId && !externalUrl) return null
  if (formId && isLoading) return <Skeleton className="h-40" />
  if (!formId && externalUrl) {
    return (
      <a href={externalUrl} target="_blank" rel="noreferrer" className="btn-gold w-full py-4 text-base">
        {t('post.registerNow')} <ExternalLink className="size-4" />
      </a>
    )
  }
  const state = formState(form, stats)
  const max = form?.settings.max_responses
  const pct = max && stats ? Math.min(100, Math.round((stats.count / max) * 100)) : 0
  return (
    <div>
      {form?.settings.show_capacity && max ? (
        <div className="mb-5">
          <div className="mb-2 flex items-center justify-between text-sm font-bold">
            <span className="flex items-center gap-1.5 text-navy-600"><Users className="size-4 text-gold-600" />{t('post.seats')}</span>
            <span className="font-latin text-navy-800">{stats?.count ?? 0} / {max}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-navy-50">
            <motion.div className={cn('h-full rounded-full', pct > 85 ? 'bg-rose-500' : 'bg-gold-400')} initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: 'easeOut' }} />
          </div>
          {state === 'open' && max - (stats?.count ?? 0) <= 10 && <p className="mt-2 text-xs font-bold text-rose-600">{t('post.fewSeats', { n: max - (stats?.count ?? 0) })}</p>}
        </div>
      ) : null}
      {state === 'open' || state === 'waitlist' ? (
        <Link to={`/f/${form!.slug}?from=${postSlug}`} className="btn-gold group w-full py-4 text-base">
          {state === 'waitlist' ? t('post.joinWaitlist') : t('post.registerNow')}
          <Arrow className="size-5 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
        </Link>
      ) : (
        <div className="rounded-2xl bg-navy-50 px-4 py-3.5 text-center font-bold text-navy-600">
          {t(`formState.${state}`)}
          {state === 'notyet' && form?.settings.opens_at && <div className="mt-1 text-sm text-navy-400">{t('post.opensOn')} {fmtDate(form.settings.opens_at, lang)}</div>}
        </div>
      )}
      {state === 'open' && form?.settings.closes_at && (
        <p className="mt-3 flex items-center justify-center gap-1.5 text-xs font-bold text-navy-400"><Timer className="size-3.5" />{t('post.closesOn')} {fmtDate(form.settings.closes_at, lang)}</p>
      )}
    </div>
  )
}

export default function PostDetail({ type }: { type: PostType }) {
  const { slug = '' } = useParams()
  const { t, lang } = useLang()
  const { data: post, isLoading } = usePost(slug)
  const { data: related } = usePosts({ type, limit: 4 })
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '30%'])

  useEffect(() => {
    if (!post) return
    const k = `odkb-view-${post.id}`
    if (sessionStorage.getItem(k)) return
    sessionStorage.setItem(k, '1')
    supabase.rpc('increment_post_views', { p_id: post.id }).then(() => {})
  }, [post])

  useEffect(() => {
    if (post) document.title = `${loc(post.title, lang)} | ${t('brand.name')}`
    return () => { document.title = `${t('brand.name')}` }
  }, [post, lang, t])

  if (isLoading) return <div className="container-x py-20"><Skeleton className="h-[60vh]" /></div>
  if (!post || post.type !== type) return <NotFound />

  const key = routeOf(type)
  const body = loc(post.body, lang)
  const isEvent = type === 'event'
  const upcoming = isUpcoming(post)
  const hasSide = isEvent || !!post.form_id || !!post.register_url || !!post.starts_at

  return (
    <PageTransition>
      <div ref={heroRef} className="relative overflow-hidden bg-navy-900">
        <motion.img style={{ y }} src={asset(post.cover_url)} alt="" aria-hidden className="absolute inset-0 size-full scale-125 object-cover opacity-35 blur-3xl" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/60 to-navy-950/30" />
        <div className="absolute inset-0 bg-stripes opacity-20" />
        <div className="container-x relative grid items-center gap-10 pt-28 pb-14 text-white md:grid-cols-[1fr_minmax(0,380px)] md:gap-14 md:pt-32 md:pb-20">
          <div className="min-w-0">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-5 flex flex-wrap items-center gap-2">
              <Link to={`/${key}`} className={cn('chip', typeChip(type))}>{t(`types.${type}`)}</Link>
              {loc(post.category, lang) && <span className="chip bg-white/15 text-white backdrop-blur">{loc(post.category, lang)}</span>}
              {isEvent && upcoming && <span className="chip bg-emerald-500 text-white">{t('events.upcomingOne')}</span>}
            </motion.div>
            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.8 }} className="text-3xl leading-tight font-black md:text-5xl">
              {loc(post.title, lang)}
            </motion.h1>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-navy-100">
              <span className="flex items-center gap-2"><CalendarDays className="size-4 text-gold-400" />{fmtDate(isEvent && post.starts_at ? post.starts_at : post.published_at, lang)}</span>
              {body && <span className="flex items-center gap-2"><Clock className="size-4 text-gold-400" />{t('post.readTime', { n: readingTime(body) })}</span>}
              <span className="flex items-center gap-2"><Eye className="size-4 text-gold-400" />{post.views}</span>
            </motion.div>
          </div>
          {post.cover_url && (
            <motion.div initial={{ opacity: 0, scale: 0.94, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }} className="order-first mx-auto w-full max-w-[380px] md:order-none">
              <Poster src={post.cover_url} eager className="rounded-3xl shadow-2xl ring-1 ring-white/10" />
            </motion.div>
          )}
        </div>
      </div>

      <section className="container-x py-14 md:py-20">
        <div className={cn('grid gap-12', hasSide && 'lg:grid-cols-[1fr_360px]')}>
          <article className="min-w-0">
            {loc(post.excerpt, lang) && (
              <Reveal><p className="mb-8 border-s-4 border-gold-400 ps-5 text-xl leading-loose font-bold text-navy-700">{loc(post.excerpt, lang)}</p></Reveal>
            )}
            <Reveal delay={0.05}>
              <div className="prose-rich" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(body, { ADD_ATTR: ['target'] }) }} />
            </Reveal>
            {!!post.gallery?.length && (
              <div className="mt-12">
                <h3 className="mb-5 text-2xl font-black text-navy-800">{t('post.gallery')}</h3>
                <Gallery images={post.gallery} />
              </div>
            )}
            {!!post.tags?.length && (
              <div className="mt-10 flex flex-wrap items-center gap-2">
                <Tag className="size-4 text-gold-600" />
                {post.tags.map((tg) => <span key={tg} className="chip bg-navy-50 text-navy-600">#{tg}</span>)}
              </div>
            )}
            <div className="mt-10 border-t border-navy-100 pt-8"><ShareBar title={loc(post.title, lang)} /></div>
          </article>

          {hasSide && (
            <aside className="lg:sticky lg:top-24 lg:self-start">
              <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3, duration: 0.7 }} className="card overflow-hidden">
                <div className="relative bg-navy-800 p-6 text-white">
                  <div className="absolute inset-0 bg-stripes opacity-60" />
                  <h3 className="relative text-lg font-black">{isEvent ? t('post.eventDetails') : t('post.details')}</h3>
                  {upcoming && post.starts_at && (
                    <div className="relative mt-4">
                      <Countdown compact light target={post.starts_at} labels={[t('time.days'), t('time.hours'), t('time.minutes'), t('time.seconds')]} />
                    </div>
                  )}
                </div>
                <div className="space-y-5 p-6">
                  {post.starts_at && (
                    <div className="flex gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-700"><CalendarDays className="size-5" /></span>
                      <div>
                        <div className="text-xs font-bold text-navy-400">{t('post.date')}</div>
                        <div className="font-bold text-navy-800">{fmtDate(post.starts_at, lang, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
                        <div className="text-sm font-semibold text-navy-500">{fmtTime(post.starts_at, lang)}{post.ends_at && ` — ${new Date(post.ends_at).toDateString() !== new Date(post.starts_at).toDateString() ? `${fmtDate(post.ends_at, lang)} ` : ''}${fmtTime(post.ends_at, lang)}`}</div>
                      </div>
                    </div>
                  )}
                  {loc(post.location, lang) && (
                    <div className="flex gap-3">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold-100 text-gold-700"><MapPin className="size-5" /></span>
                      <div>
                        <div className="text-xs font-bold text-navy-400">{t('post.location')}</div>
                        <div className="font-bold text-navy-800">{loc(post.location, lang)}</div>
                        {post.location_url && <a href={post.location_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm font-bold text-gold-700 hover:underline">{t('post.openMap')}<ExternalLink className="size-3.5" /></a>}
                      </div>
                    </div>
                  )}
                  {(post.form_id || post.register_url) && (
                    <div className="border-t border-navy-50 pt-5">
                      {isEvent && !upcoming ? (
                        <div className="rounded-2xl bg-navy-50 px-4 py-3.5 text-center font-bold text-navy-500">{t('post.eventEnded')}</div>
                      ) : (
                        <RegisterBox formId={post.form_id} externalUrl={post.register_url} postSlug={post.slug} />
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            </aside>
          )}
        </div>
      </section>

      {related && related.filter((p) => p.id !== post.id).length > 0 && (
        <section className="bg-white py-20">
          <div className="container-x">
            <h2 className="mb-10 text-3xl font-black text-navy-800">{t('post.related')}</h2>
            <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              {related.filter((p) => p.id !== post.id).slice(0, 3).map((p, i) => <PostCard key={p.id} post={p} i={i} />)}
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  )
}
