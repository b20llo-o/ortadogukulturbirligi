import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDown, ArrowUp, GitBranch, ListPlus, Plus, Trash2, X } from 'lucide-react'
import { useLang } from '../lib/i18n'
import { LANGS, type FieldOption, type FieldType, type FormField, type Lang } from '../lib/types'
import { cn, loc, uid } from '../lib/utils'
import { Toggle } from '../components/ui'
import { CHOICE_TYPES, LAYOUT_TYPES, isInput } from '../forms/logic'
import { FIELD_TYPES, metaOf, newField } from '../forms/schema'
import { Field, I18nField, LANG_SHORT } from './kit'

function OptionsEditor({ label, value, onChange }: { label: string; value: FieldOption[]; onChange: (v: FieldOption[]) => void }) {
  const { t } = useLang()
  const [l, setL] = useState<Lang>('ar')
  const [bulk, setBulk] = useState<string | null>(null)
  const upd = (i: number, s: string) => onChange(value.map((o, j) => (j === i ? { ...o, label: { ...o.label, [l]: s } } : o)))
  const move = (i: number, d: number) => {
    const n = [...value]
    const j = i + d
    if (j < 0 || j >= n.length) return
    ;[n[i], n[j]] = [n[j], n[i]]
    onChange(n)
  }
  const applyBulk = () => {
    const lines = (bulk || '').split('\n').map((s) => s.trim()).filter(Boolean)
    onChange(lines.map((s, i) => (value[i] ? { ...value[i], label: { ...value[i].label, [l]: s } } : { id: uid('o'), label: { [l]: s } })))
    setBulk(null)
  }
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <label className="label mb-0">{label}</label>
        <div className="flex gap-1 rounded-xl bg-navy-50 p-1">
          {LANGS.map((x) => (
            <button key={x} type="button" onClick={() => setL(x)} className={cn('rounded-lg px-2 py-0.5 text-xs font-black', l === x ? 'bg-white text-navy-800 shadow' : 'text-navy-400')}>{LANG_SHORT[x]}</button>
          ))}
        </div>
      </div>
      {bulk !== null ? (
        <div>
          <textarea className="input font-semibold" rows={6} value={bulk} onChange={(e) => setBulk(e.target.value)} dir={l === 'ar' ? 'rtl' : 'ltr'} placeholder={t('admin.b.bulkHint')} />
          <div className="mt-2 flex gap-2">
            <button type="button" onClick={applyBulk} className="btn-navy btn-sm">{t('admin.apply')}</button>
            <button type="button" onClick={() => setBulk(null)} className="btn-ghost btn-sm text-navy-600">{t('admin.cancel')}</button>
          </div>
        </div>
      ) : (
        <>
          <ul className="space-y-1.5">
            {value.map((o, i) => (
              <motion.li layout key={o.id} className="flex items-center gap-1">
                <span className="w-5 text-center font-latin text-xs font-bold text-navy-300">{i + 1}</span>
                <input className="input py-2 text-sm" dir={l === 'ar' ? 'rtl' : 'ltr'} value={o.label[l] || ''} placeholder={loc(o.label, 'ar')} onChange={(e) => upd(i, e.target.value)} />
                <button type="button" onClick={() => move(i, -1)} className="rounded-lg p-1 text-navy-300 hover:text-navy-700"><ArrowUp className="size-3.5" /></button>
                <button type="button" onClick={() => move(i, 1)} className="rounded-lg p-1 text-navy-300 hover:text-navy-700"><ArrowDown className="size-3.5" /></button>
                <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} className="rounded-lg p-1 text-navy-300 hover:text-rose-600"><X className="size-4" /></button>
              </motion.li>
            ))}
          </ul>
          <div className="mt-2 flex gap-3">
            <button type="button" onClick={() => onChange([...value, { id: uid('o'), label: { [l]: `${t('admin.b.option')} ${value.length + 1}` } }])} className="flex items-center gap-1 text-sm font-bold text-gold-700 hover:underline"><Plus className="size-4" />{t('admin.b.addOption')}</button>
            <button type="button" onClick={() => setBulk(value.map((o) => o.label[l] || '').join('\n'))} className="flex items-center gap-1 text-sm font-bold text-navy-500 hover:underline"><ListPlus className="size-4" />{t('admin.b.bulk')}</button>
          </div>
        </>
      )}
    </div>
  )
}

function num(v: string) {
  return v === '' ? undefined : Number(v)
}

export default function FieldInspector({ field: f, fields, onChange, onDelete }: { field: FormField; fields: FormField[]; onChange: (f: FormField) => void; onDelete: () => void }) {
  const { t, lang } = useLang()
  const set = <K extends keyof FormField>(k: K, v: FormField[K]) => onChange({ ...f, [k]: v })
  const meta = metaOf(f.type)
  const idx = fields.findIndex((x) => x.id === f.id)
  const sources = fields.slice(0, idx).filter((x) => isInput(x) && !['file', 'signature', 'matrix', 'ranking'].includes(x.type))
  const src = sources.find((x) => x.id === f.condition?.field)
  const textual = ['text', 'textarea', 'email', 'phone', 'number', 'url', 'select', 'country'].includes(f.type)

  const changeType = (type: FieldType) => {
    const base = newField(type)
    onChange({ ...base, ...f, type, options: CHOICE_TYPES.includes(type) || type === 'matrix' ? f.options?.length ? f.options : base.options : f.options, rows: type === 'matrix' ? f.rows || base.rows : f.rows, content: f.content || base.content })
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-gold-400 text-navy-900"><meta.icon className="size-5" /></span>
        <select className="input flex-1 py-2 font-bold" value={f.type} onChange={(e) => changeType(e.target.value as FieldType)}>
          {FIELD_TYPES.map((m) => <option key={m.type} value={m.type}>{t(`fieldTypes.${m.type}`)}</option>)}
        </select>
        <button onClick={onDelete} className="rounded-xl p-2 text-navy-400 hover:bg-rose-50 hover:text-rose-600" title={t('admin.delete')}><Trash2 className="size-5" /></button>
      </div>

      {!['divider', 'pagebreak'].includes(f.type) && f.type !== 'paragraph' && (
        <I18nField label={f.type === 'heading' ? t('admin.b.headingText') : t('admin.b.question')} value={f.label} onChange={(v) => set('label', v)} />
      )}
      {(f.type === 'paragraph' || f.type === 'consent') && <I18nField label={t('admin.b.content')} multiline value={f.content} onChange={(v) => set('content', v)} />}
      {!LAYOUT_TYPES.includes(f.type) || f.type === 'heading' ? <I18nField label={t('admin.b.help')} value={f.help} onChange={(v) => set('help', v)} /> : null}
      {textual && f.type !== 'country' && f.type !== 'select' ? <I18nField label={t('admin.b.placeholder')} value={f.placeholder} onChange={(v) => set('placeholder', v)} /> : null}

      {isInput(f) && (
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl bg-navy-50/60 p-4">
          <Toggle checked={!!f.required} onChange={(v) => set('required', v)} label={t('admin.b.required')} />
          <div className="flex items-center gap-2 text-sm font-semibold text-navy-700">
            {t('admin.b.width')}
            <div className="flex rounded-xl bg-white p-1 ring-1 ring-navy-100">
              {(['full', 'half'] as const).map((w) => (
                <button key={w} type="button" onClick={() => set('width', w)} className={cn('rounded-lg px-3 py-1 text-xs font-bold', (f.width || 'full') === w ? 'bg-navy-700 text-white' : 'text-navy-500')}>{t(`admin.b.${w}`)}</button>
              ))}
            </div>
          </div>
        </div>
      )}

      {(CHOICE_TYPES.includes(f.type) || f.type === 'matrix') && (
        <OptionsEditor label={f.type === 'matrix' ? t('admin.b.columns') : t('admin.b.options')} value={f.options || []} onChange={(v) => set('options', v)} />
      )}
      {f.type === 'matrix' && <OptionsEditor label={t('admin.b.rows')} value={f.rows || []} onChange={(v) => set('rows', v)} />}
      {['radio', 'checkbox', 'select'].includes(f.type) && <Toggle checked={!!f.allowOther} onChange={(v) => set('allowOther', v)} label={t('admin.b.allowOther')} />}

      {(f.type === 'text' || f.type === 'textarea') && (
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('admin.b.minLength')}><input type="number" min={0} className="input py-2" value={f.minLength ?? ''} onChange={(e) => set('minLength', num(e.target.value))} /></Field>
          <Field label={t('admin.b.maxLength')}><input type="number" min={0} className="input py-2" value={f.maxLength ?? ''} onChange={(e) => set('maxLength', num(e.target.value))} /></Field>
        </div>
      )}
      {f.type === 'text' && (
        <details className="rounded-2xl bg-navy-50/60 p-4">
          <summary className="cursor-pointer text-sm font-bold text-navy-700">{t('admin.b.advancedValidation')}</summary>
          <div className="mt-3 space-y-3">
            <Field label={t('admin.b.pattern')} hint={t('admin.b.patternHint')}><input className="input py-2 font-latin" dir="ltr" value={f.pattern || ''} onChange={(e) => set('pattern', e.target.value || undefined)} placeholder="[0-9]{11}" /></Field>
            <I18nField label={t('admin.b.patternMessage')} value={f.patternMessage} onChange={(v) => set('patternMessage', v)} />
          </div>
        </details>
      )}
      {f.type === 'number' && (
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('admin.b.min')}><input type="number" className="input py-2" value={f.min ?? ''} onChange={(e) => set('min', num(e.target.value))} /></Field>
          <Field label={t('admin.b.max')}><input type="number" className="input py-2" value={f.max ?? ''} onChange={(e) => set('max', num(e.target.value))} /></Field>
        </div>
      )}
      {f.type === 'checkbox' && (
        <div className="grid grid-cols-2 gap-3">
          <Field label={t('admin.b.minSelect')}><input type="number" min={0} className="input py-2" value={f.minSelect ?? ''} onChange={(e) => set('minSelect', num(e.target.value))} /></Field>
          <Field label={t('admin.b.maxSelect')}><input type="number" min={0} className="input py-2" value={f.maxSelect ?? ''} onChange={(e) => set('maxSelect', num(e.target.value))} /></Field>
        </div>
      )}
      {f.type === 'scale' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('admin.b.from')}><select className="input py-2" value={f.scaleMin ?? 1} onChange={(e) => set('scaleMin', Number(e.target.value))}>{[0, 1].map((n) => <option key={n}>{n}</option>)}</select></Field>
            <Field label={t('admin.b.to')}><select className="input py-2" value={f.scaleMax ?? 10} onChange={(e) => set('scaleMax', Number(e.target.value))}>{[3, 4, 5, 6, 7, 8, 9, 10].map((n) => <option key={n}>{n}</option>)}</select></Field>
          </div>
          <I18nField label={t('admin.b.minLabel')} value={f.minLabel} onChange={(v) => set('minLabel', v)} />
          <I18nField label={t('admin.b.maxLabel')} value={f.maxLabel} onChange={(v) => set('maxLabel', v)} />
        </>
      )}
      {f.type === 'rating' && (
        <Field label={t('admin.b.stars')}><select className="input py-2" value={f.ratingMax ?? 5} onChange={(e) => set('ratingMax', Number(e.target.value))}>{[3, 4, 5, 6, 7, 10].map((n) => <option key={n}>{n}</option>)}</select></Field>
      )}
      {f.type === 'file' && (
        <div className="space-y-3">
          <Field label={t('admin.b.accept')} hint={t('admin.b.acceptHint')}>
            <select className="input py-2" value={f.accept || ''} onChange={(e) => set('accept', e.target.value)}>
              <option value="">{t('admin.b.anyFile')}</option>
              <option value="image/*">{t('admin.b.images')}</option>
              <option value=".pdf">PDF</option>
              <option value=".pdf,.doc,.docx">{t('admin.b.documents')}</option>
              <option value="image/*,.pdf,.doc,.docx">{t('admin.b.imagesDocs')}</option>
              <option value="video/*">{t('admin.b.videos')}</option>
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label={t('admin.b.maxSize')}><input type="number" min={1} max={10} className="input py-2" value={f.maxSizeMb ?? 5} onChange={(e) => set('maxSizeMb', Math.min(10, Number(e.target.value) || 1))} /></Field>
            <Field label={t('admin.b.maxFiles')}><input type="number" min={1} max={10} className="input py-2" value={f.maxFiles ?? 1} onChange={(e) => set('maxFiles', Math.max(1, Number(e.target.value) || 1))} /></Field>
          </div>
        </div>
      )}
      {f.type === 'email' && <Toggle checked={!!f.isEmailKey} onChange={(v) => set('isEmailKey', v)} label={t('admin.b.emailKey')} />}

      {f.type !== 'pagebreak' && (
        <div className="rounded-2xl border-2 border-dashed border-navy-100 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-black text-navy-800"><GitBranch className="size-4 text-gold-600" />{t('admin.b.logic')}</span>
            <Toggle checked={!!f.condition} onChange={(v) => set('condition', v ? { field: sources[sources.length - 1]?.id || '', op: 'eq', value: '' } : null)} disabled={!sources.length && !f.condition} />
          </div>
          {!sources.length && !f.condition && <p className="text-xs text-navy-400">{t('admin.b.logicNone')}</p>}
          {f.condition && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-navy-500">{t('admin.b.showWhen')}</p>
              <select className="input py-2 text-sm" value={f.condition.field} onChange={(e) => set('condition', { ...f.condition!, field: e.target.value, value: '' })}>
                <option value="">—</option>
                {sources.map((s) => <option key={s.id} value={s.id}>{loc(s.label, lang) || s.id}</option>)}
              </select>
              <select className="input py-2 text-sm" value={f.condition.op} onChange={(e) => set('condition', { ...f.condition!, op: e.target.value as NonNullable<FormField['condition']>['op'] })}>
                {(['eq', 'neq', 'includes', 'filled', 'empty', 'gt', 'lt'] as const).map((o) => <option key={o} value={o}>{t(`admin.ops.${o}`)}</option>)}
              </select>
              {!['filled', 'empty'].includes(f.condition.op) && (
                src && (src.options?.length || src.type === 'yesno') ? (
                  <select className="input py-2 text-sm" value={f.condition.value || ''} onChange={(e) => set('condition', { ...f.condition!, value: e.target.value })}>
                    <option value="">—</option>
                    {src.type === 'yesno'
                      ? (['yes', 'no'] as const).map((k) => <option key={k} value={k}>{t(`form.${k}`)}</option>)
                      : src.options!.map((o) => <option key={o.id} value={o.id}>{loc(o.label, lang)}</option>)}
                  </select>
                ) : (
                  <input className="input py-2 text-sm" value={f.condition.value || ''} onChange={(e) => set('condition', { ...f.condition!, value: e.target.value })} placeholder={t('admin.b.value')} />
                )
              )}
            </div>
          )}
        </div>
      )}
      <p className="font-latin text-[11px] text-navy-300" dir="ltr">id: {f.id}</p>
    </div>
  )
}
