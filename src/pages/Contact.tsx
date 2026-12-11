import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, MapPin, Phone, Send } from 'lucide-react'
import { toast } from 'sonner'
import { useLang } from '../lib/i18n'
import { useSettings } from '../lib/api'
import { supabase } from '../lib/supabase'
import { loc } from '../lib/utils'
import { PageHeader } from '../components/content'
import { SocialLinks } from '../components/PublicLayout'
import { PageTransition, Reveal, Spinner } from '../components/ui'

export default function Contact() {
  const { t, lang } = useLang()
  const { data: s } = useSettings()
  const g = s!.general
  const [f, setF] = useState({ name: '', email: '', phone: '', subject: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value })

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!f.name.trim() || !f.message.trim()) return toast.error(t('form.errRequired'))
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return toast.error(t('form.errEmail'))
    setBusy(true)
    const { error } = await supabase.from('contact_messages').insert({
      name: f.name.trim(), email: f.email.trim(), phone: f.phone.trim() || null, subject: f.subject.trim() || null, message: f.message.trim(),
    })
    setBusy(false)
    if (error) return toast.error(t('errors.generic'))
    setSent(true)
    setF({ name: '', email: '', phone: '', subject: '', message: '' })
  }

  const cards = [
    g.address && { icon: MapPin, label: t('contact.address'), value: loc(g.address, lang) },
    g.email && { icon: Mail, label: t('contact.email'), value: g.email, href: `mailto:${g.email}`, ltr: true },
    g.phone && { icon: Phone, label: t('contact.phone'), value: g.phone, href: `tel:${g.phone}`, ltr: true },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string; ltr?: boolean }[]

  return (
    <PageTransition>
      <PageHeader title={t('contact.title')} subtitle={t('contact.subtitle')} crumbs={[{ label: t('nav.contact') }]} landmark="balikligol" />
      <section className="container-x -mt-10 grid gap-8 pb-24 md:-mt-14 lg:grid-cols-[.8fr_1.2fr]">
        <div className="relative z-10 space-y-4">
          {cards.map((c, i) => (
            <Reveal key={i} delay={i * 0.08}>
              <div className="card flex items-center gap-4 p-5">
                <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-gold-400 text-navy-900"><c.icon className="size-6" /></span>
                <div>
                  <div className="text-sm font-bold text-navy-400">{c.label}</div>
                  {c.href ? <a href={c.href} dir={c.ltr ? 'ltr' : undefined} className="font-latin text-lg font-black text-navy-800 hover:text-gold-700">{c.value}</a> : <div className="text-lg font-black text-navy-800">{c.value}</div>}
                </div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={0.3}>
            <div className="relative overflow-hidden rounded-3xl bg-navy-800 p-7 text-white">
              <div className="absolute inset-0 bg-stripes opacity-60" />
              <h3 className="relative text-xl font-black">{t('contact.follow')}</h3>
              <p className="relative mt-1 text-navy-200">{t('contact.followText')}</p>
              <SocialLinks socials={g.socials} className="relative mt-5" />
            </div>
          </Reveal>
          {g.map_url && (
            <Reveal delay={0.35}>
              <iframe src={g.map_url} className="h-64 w-full rounded-3xl border-0 shadow" loading="lazy" title="map" />
            </Reveal>
          )}
        </div>

        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card relative z-10 p-7 sm:p-10">
          {sent ? (
            <div className="py-16 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }} className="mx-auto grid size-20 place-items-center rounded-full bg-emerald-500 text-white"><Send className="size-9 rtl:-scale-x-100" /></motion.div>
              <h2 className="mt-6 text-2xl font-black text-navy-800">{t('contact.sentTitle')}</h2>
              <p className="mt-2 text-navy-500">{t('contact.sentText')}</p>
              <button onClick={() => setSent(false)} className="btn-ghost mt-8 text-navy-700">{t('contact.another')}</button>
            </div>
          ) : (
            <form onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <h2 className="text-2xl font-black text-navy-800">{t('contact.formTitle')}</h2>
                <p className="mt-1 text-navy-500">{t('contact.formText')}</p>
              </div>
              <div><label className="label">{t('contact.name')} *</label><input className="input" value={f.name} onChange={set('name')} maxLength={200} /></div>
              <div><label className="label">{t('contact.email')} *</label><input className="input font-latin" dir="ltr" type="email" value={f.email} onChange={set('email')} /></div>
              <div><label className="label">{t('contact.phone')}</label><input className="input font-latin" dir="ltr" value={f.phone} onChange={set('phone')} maxLength={50} /></div>
              <div><label className="label">{t('contact.subject')}</label><input className="input" value={f.subject} onChange={set('subject')} maxLength={300} /></div>
              <div className="sm:col-span-2"><label className="label">{t('contact.message')} *</label><textarea className="input min-h-40" value={f.message} onChange={set('message')} maxLength={8000} /></div>
              <div className="sm:col-span-2">
                <button disabled={busy} className="btn-gold w-full py-4 text-base sm:w-auto sm:px-12">{busy ? <Spinner /> : <Send className="size-5 rtl:-scale-x-100" />}{t('contact.send')}</button>
              </div>
            </form>
          )}
        </motion.div>
      </section>
    </PageTransition>
  )
}
