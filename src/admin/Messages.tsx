import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { Download, Inbox, Mail, MailOpen, Reply, Trash2, UserPlus } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { ContactMessage } from '../lib/types'
import { cn, downloadFile, fmtDate } from '../lib/utils'
import { EmptyState, Skeleton } from '../components/ui'
import { PageTitle, Tabs, useConfirm } from './kit'

export default function Messages() {
  const { t, lang } = useLang()
  const qc = useQueryClient()
  const confirm = useConfirm()
  const [sp] = useSearchParams()
  const [tab, setTab] = useState<'inbox' | 'subscribers'>(sp.get('tab') === 'subscribers' ? 'subscribers' : 'inbox')
  const [open, setOpen] = useState<string | null>(null)

  const { data: msgs, isLoading } = useQuery({
    queryKey: ['adm-messages'],
    queryFn: async () => (await supabase.from('contact_messages').select('*').order('created_at', { ascending: false })).data as ContactMessage[],
  })
  const { data: subs } = useQuery({
    queryKey: ['adm-subs'],
    enabled: tab === 'subscribers',
    queryFn: async () => (await supabase.from('subscribers').select('*').order('created_at', { ascending: false })).data as { id: string; email: string; lang: string; created_at: string }[],
  })

  const markRead = async (m: ContactMessage, v = true) => {
    await supabase.from('contact_messages').update({ is_read: v }).eq('id', m.id)
    qc.invalidateQueries({ queryKey: ['adm-messages'] })
    qc.invalidateQueries({ queryKey: ['unread'] })
  }
  const del = async (m: ContactMessage) => {
    if (!(await confirm({ title: t('admin.deleteTitle'), text: m.subject || m.name, danger: true }))) return
    await supabase.from('contact_messages').delete().eq('id', m.id)
    qc.invalidateQueries({ queryKey: ['adm-messages'] })
    qc.invalidateQueries({ queryKey: ['unread'] })
    toast.success(t('admin.deleted'))
  }
  const delSub = async (id: string) => {
    await supabase.from('subscribers').delete().eq('id', id)
    qc.invalidateQueries({ queryKey: ['adm-subs'] })
  }
  const exportSubs = () => {
    const csv = '﻿email,lang,date\r\n' + (subs || []).map((s) => `${s.email},${s.lang || ''},${s.created_at}`).join('\r\n')
    downloadFile('subscribers.csv', csv, 'text/csv;charset=utf-8')
  }

  const unread = msgs?.filter((m) => !m.is_read).length || 0
  return (
    <div>
      <PageTitle title={t('admin.nav.messages')} subtitle={t('admin.m.subtitle')} />
      <div className="mb-6">
        <Tabs value={tab} onChange={setTab} items={[
          { id: 'inbox', label: t('admin.m.inbox'), icon: <Inbox className="size-4" />, badge: unread },
          { id: 'subscribers', label: t('admin.m.subscribers'), icon: <UserPlus className="size-4" /> },
        ]} />
      </div>
      {tab === 'inbox' ? (
        isLoading ? <Skeleton className="h-96" /> : !msgs?.length ? <EmptyState icon={<Mail className="size-7" />} title={t('admin.m.empty')} /> : (
          <ul className="space-y-3">
            {msgs.map((m) => (
              <motion.li layout key={m.id} className={cn('card overflow-hidden', !m.is_read && 'ring-2 ring-gold-300')}>
                <button onClick={() => { setOpen(open === m.id ? null : m.id); if (!m.is_read) markRead(m) }} className="flex w-full items-center gap-4 p-4 text-start">
                  <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl font-black', m.is_read ? 'bg-navy-50 text-navy-400' : 'bg-gold-400 text-navy-900')}>{m.name[0]}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className={cn('truncate text-navy-800', !m.is_read ? 'font-black' : 'font-bold')}>{m.name}</span>{!m.is_read && <span className="size-2 rounded-full bg-sky-500" />}</div>
                    <div className="truncate text-sm text-navy-500">{m.subject || m.message}</div>
                  </div>
                  <span className="shrink-0 text-xs font-bold text-navy-400">{fmtDate(m.created_at, lang, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                </button>
                <AnimatePresence>
                  {open === m.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-navy-50">
                      <div className="p-5">
                        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-bold text-navy-500">
                          <a href={`mailto:${m.email}`} className="font-latin hover:text-navy-800" dir="ltr">{m.email}</a>
                          {m.phone && <a href={`tel:${m.phone}`} className="font-latin hover:text-navy-800" dir="ltr">{m.phone}</a>}
                        </div>
                        {m.subject && <h3 className="mb-2 font-black text-navy-800">{m.subject}</h3>}
                        <p className="whitespace-pre-wrap leading-relaxed text-navy-700">{m.message}</p>
                        <div className="mt-5 flex flex-wrap gap-2">
                          <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || ''}`)}`} className="btn-navy btn-sm"><Reply className="size-4" />{t('admin.m.reply')}</a>
                          <button onClick={() => markRead(m, false)} className="btn-ghost btn-sm text-navy-600"><MailOpen className="size-4" />{t('admin.m.markUnread')}</button>
                          <button onClick={() => del(m)} className="btn btn-sm bg-rose-50 text-rose-600"><Trash2 className="size-4" />{t('admin.delete')}</button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            ))}
          </ul>
        )
      ) : (
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-bold text-navy-600">{t('admin.m.subsCount', { n: subs?.length || 0 })}</span>
            <button onClick={exportSubs} className="btn-gold btn-sm"><Download className="size-4" />CSV</button>
          </div>
          <ul className="divide-y divide-navy-50">
            {subs?.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-3">
                <span className="font-latin font-semibold text-navy-800" dir="ltr">{s.email}</span>
                <span className="flex items-center gap-4 text-xs text-navy-400">
                  <span className="uppercase">{s.lang}</span>{fmtDate(s.created_at, lang)}
                  <button onClick={() => delSub(s.id)} className="rounded-lg p-1 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-4" /></button>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
