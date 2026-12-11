import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Layers, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { supabase } from '../lib/supabase'
import type { FormTemplate } from '../lib/types'
import { cn, loc } from '../lib/utils'
import { DynIcon, Modal, Skeleton } from '../components/ui'
import { loadTemplates } from './formsApi'
import { useConfirm } from './kit'

export default function TemplatePicker({ open, onClose, onPick, busy }: { open: boolean; onClose: () => void; onPick: (t: FormTemplate) => void; busy?: boolean }) {
  const { t, lang } = useLang()
  const confirm = useConfirm()
  const { data, isLoading, refetch } = useQuery({ queryKey: ['templates'], queryFn: loadTemplates, enabled: open })

  const del = async (tpl: FormTemplate) => {
    if (!(await confirm({ title: t('admin.deleteTemplate'), text: loc(tpl.name, lang), danger: true }))) return
    const { error } = await supabase.from('form_templates').delete().eq('id', tpl.id)
    if (error) return toast.error(error.message)
    refetch()
  }

  return (
    <Modal open={open} onClose={onClose} title={t('admin.chooseTemplate')} wide>
      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {data?.map((tpl, i) => (
            <motion.div key={tpl.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="group relative">
              <button
                disabled={busy}
                onClick={() => onPick(tpl)}
                className={cn('flex h-full w-full items-start gap-4 rounded-2xl border-2 p-4 text-start transition hover:-translate-y-0.5 hover:border-gold-400 hover:shadow-lg disabled:opacity-50', tpl.id === 'blank' ? 'border-dashed border-navy-200' : 'border-navy-100')}
              >
                <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', tpl.builtin ? 'bg-gold-100 text-gold-700' : 'bg-navy-800 text-gold-400')}>
                  {tpl.builtin ? <DynIcon name={tpl.icon} className="size-6" /> : <Layers className="size-6" />}
                </span>
                <span className="min-w-0">
                  <span className="block font-black text-navy-800">{loc(tpl.name, lang)}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-navy-500">{loc(tpl.description, lang)}</span>
                  <span className="mt-2 inline-block rounded-full bg-navy-50 px-2 py-0.5 text-[11px] font-bold text-navy-500">
                    {t('admin.fieldsCount', { n: tpl.fields.filter((f) => !['heading', 'paragraph', 'divider', 'pagebreak'].includes(f.type)).length })}
                    {!tpl.builtin && ` · ${t('admin.customTemplate')}`}
                  </span>
                </span>
              </button>
              {!tpl.builtin && (
                <button onClick={() => del(tpl)} className="absolute end-3 top-3 rounded-lg p-1.5 text-navy-300 opacity-0 transition hover:bg-rose-50 hover:text-rose-600 group-hover:opacity-100"><Trash2 className="size-4" /></button>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </Modal>
  )
}
