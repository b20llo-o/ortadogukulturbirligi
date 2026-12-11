import { motion } from 'framer-motion'
import { Eye, Target } from 'lucide-react'
import DOMPurify from 'dompurify'
import { useLang } from '../lib/i18n'
import { usePartners, useSettings, useTeam } from '../lib/api'
import { asset, cn, loc } from '../lib/utils'
import { PageHeader } from '../components/content'
import { AnimatedMark } from '../components/brand'
import { CountUp, DynIcon, PageTransition, Reveal, SectionHeading } from '../components/ui'

export default function About() {
  const { t, lang } = useLang()
  const { data: s } = useSettings()
  const { data: team } = useTeam()
  const { data: partners } = usePartners()
  const a = s!.about
  return (
    <PageTransition>
      <PageHeader title={t('about.title')} subtitle={loc(s!.general.tagline, lang)} crumbs={[{ label: t('nav.about') }]} />

      <section className="container-x py-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1fr_.8fr]">
          <div>
            <Reveal><span className="section-eyebrow">{t('about.whoWeAre')}</span></Reveal>
            <Reveal delay={0.05}><p className="mt-5 text-2xl font-bold leading-loose text-navy-800">{loc(a.intro, lang)}</p></Reveal>
            <Reveal delay={0.1}>
              <div className="prose-rich mt-6 text-navy-600" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(loc(a.story, lang)) }} />
            </Reveal>
          </div>
          <Reveal className="relative mx-auto w-full max-w-md">
            <div className="relative aspect-square">
              <img src={asset('brand/badge.webp')} alt="" className="absolute inset-0 size-full animate-spin-slow" />
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container-x grid gap-6 pb-20 md:grid-cols-2">
        {[
          { icon: Eye, title: t('about.vision'), text: loc(a.vision, lang), dark: true },
          { icon: Target, title: t('about.mission'), text: loc(a.mission, lang), dark: false },
        ].map((c, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.12, duration: 0.7 }}
            className={cn('relative overflow-hidden rounded-[2rem] p-9 md:p-12', c.dark ? 'bg-navy-800 text-white' : 'bg-gold-400 text-navy-900')}
          >
            <img src={asset(c.dark ? 'brand/map-gold.webp' : 'brand/map-navy.webp')} alt="" className="pointer-events-none absolute -bottom-16 -end-16 w-80 opacity-15" />
            <div className={cn('mb-6 grid size-16 place-items-center rounded-2xl', c.dark ? 'bg-gold-400 text-navy-900' : 'bg-navy-800 text-gold-400')}><c.icon className="size-8" /></div>
            <h3 className="text-3xl font-black">{c.title}</h3>
            <p className={cn('relative mt-4 text-lg leading-loose', c.dark ? 'text-navy-100' : 'text-navy-800/85')}>{c.text}</p>
          </motion.div>
        ))}
      </section>

      <section className="bg-white py-20">
        <div className="container-x">
          <SectionHeading center eyebrow={t('about.valuesEyebrow')} title={t('about.valuesTitle')} />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {a.values.map((v, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <div className="group h-full rounded-3xl border border-navy-50 bg-cream p-7 transition duration-500 hover:-translate-y-2 hover:bg-navy-800 hover:shadow-2xl">
                  <div className="mb-5 grid size-14 place-items-center rounded-2xl bg-gold-400 text-navy-900 transition duration-500 group-hover:rotate-[360deg]"><DynIcon name={v.icon} className="size-7" /></div>
                  <h3 className="text-xl font-black text-navy-800 transition group-hover:text-white">{loc(v.title, lang)}</h3>
                  <p className="mt-2 leading-relaxed text-navy-500 transition group-hover:text-navy-100">{loc(v.text, lang)}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-navy-800 py-16 text-white">
        <div className="absolute inset-0 bg-stripes opacity-50" />
        <div className="container-x relative grid grid-cols-2 gap-8 lg:grid-cols-4">
          {s!.stats.map((st, i) => (
            <Reveal key={i} delay={i * 0.08} className="text-center">
              <div className="text-4xl font-black text-gold-400 md:text-5xl"><CountUp to={st.value} suffix={st.suffix} lang={lang} /></div>
              <div className="mt-2 font-bold text-navy-100">{loc(st.label, lang)}</div>
            </Reveal>
          ))}
        </div>
      </section>

      {!!team?.length && (
        <section className="container-x py-20">
          <SectionHeading center eyebrow={t('about.teamEyebrow')} title={t('about.teamTitle')} />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((m, i) => (
              <Reveal key={m.id} delay={(i % 4) * 0.08}>
                <div className="group card overflow-hidden text-center">
                  <div className="relative aspect-[4/4.4] overflow-hidden bg-navy-800">
                    {m.photo_url ? (
                      <img src={asset(m.photo_url)} alt="" className="size-full object-cover transition duration-700 group-hover:scale-105" />
                    ) : (
                      <div className="grid size-full place-items-center bg-stripes"><div className="w-24"><AnimatedMark white /></div></div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 h-1.5 origin-left scale-x-0 bg-gold-400 transition-transform duration-500 group-hover:scale-x-100" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-lg font-black text-navy-800">{loc(m.name, lang)}</h3>
                    <p className="mt-1 text-sm font-bold text-gold-700">{loc(m.role, lang)}</p>
                    {loc(m.bio, lang) && <p className="mt-3 text-sm leading-relaxed text-navy-500">{loc(m.bio, lang)}</p>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {!!partners?.length && (
        <section className="bg-white py-16">
          <div className="container-x">
            <SectionHeading center eyebrow={t('home.partners')} title={t('about.partnersTitle')} />
            <div className="flex flex-wrap items-center justify-center gap-10">
              {partners.map((p) => (
                <a key={p.id} href={p.url || undefined} target="_blank" rel="noreferrer" className="grayscale transition hover:grayscale-0">
                  {p.logo_url ? <img src={asset(p.logo_url)} alt={loc(p.name, lang)} className="max-h-16 w-auto" /> : <span className="text-xl font-black text-navy-400">{loc(p.name, lang)}</span>}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </PageTransition>
  )
}
