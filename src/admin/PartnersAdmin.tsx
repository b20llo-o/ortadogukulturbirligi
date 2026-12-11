import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Handshake, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { Partner } from '../lib/types'
import { asset, loc } from '../lib/utils'
import { EmptyState, Modal, Skeleton } from '../components/ui'
import { Field, I18nField, ImageInput, PageTitle, useConfirm } from './kit'

export default function PartnersAdmin() {
  const { t, lang } = useLang()
  const qc = useQueryClient()
  const confirm = useConfirm()
  const [edit, setEdit] = useState<Partial<Partner> | null>(null)
  const { data, isLoading } = useQuery({
    queryKey: ['adm-partners'],
    queryFn: async () => (await supabase.from('partners').select('*').order('sort')).data as Partner[],
  })
  const refresh = () => { qc.invalidateQueries({ queryKey: ['adm-partners'] }); qc.invalidateQueries({ queryKey: ['partners'] }) }
  const save = async () => {
    if (!edit) return
    const row = { name: edit.name || {}, logo_url: edit.logo_url || null, url: edit.url || null, sort: edit.sort ?? (data?.length || 0) }
    const res = edit.id ? await supabase.from('partners').update(row).eq('id', edit.id) : await supabase.from('partners').insert(row)
    if (res.error) return toast.error(res.error.message)
    toast.success(t('admin.saved'))
    setEdit(null)
    refresh()
  }
  const del = async (p: Partner) => {
    if (!(await confirm({ title: t('admin.deleteTitle'), text: loc(p.name, lang), danger: true }))) return
    await supabase.from('partners').delete().eq('id', p.id)
    refresh()
  }
  return (
    <div>
      <PageTitle title={t('admin.nav.partners')} subtitle={t('admin.partnersSubtitle')} actions={<button onClick={() => setEdit({ name: {} })} className="btn-gold"><Plus className="size-4" />{t('admin.addPartner')}</button>} />
      {isLoading ? <Skeleton className="h-60" /> : !data?.length ? <EmptyState icon={<Handshake className="size-7" />} title={t('admin.emptyPartners')} /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.map((p) => (
            <div key={p.id} className="card flex flex-col items-center p-5 text-center">
              <div className="grid h-20 place-items-center">{p.logo_url ? <img src={asset(p.logo_url)} alt="" className="max-h-20 max-w-full object-contain" /> : <Handshake className="size-10 text-navy-200" />}</div>
              <div className="mt-3 font-black text-navy-800">{loc(p.name, lang)}</div>
              <div className="mt-3 flex gap-1">
                <button onClick={() => setEdit(p)} className="rounded-lg p-1.5 text-navy-400 hover:bg-navy-50"><Pencil className="size-4" /></button>
                <button onClick={() => del(p)} className="rounded-lg p-1.5 text-navy-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={t('admin.addPartner')} footer={<><button onClick={() => setEdit(null)} className="btn-ghost text-navy-600">{t('admin.cancel')}</button><button onClick={save} className="btn-gold">{t('admin.save')}</button></>}>
        {edit && (
          <div className="space-y-4">
            <ImageInput label={t('admin.f.logo')} value={edit.logo_url} onChange={(v) => setEdit({ ...edit, logo_url: v })} folder="partners" aspect="aspect-[3/1]" />
            <I18nField label={t('admin.f.name')} value={edit.name} onChange={(v) => setEdit({ ...edit, name: v })} />
            <Field label={t('admin.f.website')}><input className="input font-latin" dir="ltr" value={edit.url || ''} onChange={(e) => setEdit({ ...edit, url: e.target.value })} placeholder="https://" /></Field>
          </div>
        )}
      </Modal>
    </div>
  )
}
