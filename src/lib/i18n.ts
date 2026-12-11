import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import ar from '../locales/ar'
import tr from '../locales/tr'
import en from '../locales/en'
import type { Lang } from './types'

const KEY = 'odkb-lang'
const fromUrl = new URLSearchParams(window.location.search).get('lang')
const initial = (['ar', 'tr', 'en'].includes(fromUrl || '') ? fromUrl : localStorage.getItem(KEY)) || 'ar'

function applyDir(lng: string) {
  document.documentElement.lang = lng
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr'
}

i18n.use(initReactI18next).init({
  resources: { ar: { translation: ar }, tr: { translation: tr }, en: { translation: en } },
  lng: initial,
  fallbackLng: 'ar',
  interpolation: { escapeValue: false },
  returnNull: false,
})
applyDir(initial)
i18n.on('languageChanged', (l) => {
  applyDir(l)
  localStorage.setItem(KEY, l)
})

export function useLang() {
  const { t, i18n: inst } = useTranslation()
  const lang = (inst.language?.slice(0, 2) || 'ar') as Lang
  return { t, lang, dir: lang === 'ar' ? 'rtl' : 'ltr', setLang: (l: Lang) => inst.changeLanguage(l), isRtl: lang === 'ar' }
}

export default i18n
