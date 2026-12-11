import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, Target, UserPlus } from 'lucide-react'
import DOMPurify from 'dompurify'
import { useLang } from '../lib/i18n'
import { usePartners, useSettings } from '../lib/api'
import { asset, cn, loc } from '../lib/utils'
import { Arrow, PageHeader } from '../components/content'
import { LandmarkBg, LandmarkCaption } from '../components/landmarks'
import { DynIcon, PageTransition, Reveal, SectionHeading } from '../components/ui'


const ease = [0.22, 1, 0.36, 1] as const

export default function About() {
  const { t, lang } = useLang()
  const { data: s } = useSettings()
  const { data: partners } = usePartners()
  const a = s!.about

  return (
    <PageTransition>
      <PageHeader title={t('about.title')} subtitle={loc(s!.general.tagline, lang)} crumbs={[{ label: t('nav.about') }]} landmark="aqsa" />

      {/* Who we are */}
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
              <img src={asset('brand/badge.webp')} alt="" className="absolute inset-0 size-full" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Vision & mission */}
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

      {/* Strategic goals */}
      {!!a.goals?.length && (
        <section className="bg-white py-20 md:py-24">
          <div className="container-x">
            <SectionHeading center eyebrow={t('about.goalsEyebrow')} title={t('about.goalsTitle')} subtitle={t('about.goalsSubtitle')} />
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {a.goals.map((g, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
                  transition={{ delay: (i % 3) * 0.1, duration: 0.7, ease }}
                  className={cn('group relative overflow-hidden rounded-3xl border border-navy-50 bg-cream p-7 transition duration-500 hover:-translate-y-1.5 hover:border-gold-300 hover:shadow-xl',
                    i === a.goals!.length - 1 && a.goals!.length % 3 === 1 && 'lg:col-start-2')}
                >
                  <span className="pointer-events-none absolute -end-2 -top-6 text-8xl font-black text-navy-800/[0.06] transition duration-500 group-hover:text-gold-400/30">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="relative mb-5 grid size-14 place-items-center rounded-2xl bg-navy-800 text-gold-400 transition duration-500 group-hover:-rotate-6 group-hover:bg-gold-400 group-hover:text-navy-900">
                    <DynIcon name={g.icon} className="size-7" />
                  </div>
                  <h3 className="relative text-xl font-black text-navy-800">{loc(g.title, lang)}</h3>
                  <p className="relative mt-2 leading-relaxed text-navy-500">{loc(g.text, lang)}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Values + membership share one photo */}
      <div className="relative overflow-hidden text-white">
        <LandmarkBg k="umayyad" overlay="deep" parallax />
        <div className="absolute inset-0 bg-stripes opacity-20" />
        <LandmarkCaption k="umayyad" className="absolute bottom-4 end-4 z-10 hidden md:inline-flex" />
      <section className="relative pt-20 pb-14 md:pt-28 md:pb-16">
        <div className="container-x relative">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <Reveal><span className="section-eyebrow text-gold-300">{t('about.valuesEyebrow')}</span></Reveal>
            <Reveal delay={0.05}><h2 className="mt-3 text-3xl font-black sm:text-4xl lg:text-5xl">{t('about.valuesTitle')}</h2></Reveal>
            <Reveal delay={0.1}><p className="mt-4 text-lg text-navy-100">{t('about.valuesSubtitle')}</p></Reveal>
          </div>
          <div className="mx-auto flex max-w-5xl flex-wrap justify-center gap-3 md:gap-4">
            {a.values.map((v, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.6, y: 20 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true }}
                transition={{ delay: i * 0.04, type: 'spring', stiffness: 220, damping: 18 }}
                whileHover={{ y: -4 }}
                className="group flex items-center gap-3 rounded-2xl bg-white/10 py-2.5 pe-5 ps-2.5 ring-1 ring-white/15 backdrop-blur-md transition-colors duration-300 hover:bg-gold-400 hover:text-navy-900"
                title={loc(v.text, lang) || undefined}
              >
                <span className="grid size-10 place-items-center rounded-xl bg-gold-400 text-navy-900 transition-colors duration-300 group-hover:bg-navy-800 group-hover:text-gold-400">
                  <DynIcon name={v.icon} className="size-5" />
                </span>
                <span className="text-base font-black md:text-lg">{loc(v.title, lang)}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-x relative"><div className="mx-auto h-px max-w-3xl bg-gradient-to-r from-transparent via-gold-400/60 to-transparent" /></div>

      {/* Membership */}
      <section className="relative pt-14 pb-20 md:pt-16 md:pb-28">
        <div className="container-x relative">
          <div className="mx-auto mb-10 max-w-2xl text-center text-white">
            <Reveal><span className="section-eyebrow text-gold-300">{t('about.membershipEyebrow')}</span></Reveal>
            <Reveal delay={0.05}><h2 className="mt-3 text-3xl font-black sm:text-4xl lg:text-5xl">{t('about.membershipTitle')}</h2></Reveal>
            <Reveal delay={0.1}><p className="mt-4 text-lg text-navy-100">{t('about.membershipSubtitle')}</p></Reveal>
          </div>
          <Reveal delay={0.15} className="text-center">
            <Link to="/f/membership" className="btn-gold group px-9 py-4 text-base">
              <UserPlus className="size-5" />{t('about.applyCta')}
              <Arrow className="size-5 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>
      </div>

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
