import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { FilePlus, FileX, Pencil } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { cn, fmtDate } from '../lib/utils'
import { EmptyState, Skeleton } from '../components/ui'
import { PageTitle } from './kit'

interface Row { id: number; actor_name: string | null; action: string; entity: string; summary: string | null; created_at: string }

export default function ActivityLog() {
  const { t, lang } = useLang()
  const { data, isLoading } = useQuery({
    queryKey: ['adm-log'],
    queryFn: async () => (await supabase.from('activity_log').select('*').order('created_at', { ascending: false }).limit(300)).data as Row[],
  })
  const icon = (a: string) => (a === 'insert' ? FilePlus : a === 'delete' ? FileX : Pencil)
  return (
    <div>
      <PageTitle title={t('admin.nav.log')} subtitle={t('admin.logSubtitle')} />
      {isLoading ? <Skeleton className="h-96" /> : !data?.length ? <EmptyState title={t('admin.emptyLog')} /> : (
        <ol className="relative space-y-3 border-s-2 border-navy-100 ps-6">
          {data.map((r, i) => {
            const I = icon(r.action)
            return (
              <motion.li key={r.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 20) * 0.02 }} className="relative">
                <span className={cn('absolute -start-[2.15rem] top-3 grid size-6 place-items-center rounded-full ring-4 ring-[#f4f6fb]', r.action === 'insert' ? 'bg-emerald-500' : r.action === 'delete' ? 'bg-rose-500' : 'bg-gold-400')}><I className="size-3 text-white" /></span>
                <div className="card flex flex-wrap items-center justify-between gap-2 p-4">
                  <div>
                    <span className="font-latin font-black text-navy-800">{r.actor_name || '—'}</span>{' '}
                    <span className="text-navy-500">{t(`admin.log.${r.action}`)} {t(`admin.log.entity.${r.entity}`)}</span>
                    {r.summary && <span className="font-bold text-navy-700"> «{r.summary}»</span>}
                  </div>
                  <span className="text-xs font-bold text-navy-400">{fmtDate(r.created_at, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </motion.li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
