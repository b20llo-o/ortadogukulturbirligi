import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { KeyRound, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../lib/auth'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import { loc } from '../lib/utils'
import { Spinner } from '../components/ui'
import { Field, PageTitle, Panel } from './kit'

export default function Account() {
  const { t, lang } = useLang()
  const { admin } = useAuth()
  const [pw, setPw] = useState('')
  const [pw2, setPw2] = useState('')
  const [busy, setBusy] = useState(false)
  const { data: admins } = useQuery({
    queryKey: ['admins'],
    queryFn: async () => (await supabase.from('admins').select('member_id,full_name,title').order('member_id')).data || [],
  })
  const change = async (e: React.FormEvent) => {
    e.preventDefault()
    if (pw.length < 10) return toast.error(t('admin.acc.tooShort'))
    if (pw !== pw2) return toast.error(t('admin.acc.mismatch'))
    setBusy(true)
    const { error } = await supabase.auth.updateUser({ password: pw })
    setBusy(false)
    if (error) return toast.error(error.message)
    setPw('')
    setPw2('')
    toast.success(t('admin.acc.changed'))
  }
  return (
    <div>
      <PageTitle title={t('admin.nav.account')} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={t('admin.acc.profile')}>
          <div className="flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-2xl bg-gold-400 font-latin text-2xl font-black text-navy-900">{admin?.full_name[0]}</span>
            <div>
              <div className="font-latin text-xl font-black text-navy-800">{admin?.full_name}</div>
              <div className="font-bold text-gold-700">{loc(admin?.title, lang)}</div>
              <div className="mt-1 font-latin text-sm text-navy-400">ID: {admin?.member_id}</div>
            </div>
          </div>
          <h3 className="mt-8 mb-3 flex items-center gap-2 font-black text-navy-800"><ShieldCheck className="size-5 text-emerald-600" />{t('admin.acc.team')}</h3>
          <ul className="space-y-2">
            {admins?.map((a) => (
              <li key={a.member_id} className="flex items-center justify-between rounded-2xl bg-navy-50/60 px-4 py-3">
                <span className="font-latin font-bold text-navy-800">{a.full_name}</span>
                <span className="text-sm font-bold text-navy-500">{loc(a.title, lang)}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title={<span className="flex items-center gap-2"><KeyRound className="size-5 text-gold-600" />{t('admin.acc.changePw')}</span>}>
          <form onSubmit={change} className="space-y-4" dir="ltr">
            <Field label={t('admin.acc.newPw')}><input type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" /></Field>
            <Field label={t('admin.acc.confirmPw')}><input type="password" className="input" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" /></Field>
            <button disabled={busy} className="btn-navy">{busy && <Spinner />}{t('admin.acc.update')}</button>
          </form>
        </Panel>
      </div>
    </div>
  )
}
