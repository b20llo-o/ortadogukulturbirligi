import {
  AlignLeft, AtSign, Calendar, CalendarClock, CheckSquare, ChevronDownSquare, CircleDot, Clock, FileSignature,
  FileUp, Flag, Grid3x3, Hash, Heading, Link2, ListOrdered, Minus, Pilcrow, Phone, ScanLine, ShieldCheck, SlidersHorizontal,
  Star, ToggleLeft, Type, type LucideIcon,
} from 'lucide-react'
import type { FieldType, FormField, L10n } from '../lib/types'
import { uid } from '../lib/utils'

export interface FieldMeta {
  type: FieldType
  icon: LucideIcon
  group: 'basic' | 'choice' | 'advanced' | 'layout'
}

export const FIELD_TYPES: FieldMeta[] = [
  { type: 'text', icon: Type, group: 'basic' },
  { type: 'textarea', icon: AlignLeft, group: 'basic' },
  { type: 'email', icon: AtSign, group: 'basic' },
  { type: 'phone', icon: Phone, group: 'basic' },
  { type: 'number', icon: Hash, group: 'basic' },
  { type: 'url', icon: Link2, group: 'basic' },
  { type: 'date', icon: Calendar, group: 'basic' },
  { type: 'time', icon: Clock, group: 'basic' },
  { type: 'datetime', icon: CalendarClock, group: 'basic' },
  { type: 'radio', icon: CircleDot, group: 'choice' },
  { type: 'checkbox', icon: CheckSquare, group: 'choice' },
  { type: 'select', icon: ChevronDownSquare, group: 'choice' },
  { type: 'yesno', icon: ToggleLeft, group: 'choice' },
  { type: 'country', icon: Flag, group: 'choice' },
  { type: 'rating', icon: Star, group: 'advanced' },
  { type: 'scale', icon: SlidersHorizontal, group: 'advanced' },
  { type: 'matrix', icon: Grid3x3, group: 'advanced' },
  { type: 'ranking', icon: ListOrdered, group: 'advanced' },
  { type: 'file', icon: FileUp, group: 'advanced' },
  { type: 'signature', icon: FileSignature, group: 'advanced' },
  { type: 'consent', icon: ShieldCheck, group: 'advanced' },
  { type: 'heading', icon: Heading, group: 'layout' },
  { type: 'paragraph', icon: Pilcrow, group: 'layout' },
  { type: 'divider', icon: Minus, group: 'layout' },
  { type: 'pagebreak', icon: ScanLine, group: 'layout' },
]

export const metaOf = (t: FieldType) => FIELD_TYPES.find((m) => m.type === t) || FIELD_TYPES[0]

export const L = (ar: string, tr: string, en: string): L10n => ({ ar, tr, en })
export const opt = (ar: string, tr: string, en: string) => ({ id: uid('o'), label: L(ar, tr, en) })

const DEFAULT_LABELS: Partial<Record<FieldType, L10n>> = {
  text: L('سؤال نصي', 'Kısa metin sorusu', 'Short text question'),
  textarea: L('إجابة مطوّلة', 'Uzun cevap', 'Long answer'),
  email: L('البريد الإلكتروني', 'E-posta', 'E-mail'),
  phone: L('رقم الهاتف', 'Telefon numarası', 'Phone number'),
  number: L('رقم', 'Sayı', 'Number'),
  url: L('رابط', 'Bağlantı', 'Link'),
  date: L('التاريخ', 'Tarih', 'Date'),
  time: L('الوقت', 'Saat', 'Time'),
  datetime: L('التاريخ والوقت', 'Tarih ve saat', 'Date & time'),
  radio: L('اختر خيارًا واحدًا', 'Bir seçenek seçin', 'Choose one'),
  checkbox: L('اختر ما يناسبك', 'Uygun olanları seçin', 'Select all that apply'),
  select: L('اختر من القائمة', 'Listeden seçin', 'Choose from the list'),
  yesno: L('نعم أم لا؟', 'Evet mi hayır mı?', 'Yes or no?'),
  country: L('الجنسية', 'Uyruk', 'Nationality'),
  rating: L('ما تقييمك؟', 'Puanınız nedir?', 'Your rating?'),
  scale: L('إلى أي مدى توافق؟', 'Ne derece katılıyorsunuz?', 'How much do you agree?'),
  matrix: L('قيّم العناصر التالية', 'Aşağıdakileri değerlendirin', 'Rate the following'),
  ranking: L('رتّب حسب الأولوية', 'Önceliğe göre sıralayın', 'Rank by priority'),
  file: L('ارفع ملفًا', 'Dosya yükleyin', 'Upload a file'),
  signature: L('التوقيع', 'İmza', 'Signature'),
  consent: L('الموافقة', 'Onay', 'Consent'),
  heading: L('عنوان قسم', 'Bölüm başlığı', 'Section title'),
  paragraph: L('نص توضيحي', 'Açıklama metni', 'Description text'),
  divider: L('', '', ''),
  pagebreak: L('صفحة جديدة', 'Yeni sayfa', 'New page'),
}

export function newField(type: FieldType): FormField {
  const f: FormField = { id: uid('q'), type, label: { ...(DEFAULT_LABELS[type] || {}) }, required: false, width: 'full' }
  if (type === 'radio' || type === 'checkbox' || type === 'select' || type === 'ranking') {
    f.options = [opt('الخيار الأول', 'Birinci seçenek', 'Option 1'), opt('الخيار الثاني', 'İkinci seçenek', 'Option 2'), opt('الخيار الثالث', 'Üçüncü seçenek', 'Option 3')]
  }
  if (type === 'matrix') {
    f.rows = [opt('التنظيم', 'Organizasyon', 'Organisation'), opt('المحتوى', 'İçerik', 'Content')]
    f.options = [opt('ضعيف', 'Zayıf', 'Poor'), opt('جيد', 'İyi', 'Good'), opt('ممتاز', 'Mükemmel', 'Excellent')]
  }
  if (type === 'scale') Object.assign(f, { scaleMin: 1, scaleMax: 10, minLabel: L('لا أوافق', 'Katılmıyorum', 'Disagree'), maxLabel: L('أوافق تمامًا', 'Tamamen katılıyorum', 'Strongly agree') })
  if (type === 'rating') f.ratingMax = 5
  if (type === 'file') Object.assign(f, { accept: 'image/*,.pdf,.doc,.docx', maxSizeMb: 5, maxFiles: 1 })
  if (type === 'email') f.isEmailKey = true
  if (type === 'consent') {
    f.required = true
    f.content = L('أوافق على شروط المشاركة وسياسة الخصوصية، وعلى استخدام بياناتي لأغراض تنظيم الفعالية.', 'Katılım koşullarını ve gizlilik politikasını, verilerimin etkinlik organizasyonu amacıyla kullanılmasını kabul ediyorum.', 'I agree to the participation terms and privacy policy, and to my data being used to organise the event.')
  }
  if (type === 'paragraph') f.content = L('اكتب هنا نصًا توضيحيًا للمشاركين.', 'Katılımcılar için açıklama metni yazın.', 'Write an explanatory text for participants.')
  return f
}

/** Deep-clone fields, giving fresh ids but keeping conditions pointing at the right fields. */
export function cloneFields(fields: FormField[]): FormField[] {
  const map = new Map<string, string>()
  fields.forEach((f) => map.set(f.id, uid('q')))
  return fields.map((f) => ({
    ...structuredClone(f),
    id: map.get(f.id)!,
    condition: f.condition ? { ...f.condition, field: map.get(f.condition.field) || f.condition.field } : null,
  }))
}
