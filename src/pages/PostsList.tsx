import { useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { usePosts } from '../lib/api'
import type { PostType } from '../lib/types'
import { cn, loc } from '../lib/utils'
import { PageHeader, PostCard, isUpcoming } from '../components/content'
import { EmptyState, PageTransition, Skeleton } from '../components/ui'

const PAGE = 9

const HEADER_LANDMARK: Record<PostType, string> = { news: 'hagiasophia', event: 'petra', activity: 'harran' }

export default function PostsList({ type }: { type: PostType }) {
  const { t, lang } = useLang()
  const { data, isLoading } = usePosts({ type })
  const [q, setQ] = useState('')
  const [tab, setTab] = useState<'all' | 'upcoming' | 'past'>('all')
  const [cat, setCat] = useState('')
  const [shown, setShown] = useState(PAGE)

  const cats = useMemo(() => [...new Set((data || []).map((p) => loc(p.category, lang)).filter(Boolean))], [data, lang])
  const list = useMemo(() => {
    let l = data || []
    if (type === 'event' && tab !== 'all') l = l.filter((p) => (tab === 'upcoming' ? isUpcoming(p) : !isUpcoming(p)))
    if (type === 'event' && tab === 'upcoming') l = [...l].sort((a, b) => +new Date(a.starts_at || 0) - +new Date(b.starts_at || 0))
    if (cat) l = l.filter((p) => loc(p.category, lang) === cat)
    const s = q.trim().toLowerCase()
    if (s) l = l.filter((p) => [loc(p.title, lang), loc(p.excerpt, lang), ...(p.tags || [])].join(' ').toLowerCase().includes(s))
    return l
  }, [data, tab, q, cat, lang, type])

  const key = type === 'event' ? 'events' : type === 'news' ? 'news' : 'activities'
  return (
    <PageTransition>
      <PageHeader title={t(`${key}.title`)} subtitle={t(`${key}.subtitle`)} crumbs={[{ label: t(`nav.${key}`) }]} landmark={HEADER_LANDMARK[type]} />
      <section className="container-x -mt-10 pb-24 md:-mt-14">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card relative z-10 mb-12 flex flex-col gap-3 p-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-navy-300" />
            <input value={q} onChange={(e) => { setQ(e.target.value); setShown(PAGE) }} placeholder={t('common.search')} className="w-full rounded-2xl bg-navy-50/60 py-3.5 pe-4 ps-12 font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-gold-400" />
          </div>
          {type === 'event' && (
            <div className="flex gap-1 rounded-2xl bg-navy-50/60 p-1">
              {(['all', 'upcoming', 'past'] as const).map((k) => (
                <button key={k} onClick={() => { setTab(k); setShown(PAGE) }} className={cn('relative rounded-xl px-4 py-2.5 text-sm font-bold transition', tab === k ? 'text-navy-900' : 'text-navy-500 hover:text-navy-800')}>
                  {tab === k && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-xl bg-gold-400 shadow" />}
                  <span className="relative">{t(`events.${k}`)}</span>
                </button>
              ))}
            </div>
          )}
          {cats.length > 1 && (
            <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-2xl bg-navy-50/60 px-4 py-3.5 font-bold text-navy-700 outline-none">
              <option value="">{t('common.allCategories')}</option>
              {cats.map((c) => <option key={c}>{c}</option>)}
            </select>
          )}
        </motion.div>

        {isLoading ? (
          <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">{[0, 1, 2, 3, 4, 5].map((i) => <Skeleton key={i} className="h-[420px]" />)}</div>
        ) : list.length === 0 ? (
          <EmptyState title={t('common.nothingFound')} text={t('common.nothingFoundText')} />
        ) : (
          <>
            <motion.div layout className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {list.slice(0, shown).map((p, i) => (
                  <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.35 }}>
                    <PostCard post={p} i={i} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
            {shown < list.length && (
              <div className="mt-12 text-center">
                <button onClick={() => setShown((s) => s + PAGE)} className="btn-navy px-10">{t('common.loadMore')}</button>
              </div>
            )}
          </>
        )}
      </section>
    </PageTransition>
  )
}
