import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle2, Crown, Eye, Layers, ScanEye, Target, Timer, UserPlus } from 'lucide-react'
import DOMPurify from 'dompurify'
import { useLang } from '../lib/i18n'
import { usePartners, useSettings, useTeam } from '../lib/api'
import { asset, cn, loc } from '../lib/utils'
import { Arrow, PageHeader } from '../components/content'
import { AnimatedMark } from '../components/brand'
import { LandmarkBg, LandmarkCaption } from '../components/landmarks'
import { DynIcon, PageTransition, Reveal, SectionHeading } from '../components/ui'

interface Office { icon: string; title: string; text: string }
interface Body { title: string; text: string; roles?: string[] }
interface Membership { title: string; text: string; conditions: string[]; rights: string[] }

const ease = [0.22, 1, 0.36, 1] as const

export default function About() {
  const { t, lang } = useLang()
  const { data: s } = useSettings()
  const { data: team } = useTeam()
  const { data: partners } = usePartners()
  const a = s!.about
  const obj = <T,>(k: string) => t(k, { returnObjects: true }) as unknown as T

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
              <img src={asset('brand/badge.webp')} alt="" className="absolute inset-0 size-full animate-spin-slow" />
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

      {/* Values */}
      <section className="relative overflow-hidden py-20 text-white md:py-28">
        <LandmarkBg k="umayyad" overlay="deep" parallax />
        <div className="absolute inset-0 bg-stripes opacity-25" />
        <LandmarkCaption k="umayyad" className="absolute bottom-4 end-4 hidden md:inline-flex" />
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

      <Structure />

      {/* Team */}
      {!!team?.length && (
        <section className="container-x py-20">
          <SectionHeading center eyebrow={t('about.teamEyebrow')} title={t('about.teamTitle')} />
          <div className="flex flex-wrap justify-center gap-7">
            {team.map((m, i) => (
              <Reveal key={m.id} delay={(i % 4) * 0.08} className="w-full sm:w-[calc(50%-1rem)] lg:w-[calc(25%-1.35rem)]">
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

      {/* Membership */}
      <section className="relative overflow-hidden py-20 md:py-28">
        <LandmarkBg k="harran" overlay="deep" parallax />
        <LandmarkCaption k="harran" className="absolute bottom-4 end-4 hidden md:inline-flex" />
        <div className="container-x relative">
          <div className="mx-auto mb-12 max-w-2xl text-center text-white">
            <Reveal><span className="section-eyebrow text-gold-300">{t('about.membershipEyebrow')}</span></Reveal>
            <Reveal delay={0.05}><h2 className="mt-3 text-3xl font-black sm:text-4xl lg:text-5xl">{t('about.membershipTitle')}</h2></Reveal>
            <Reveal delay={0.1}><p className="mt-4 text-lg text-navy-100">{t('about.membershipSubtitle')}</p></Reveal>
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            {(['affiliate', 'working'] as const).map((k, i) => {
              const m = obj<Membership>(`about.${k}`)
              return (
                <motion.div
                  key={k}
                  initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.15, duration: 0.8, ease }}
                  className={cn('rounded-[2rem] p-8 shadow-2xl md:p-10', i === 0 ? 'bg-white' : 'bg-gold-400')}
                >
                  <div className="flex items-center gap-4">
                    <span className={cn('grid size-14 place-items-center rounded-2xl', i === 0 ? 'bg-gold-400 text-navy-900' : 'bg-navy-800 text-gold-400')}>
                      {i === 0 ? <UserPlus className="size-7" /> : <Crown className="size-7" />}
                    </span>
                    <h3 className="text-2xl font-black text-navy-900">{m.title}</h3>
                  </div>
                  <p className="mt-4 leading-relaxed text-navy-700">{m.text}</p>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2">
                    {([['conditionsLabel', m.conditions], ['rightsLabel', m.rights]] as const).map(([label, list]) => (
                      <div key={label}>
                        <h4 className="mb-3 text-sm font-black uppercase tracking-wide text-navy-500">{t(`about.${label}`)}</h4>
                        <ul className="space-y-2.5">
                          {list.map((x, j) => (
                            <li key={j} className="flex gap-2.5 text-sm leading-relaxed text-navy-800">
                              <CheckCircle2 className={cn('mt-0.5 size-4 shrink-0', i === 0 ? 'text-gold-600' : 'text-navy-800')} />{x}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )
            })}
          </div>
          <Reveal delay={0.2} className="mt-10 text-center">
            <Link to="/f/membership" className="btn-gold group px-9 py-4 text-base">
              <UserPlus className="size-5" />{t('about.applyCta')}
              <Arrow className="size-5 transition group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
            </Link>
          </Reveal>
        </div>
      </section>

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

/** Organisational chart drawn from the bylaws: board → general administration (+ monitoring unit, ad-hoc committees). */
function Structure() {
  const { t } = useLang()
  const obj = <T,>(k: string) => t(k, { returnObjects: true }) as unknown as T
  const board = obj<Body>('about.board')
  const general = obj<Body>('about.general')
  const offices = obj<Office[]>('about.offices')
  const unit = obj<Body>('about.unit')
  const committees = obj<Body>('about.committees')

  return (
    <section className="container-x py-20 md:py-28">
      <SectionHeading center eyebrow={t('about.structureEyebrow')} title={t('about.structureTitle')} subtitle={t('about.structureSubtitle')} />

      {/* Board */}
      <motion.div
        initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }}
        className="relative mx-auto max-w-3xl overflow-hidden rounded-[2rem] bg-navy-800 p-8 text-center text-white shadow-2xl md:p-10"
      >
        <div className="absolute inset-0 bg-stripes opacity-40" />
        <div className="relative">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-2xl bg-gold-400 text-navy-900"><Crown className="size-7" /></span>
          <h3 className="text-2xl font-black md:text-3xl">{board.title}</h3>
          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-navy-100">{board.text}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {board.roles?.map((r, i) => (
              <motion.span key={r} initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.1 }}
                className={cn('rounded-full px-4 py-2 text-sm font-black', i === 0 ? 'bg-gold-400 text-navy-900' : 'bg-white/10 ring-1 ring-white/20')}>
                {r}
              </motion.span>
            ))}
          </div>
        </div>
      </motion.div>

      {/* connector */}
      <motion.div
        className="mx-auto h-14 w-1 origin-top rounded-full bg-gradient-to-b from-navy-800 to-gold-400"
        initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.2 }}
      />

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        {/* General administration + offices */}
        <motion.div
          initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease }}
          className="rounded-[2rem] border border-navy-100 bg-white p-7 shadow-sm md:p-9"
        >
          <div className="flex items-start gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-navy-800 text-gold-400"><Layers className="size-6" /></span>
            <div>
              <h3 className="text-2xl font-black text-navy-800">{general.title}</h3>
              <p className="mt-2 leading-relaxed text-navy-500">{general.text}</p>
            </div>
          </div>
          <div className="mt-7 grid gap-4 sm:grid-cols-2">
            {offices.map((o, i) => (
              <motion.div
                key={o.title}
                initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.07, duration: 0.6 }}
                className="group rounded-2xl bg-cream p-5 transition duration-300 hover:bg-navy-800"
              >
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-gold-400 text-navy-900 transition group-hover:scale-110"><DynIcon name={o.icon} className="size-5" /></span>
                  <h4 className="font-black text-navy-800 transition group-hover:text-white">{o.title}</h4>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-navy-500 transition group-hover:text-navy-100">{o.text}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <div className="grid content-start gap-6">
          {/* Monitoring & evaluation unit */}
          <motion.div
            initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.15, ease }}
            className="relative overflow-hidden rounded-[2rem] bg-gold-400 p-7 md:p-8"
          >
            <img src={asset('brand/map-navy.webp')} alt="" className="pointer-events-none absolute -bottom-10 -end-10 w-56 opacity-15" />
            <span className="relative grid size-12 place-items-center rounded-2xl bg-navy-800 text-gold-400"><ScanEye className="size-6" /></span>
            <h3 className="relative mt-4 text-xl font-black text-navy-900">{unit.title}</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-navy-800/85">{unit.text}</p>
            <div className="relative mt-4 flex flex-wrap gap-2">
              {unit.roles?.map((r) => <span key={r} className="rounded-full bg-navy-800 px-3 py-1.5 text-xs font-black text-white">{r}</span>)}
            </div>
          </motion.div>
          {/* Ad-hoc committees */}
          <motion.div
            initial={{ opacity: 0, x: 40 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3, ease }}
            className="rounded-[2rem] border-2 border-dashed border-navy-200 p-7 md:p-8"
          >
            <span className="grid size-12 place-items-center rounded-2xl bg-navy-50 text-navy-700"><Timer className="size-6" /></span>
            <h3 className="mt-4 text-xl font-black text-navy-800">{committees.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-navy-500">{committees.text}</p>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
