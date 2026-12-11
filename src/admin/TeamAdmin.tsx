import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { TeamMember } from '../lib/types'
import { asset, loc } from '../lib/utils'
import { EmptyState, Modal, Skeleton, Toggle } from '../components/ui'
import { I18nField, ImageInput, PageTitle, useConfirm } from './kit'

const blank = (): Partial<TeamMember> => ({ name: {}, role: {}, bio: {}, photo_url: null, socials: {}, visible: true })

export default function TeamAdmin() {
  const { t, lang } = useLang()
  const qc = useQueryClient()
  const confirm = useConfirm()
  const [edit, setEdit] = useState<Partial<TeamMember> | null>(null)
  const { data, isLoading } = useQuery({
    queryKey: ['adm-team'],
    queryFn: async () => (await supabase.from('team_members').select('*').order('sort')).data as TeamMember[],
  })
  const refresh = () => { qc.invalidateQueries({ queryKey: ['adm-team'] }); qc.invalidateQueries({ queryKey: ['team'] }) }

  const save = async () => {
    if (!edit) return
    if (!edit.name?.ar && !edit.name?.en && !edit.name?.tr) return toast.error(t('admin.errTitle'))
    const row = { name: edit.name, role: edit.role, bio: edit.bio, photo_url: edit.photo_url, socials: edit.socials || {}, visible: edit.visible ?? true, sort: edit.sort ?? (data?.length || 0) }
    const res = edit.id ? await supabase.from('team_members').update(row).eq('id', edit.id) : await supabase.from('team_members').insert(row)
    if (res.error) return toast.error(res.error.message)
    toast.success(t('admin.saved'))
    setEdit(null)
    refresh()
  }
  const move = async (i: number, d: number) => {
    if (!data) return
    const j = i + d
    if (j < 0 || j >= data.length) return
    await Promise.all([
      supabase.from('team_members').update({ sort: j }).eq('id', data[i].id),
      supabase.from('team_members').update({ sort: i }).eq('id', data[j].id),
    ])
    refresh()
  }
  const del = async (m: TeamMember) => {
    if (!(await confirm({ title: t('admin.deleteTitle'), text: loc(m.name, lang), danger: true }))) return
    await supabase.from('team_members').delete().eq('id', m.id)
    refresh()
  }

  return (
    <div>
      <PageTitle title={t('admin.nav.team')} subtitle={t('admin.teamSubtitle')} actions={<button onClick={() => setEdit(blank())} className="btn-gold"><Plus className="size-4" />{t('admin.addMember')}</button>} />
      {isLoading ? <Skeleton className="h-72" /> : !data?.length ? <EmptyState icon={<Users className="size-7" />} title={t('admin.emptyTeam')} action={<button onClick={() => setEdit(blank())} className="btn-navy"><Plus className="size-4" />{t('admin.addMember')}</button>} /> : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {data.map((m, i) => (
            <motion.div layout key={m.id} className="card overflow-hidden">
              <div className="aspect-square bg-navy-800">{m.photo_url ? <img src={asset(m.photo_url)} alt="" className="size-full object-cover" /> : <div className="grid size-full place-items-center bg-stripes text-5xl font-black text-gold-400">{loc(m.name, lang)[0]}</div>}</div>
              <div className="p-4">
                <div className="font-black text-navy-800">{loc(m.name, lang)}</div>
                <div className="text-sm font-bold text-gold-700">{loc(m.role, lang)}</div>
                {!m.visible && <div className="mt-1 text-xs font-bold text-rose-500">{t('admin.hidden')}</div>}
                <div className="mt-3 flex gap-1">
                  <button onClick={() => move(i, -1)} className="rounded-lg p-1.5 text-navy-400 hover:bg-navy-50"><ArrowUp className="size-4" /></button>
                  <button onClick={() => move(i, 1)} className="rounded-lg p-1.5 text-navy-400 hover:bg-navy-50"><ArrowDown className="size-4" /></button>
                  <span className="flex-1" />
                  <button onClick={() => setEdit(m)} className="rounded-lg p-1.5 text-navy-400 hover:bg-navy-50 hover:text-navy-700"><Pencil className="size-4" /></button>
                  <button onClick={() => del(m)} className="rounded-lg p-1.5 text-navy-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-4" /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? t('admin.editMember') : t('admin.addMember')} wide footer={<><button onClick={() => setEdit(null)} className="btn-ghost text-navy-600">{t('admin.cancel')}</button><button onClick={save} className="btn-gold">{t('admin.save')}</button></>}>
        {edit && (
          <div className="grid gap-5 sm:grid-cols-[200px_1fr]">
            <ImageInput value={edit.photo_url} onChange={(v) => setEdit({ ...edit, photo_url: v })} folder="team" aspect="aspect-square" />
            <div className="space-y-4">
              <I18nField label={t('admin.f.name')} value={edit.name} onChange={(v) => setEdit({ ...edit, name: v })} required />
              <I18nField label={t('admin.f.role')} value={edit.role} onChange={(v) => setEdit({ ...edit, role: v })} />
              <I18nField label={t('admin.f.bio')} multiline value={edit.bio} onChange={(v) => setEdit({ ...edit, bio: v })} />
              <Toggle checked={edit.visible ?? true} onChange={(v) => setEdit({ ...edit, visible: v })} label={t('admin.visible')} />
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
