import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { ArrowDown, ArrowUp, Building2, Globe2, Info, Megaphone, Plus, Save, Sparkles, Trash2, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { useSettings } from '../lib/api'
import { supabase } from '../lib/supabase'
import type { SiteSettings, ValueItem } from '../lib/types'
import { ICONS, Spinner, Toggle } from '../components/ui'
import { Field, I18nField, PageTitle, Panel, Tabs } from './kit'

type Tab = 'general' | 'hero' | 'about' | 'stats' | 'announcement'
const SOCIALS = ['instagram', 'x', 'facebook', 'youtube', 'linkedin', 'telegram', 'whatsapp']

function IconSelect({ value, onChange }: { value?: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1">
      {Object.entries(ICONS).filter(([k]) => !k.startsWith("file")).map(([k, I]) => (
        <button key={k} type="button" onClick={() => onChange(k)} className={`grid size-9 place-items-center rounded-xl transition ${value === k ? 'bg-gold-400 text-navy-900' : 'bg-navy-50 text-navy-500 hover:bg-navy-100'}`}><I className="size-4" /></button>
      ))}
    </div>
  )
}

/** Editable list of {icon, title, text} items (goals, values). */
function ItemsPanel({ title, items, onChange }: { title: string; items: ValueItem[]; onChange: (items: ValueItem[]) => void }) {
  const { t } = useLang()
  const set = (i: number, patch: Partial<ValueItem>) => onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)))
  return (
    <Panel title={title} actions={<button onClick={() => onChange([...items, { title: {}, text: {}, icon: 'star' }])} className="btn-navy btn-sm"><Plus className="size-4" />{t('admin.add')}</button>}>
      <div className="space-y-4">
        {items.map((v, i) => (
          <div key={i} className="rounded-2xl bg-navy-50/50 p-4">
            <div className="mb-3 flex items-start justify-between gap-3">
              <IconSelect value={v.icon} onChange={(icon) => set(i, { icon })} />
              <div className="flex shrink-0 gap-1">
                <button onClick={() => onChange(move(items, i, -1))} className="rounded-lg p-1.5 text-navy-400 hover:bg-white"><ArrowUp className="size-4" /></button>
                <button onClick={() => onChange(move(items, i, 1))} className="rounded-lg p-1.5 text-navy-400 hover:bg-white"><ArrowDown className="size-4" /></button>
                <button onClick={() => onChange(items.filter((_, j) => j !== i))} className="rounded-lg p-1.5 text-navy-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 className="size-4" /></button>
              </div>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <I18nField label={t('admin.f.title')} value={v.title} onChange={(x) => set(i, { title: x })} />
              <I18nField label={t('admin.s.text')} value={v.text} onChange={(x) => set(i, { text: x })} />
            </div>
          </div>
        ))}
      </div>
    </Panel>
  )
}

function move<T>(arr: T[], i: number, d: number) {
  const n = [...arr]
  const j = i + d
  if (j < 0 || j >= n.length) return n
  ;[n[i], n[j]] = [n[j], n[i]]
  return n
}

export default function SettingsAdmin() {
  const { t } = useLang()
  const qc = useQueryClient()
  const { data, isPlaceholderData } = useSettings()
  const [s, setS] = useState<SiteSettings | null>(null)
  const [tab, setTab] = useState<Tab>('general')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (data && !isPlaceholderData && !s) setS(structuredClone(data))
  }, [data, isPlaceholderData, s])

  if (!s) return <div className="grid h-64 place-items-center"><Spinner className="size-8 text-gold-600" /></div>

  const up = <K extends keyof SiteSettings>(k: K, v: SiteSettings[K]) => setS({ ...s, [k]: v })

  const save = async () => {
    setSaving(true)
    const rows = (Object.keys(s) as (keyof SiteSettings)[]).map((key) => ({ key, value: s[key] }))
    const { error } = await supabase.from('site_settings').upsert(rows)
    setSaving(false)
    if (error) return toast.error(error.message)
    toast.success(t('admin.saved'))
    qc.invalidateQueries({ queryKey: ['settings'] })
  }

  const g = s.general
  return (
    <div>
      <PageTitle title={t('admin.nav.settings')} subtitle={t('admin.s.subtitle')} actions={<button onClick={save} disabled={saving} className="btn-gold">{saving ? <Spinner /> : <Save className="size-4" />}{t('admin.save')}</button>} />
      <div className="mb-6">
        <Tabs<Tab> value={tab} onChange={setTab} items={[
          { id: 'general', label: t('admin.s.general'), icon: <Building2 className="size-4" /> },
          { id: 'hero', label: t('admin.s.hero'), icon: <Sparkles className="size-4" /> },
          { id: 'about', label: t('admin.s.about'), icon: <Info className="size-4" /> },
          { id: 'stats', label: t('admin.s.stats'), icon: <TrendingUp className="size-4" /> },
          { id: 'announcement', label: t('admin.s.announcement'), icon: <Megaphone className="size-4" /> },
        ]} />
      </div>

      {tab === 'general' && (
        <div className="grid gap-6 xl:grid-cols-2">
          <Panel title={t('admin.s.identity')}>
            <div className="space-y-4">
              <I18nField label={t('admin.s.siteName')} value={g.site_name} onChange={(v) => up('general', { ...g, site_name: v })} />
              <I18nField label={t('admin.s.tagline')} multiline value={g.tagline} onChange={(v) => up('general', { ...g, tagline: v })} />
            </div>
          </Panel>
          <Panel title={t('admin.s.contact')}>
            <div className="space-y-4">
              <Field label={t('contact.email')}><input className="input font-latin" dir="ltr" value={g.email || ''} onChange={(e) => up('general', { ...g, email: e.target.value })} /></Field>
              <Field label={t('contact.phone')}><input className="input font-latin" dir="ltr" value={g.phone || ''} onChange={(e) => up('general', { ...g, phone: e.target.value })} /></Field>
              <I18nField label={t('contact.address')} value={g.address} onChange={(v) => up('general', { ...g, address: v })} />
              <Field label={t('admin.s.mapEmbed')} hint={t('admin.s.mapHint')}><input className="input font-latin" dir="ltr" value={g.map_url || ''} onChange={(e) => up('general', { ...g, map_url: e.target.value })} placeholder="https://www.google.com/maps/embed?pb=…" /></Field>
            </div>
          </Panel>
          <Panel title={<span className="flex items-center gap-2"><Globe2 className="size-5 text-gold-600" />{t('admin.s.socials')}</span>} className="xl:col-span-2">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SOCIALS.map((k) => (
                <Field key={k} label={k === 'x' ? 'X (Twitter)' : k[0].toUpperCase() + k.slice(1)}>
                  <input className="input font-latin" dir="ltr" value={g.socials?.[k] || ''} onChange={(e) => up('general', { ...g, socials: { ...g.socials, [k]: e.target.value } })} placeholder={k === 'whatsapp' ? '+90 5xx…' : 'https://'} />
                </Field>
              ))}
            </div>
          </Panel>
        </div>
      )}

      {tab === 'hero' && (
        <Panel>
          <div className="grid gap-5 lg:grid-cols-2">
            <I18nField label={t('admin.s.eyebrow')} value={s.hero.eyebrow} onChange={(v) => up('hero', { ...s.hero, eyebrow: v })} />
            <I18nField label={t('admin.s.heroTitle')} value={s.hero.title} onChange={(v) => up('hero', { ...s.hero, title: v })} />
            <I18nField label={t('admin.s.highlight')} value={s.hero.highlight} onChange={(v) => up('hero', { ...s.hero, highlight: v })} hint={t('admin.s.highlightHint')} />
            <I18nField label={t('admin.s.ctaPrimary')} value={s.hero.cta_primary} onChange={(v) => up('hero', { ...s.hero, cta_primary: v })} />
            <div className="lg:col-span-2"><I18nField label={t('admin.s.subtitle2')} multiline value={s.hero.subtitle} onChange={(v) => up('hero', { ...s.hero, subtitle: v })} /></div>
            <I18nField label={t('admin.s.ctaSecondary')} value={s.hero.cta_secondary} onChange={(v) => up('hero', { ...s.hero, cta_secondary: v })} />
          </div>
        </Panel>
      )}

      {tab === 'about' && (
        <div className="space-y-6">
          <Panel>
            <div className="space-y-5">
              <I18nField label={t('admin.s.intro')} multiline value={s.about.intro} onChange={(v) => up('about', { ...s.about, intro: v })} />
              <div className="grid gap-5 lg:grid-cols-2">
                <I18nField label={t('about.vision')} multiline value={s.about.vision} onChange={(v) => up('about', { ...s.about, vision: v })} />
                <I18nField label={t('about.mission')} multiline value={s.about.mission} onChange={(v) => up('about', { ...s.about, mission: v })} />
              </div>
              <I18nField label={t('admin.s.story')} rich value={s.about.story} onChange={(v) => up('about', { ...s.about, story: v })} />
            </div>
          </Panel>
          <ItemsPanel title={t('about.goalsTitle')} items={s.about.goals || []} onChange={(goals) => up('about', { ...s.about, goals })} />
          <ItemsPanel title={t('about.valuesTitle')} items={s.about.values} onChange={(values) => up('about', { ...s.about, values })} />
        </div>
      )}

      {tab === 'stats' && (
        <Panel title={t('admin.s.stats')} actions={<button onClick={() => up('stats', [...s.stats, { value: 0, suffix: '+', label: {}, icon: 'star' }])} className="btn-navy btn-sm"><Plus className="size-4" />{t('admin.add')}</button>}>
          <div className="space-y-4">
            {s.stats.map((st, i) => (
              <div key={i} className="grid items-end gap-4 rounded-2xl bg-navy-50/50 p-4 lg:grid-cols-[110px_80px_1fr_auto]">
                <Field label={t('admin.s.value')}><input type="number" className="input" value={st.value} onChange={(e) => up('stats', s.stats.map((x, j) => (j === i ? { ...x, value: Number(e.target.value) } : x)))} /></Field>
                <Field label={t('admin.s.suffix')}><input className="input" value={st.suffix || ''} onChange={(e) => up('stats', s.stats.map((x, j) => (j === i ? { ...x, suffix: e.target.value } : x)))} /></Field>
                <I18nField label={t('admin.s.label')} value={st.label} onChange={(v) => up('stats', s.stats.map((x, j) => (j === i ? { ...x, label: v } : x)))} />
                <div className="flex flex-col gap-2">
                  <IconSelect value={st.icon} onChange={(icon) => up('stats', s.stats.map((x, j) => (j === i ? { ...x, icon } : x)))} />
                  <button onClick={() => up('stats', s.stats.filter((_, j) => j !== i))} className="flex items-center gap-1 self-end text-xs font-bold text-rose-600"><Trash2 className="size-3.5" />{t('admin.delete')}</button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      )}

      {tab === 'announcement' && (
        <Panel>
          <div className="space-y-5">
            <Toggle checked={s.announcement.enabled} onChange={(v) => up('announcement', { ...s.announcement, enabled: v })} label={t('admin.s.showAnnouncement')} />
            <I18nField label={t('admin.s.text')} value={s.announcement.text} onChange={(v) => up('announcement', { ...s.announcement, text: v })} />
            <Field label={t('admin.s.link')} hint={t('admin.s.linkHint')}><input className="input font-latin" dir="ltr" value={s.announcement.url || ''} onChange={(e) => up('announcement', { ...s.announcement, url: e.target.value })} placeholder="/events" /></Field>
          </div>
        </Panel>
      )}
    </div>
  )
}
