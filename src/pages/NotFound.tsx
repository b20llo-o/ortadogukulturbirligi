import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useLang } from '../lib/i18n'
import { AnimatedMark } from '../components/brand'
import { PageTransition } from '../components/ui'

export default function NotFound() {
  const { t } = useLang()
  return (
    <PageTransition>
      <section className="container-x flex min-h-[70vh] flex-col items-center justify-center py-20 text-center">
        <div className="relative">
          <motion.div initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} className="font-latin text-[9rem] leading-none font-black text-navy-100 md:text-[13rem]">404</motion.div>
          <div className="absolute inset-0 grid place-items-center"><div className="w-20 md:w-28"><AnimatedMark /></div></div>
        </div>
        <h1 className="mt-6 text-3xl font-black text-navy-800">{t('notFound.title')}</h1>
        <p className="mt-3 max-w-md text-navy-500">{t('notFound.text')}</p>
        <Link to="/" className="btn-navy mt-8">{t('notFound.home')}</Link>
      </section>
    </PageTransition>
  )
}
