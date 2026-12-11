import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { ClipboardList, Copy, ExternalLink, Eye, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { Post, PostType } from '../lib/types'
import { asset, cn, fmtDate, loc } from '../lib/utils'
import { EmptyState, Skeleton, Toggle, routeOf } from '../components/ui'
import { PageTitle, useConfirm } from './kit'

export default function PostsAdmin({ type }: { type: PostType }) {
  const { t, lang } = useLang()
  const qc = useQueryClient()
  const nav = useNavigate()
  const confirm = useConfirm()
  const [q, setQ] = useState('')
  const [filter, setFilter] = useState<'all' | 'published' | 'draft' | 'featured'>('all')

  const { data, isLoading } = useQuery({
    queryKey: ['adm-posts', type],
    queryFn: async () => {
      const { data, error } = await supabase.from('posts').select('*').eq('type', type).order(type === 'event' ? 'starts_at' : 'published_at', { ascending: false, nullsFirst: false })
      if (error) throw error
      return data as Post[]
    },
  })

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Post> }) => {
      const { error } = await supabase.from('posts').update(patch).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['adm-posts', type] }); qc.invalidateQueries({ queryKey: ['posts'] }) },
    onError: (e) => toast.error((e as Error).message),
  })

  const remove = async (p: Post) => {
    if (!(await confirm({ title: t('admin.deleteTitle'), text: loc(p.title, lang), danger: true, confirmLabel: t('admin.delete') }))) return
    const { error } = await supabase.from('posts').delete().eq('id', p.id)
    if (error) return toast.error(error.message)
    toast.success(t('admin.deleted'))
    qc.invalidateQueries({ queryKey: ['adm-posts', type] })
  }

  const duplicate = async (p: Post) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, created_at, updated_at, views, ...rest } = p
    const copy = { ...rest, slug: `${p.slug}-copy-${Date.now().toString(36).slice(-4)}`, published: false, title: Object.fromEntries(Object.entries(p.title).map(([k, v]) => [k, `${v} (${t('admin.copy')})`])) }
    const { data: row, error } = await supabase.from('posts').insert(copy).select('id').single()
    if (error) return toast.error(error.message)
    toast.success(t('admin.duplicated'))
    nav(`/admin/posts/${row.id}`)
  }

  const list = useMemo(() => {
    let l = data || []
    if (filter === 'published') l = l.filter((p) => p.published)
    if (filter === 'draft') l = l.filter((p) => !p.published)
    if (filter === 'featured') l = l.filter((p) => p.featured)
    const s = q.trim().toLowerCase()
    if (s) l = l.filter((p) => [p.title.ar, p.title.tr, p.title.en, p.slug].join(' ').toLowerCase().includes(s))
    return l
  }, [data, q, filter])

  const key = routeOf(type)
  return (
    <div>
      <PageTitle
        title={t(`admin.nav.${key}`)}
        subtitle={t('admin.postsSubtitle', { n: data?.length ?? 0 })}
        actions={<Link to={`/admin/posts/new/${type}`} className="btn-gold"><Plus className="size-4" />{t(`admin.new.${type}`)}</Link>}
      />
      <div className="mb-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute start-4 top-1/2 size-5 -translate-y-1/2 text-navy-300" />
          <input className="input ps-12" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('common.search')} />
        </div>
        <select className="input sm:w-48" value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}>
          {(['all', 'published', 'draft', 'featured'] as const).map((f) => <option key={f} value={f}>{t(`admin.filter.${f}`)}</option>)}
        </select>
      </div>

      {isLoading ? (
        <div className="space-y-3">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : !list.length ? (
        <EmptyState title={t('admin.emptyPosts')} action={<Link to={`/admin/posts/new/${type}`} className="btn-navy"><Plus className="size-4" />{t(`admin.new.${type}`)}</Link>} />
      ) : (
        <ul className="space-y-3">
          <AnimatePresence>
            {list.map((p, i) => (
              <motion.li key={p.id} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ delay: i * 0.03 }} className="card flex flex-col gap-4 p-3 sm:flex-row sm:items-center">
                <Link to={`/admin/posts/${p.id}`} className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl sm:w-44">
                  <img src={asset(p.cover_url)} alt="" className="size-full object-cover" />
                  {!p.published && <span className="absolute inset-0 grid place-items-center bg-navy-950/60 text-xs font-black text-white">{t('admin.draft')}</span>}
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {p.featured && <Star className="size-4 fill-gold-400 text-gold-500" />}
                    <Link to={`/admin/posts/${p.id}`} className="truncate text-lg font-black text-navy-800 hover:text-navy-600">{loc(p.title, lang) || '—'}</Link>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-navy-400">
                    <span>{fmtDate(type === 'event' && p.starts_at ? p.starts_at : p.published_at, lang, { day: 'numeric', month: 'short', year: 'numeric', hour: type === 'event' ? '2-digit' : undefined, minute: type === 'event' ? '2-digit' : undefined })}</span>
                    <span className="flex items-center gap-1"><Eye className="size-3.5" />{p.views}</span>
                    {p.form_id && <span className="flex items-center gap-1 text-emerald-600"><ClipboardList className="size-3.5" />{t('admin.hasForm')}</span>}
                    <span className="flex gap-1">{(['ar', 'tr', 'en'] as const).map((l) => <span key={l} className={cn('rounded px-1 font-latin text-[10px] uppercase', p.title[l] ? 'bg-emerald-100 text-emerald-700' : 'bg-navy-100 text-navy-400')}>{l}</span>)}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 sm:gap-2">
                  <Toggle checked={p.published} onChange={(v) => update.mutate({ id: p.id, patch: { published: v } })} label={<span className="text-xs">{t('admin.published')}</span>} />
                  <button title={t('admin.feature')} onClick={() => update.mutate({ id: p.id, patch: { featured: !p.featured } })} className={cn('rounded-xl p-2 transition hover:bg-gold-50', p.featured ? 'text-gold-500' : 'text-navy-300')}><Star className={cn('size-5', p.featured && 'fill-gold-400')} /></button>
                  <a title={t('admin.view')} href={`${import.meta.env.BASE_URL}${key}/${p.slug}`} target="_blank" rel="noreferrer" className="rounded-xl p-2 text-navy-400 hover:bg-navy-50 hover:text-navy-700"><ExternalLink className="size-5" /></a>
                  <button title={t('admin.duplicate')} onClick={() => duplicate(p)} className="rounded-xl p-2 text-navy-400 hover:bg-navy-50 hover:text-navy-700"><Copy className="size-5" /></button>
                  <Link title={t('admin.edit')} to={`/admin/posts/${p.id}`} className="rounded-xl p-2 text-navy-400 hover:bg-navy-50 hover:text-navy-700"><Pencil className="size-5" /></Link>
                  <button title={t('admin.delete')} onClick={() => remove(p)} className="rounded-xl p-2 text-navy-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-5" /></button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </div>
  )
}
