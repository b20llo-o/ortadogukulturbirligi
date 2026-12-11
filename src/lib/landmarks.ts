import type { L10n } from './types'

/**
 * Landmark photographs used as backgrounds. All are from Wikimedia Commons under
 * free licences; they were resized and re-encoded as WebP for the web.
 */
export interface Landmark {
  key: string
  name: L10n
  place: L10n
  author: string
  license: string
  source: string
}

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, '_'))}`

export const LANDMARKS: Landmark[] = [
  {
    key: 'harran', author: 'Dosseman', license: 'CC BY-SA 4.0', source: commons('Harran Beehive houses 196.jpg'),
    name: { ar: 'بيوت القباب الطينية', tr: 'Kümbet Evleri', en: 'Beehive houses' },
    place: { ar: 'حرّان، شانلي أورفا', tr: 'Harran, Şanlıurfa', en: 'Harran, Şanlıurfa' },
  },
  {
    key: 'petra', author: 'Vyacheslav Argenberg', license: 'CC BY 4.0', source: commons('Al-Khazneh (The Treasury) 2, Petra, Jordan.jpg'),
    name: { ar: 'الخزنة', tr: 'Hazine', en: 'Al-Khazneh' },
    place: { ar: 'البتراء، الأردن', tr: 'Petra, Ürdün', en: 'Petra, Jordan' },
  },
  {
    key: 'aqsa', author: 'Godot13', license: 'CC BY-SA 4.0', source: commons('Jerusalem-2013-Temple Mount-Dome of the Rock & Chain.jpg'),
    name: { ar: 'قبة الصخرة', tr: 'Kubbetü’s-Sahra', en: 'Dome of the Rock' },
    place: { ar: 'القدس، فلسطين', tr: 'Kudüs, Filistin', en: 'Jerusalem, Palestine' },
  },
  {
    key: 'hagiasophia', author: 'Arild Vågen', license: 'CC BY-SA 3.0', source: commons('Hagia Sophia Mars 2013.jpg'),
    name: { ar: 'آيا صوفيا', tr: 'Ayasofya', en: 'Hagia Sophia' },
    place: { ar: 'إسطنبول، تركيا', tr: 'İstanbul, Türkiye', en: 'Istanbul, Türkiye' },
  },
  {
    key: 'giza', author: 'Ricardo Liberato', license: 'CC BY-SA 2.0', source: commons('All Gizah Pyramids.jpg'),
    name: { ar: 'أهرامات الجيزة', tr: 'Gize Piramitleri', en: 'Pyramids of Giza' },
    place: { ar: 'الجيزة، مصر', tr: 'Gize, Mısır', en: 'Giza, Egypt' },
  },
  {
    key: 'umayyad', author: 'Vyacheslav Argenberg', license: 'CC BY 4.0', source: commons('The Umayyad Mosque, Damascus, Syria.jpg'),
    name: { ar: 'الجامع الأموي', tr: 'Emevi Camii', en: 'Umayyad Mosque' },
    place: { ar: 'دمشق، سوريا', tr: 'Şam, Suriye', en: 'Damascus, Syria' },
  },
  {
    key: 'isfahan', author: 'Amir Pashaei', license: 'CC BY-SA 4.0', source: commons('Naqsh-e Jahan Square from the gheisariye Vault.jpg'),
    name: { ar: 'ميدان نقش جهان', tr: 'Nakş-ı Cihan Meydanı', en: 'Naqsh-e Jahan Square' },
    place: { ar: 'أصفهان، إيران', tr: 'İsfahan, İran', en: 'Isfahan, Iran' },
  },
  {
    key: 'samarra', author: 'حكمت العياشي', license: 'CC BY-SA 4.0', source: commons('مأذنة الملوية في سامراء Malwiya Minaret Samarra.jpg'),
    name: { ar: 'مئذنة الملوية', tr: 'Malviye Minaresi', en: 'Malwiya Minaret' },
    place: { ar: 'سامراء، العراق', tr: 'Samarra, Irak', en: 'Samarra, Iraq' },
  },
  {
    key: 'baalbek', author: 'Vyacheslav Argenberg', license: 'CC BY 4.0', source: commons('Lebanon, Baalbek, Temple of Bacchus.jpg'),
    name: { ar: 'معبد باخوس', tr: 'Bakhus Tapınağı', en: 'Temple of Bacchus' },
    place: { ar: 'بعلبك، لبنان', tr: 'Baalbek, Lübnan', en: 'Baalbek, Lebanon' },
  },
  {
    key: 'balikligol', author: 'Hamdigumus', license: 'CC0', source: commons('Balıklıgöl, Urfa 2015.jpg'),
    name: { ar: 'بحيرة إبراهيم الخليل', tr: 'Balıklıgöl', en: 'Pool of Abraham (Balıklıgöl)' },
    place: { ar: 'شانلي أورفا، تركيا', tr: 'Şanlıurfa, Türkiye', en: 'Şanlıurfa, Türkiye' },
  },
  {
    key: 'gobeklitepe', author: 'Teomancimit', license: 'CC BY-SA 3.0', source: commons('Göbekli Tepe, Urfa.jpg'),
    name: { ar: 'غوبكلي تبه', tr: 'Göbeklitepe', en: 'Göbekli Tepe' },
    place: { ar: 'شانلي أورفا، تركيا', tr: 'Şanlıurfa, Türkiye', en: 'Şanlıurfa, Türkiye' },
  },
]

export const landmark = (key: string) => LANDMARKS.find((l) => l.key === key) ?? LANDMARKS[0]
export const landmarkSrc = (key: string) => `landmarks/${key}.webp`
