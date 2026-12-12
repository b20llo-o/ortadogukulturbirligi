/**
 * Generates supabase/seed.sql: the starting content for a fresh database — site settings
 * (from src/lib/defaults.ts), the membership application form drawn from the Union's
 * bylaws, and the leadership team. News, events and activities are added from the admin panel.
 * Run: npx tsx scripts/seed.ts [--no-settings]
 */
import { writeFileSync } from 'node:fs'
import { newField } from '../src/forms/schema'
import { DEFAULT_SETTINGS } from '../src/lib/defaults'
import type { FormField, FormSettings, L10n } from '../src/lib/types'

const q = (v: unknown) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
const s = (v: string | null) => (v === null ? 'null' : `'${v.replace(/'/g, "''")}'`)
const L = (ar: string, tr: string, en: string): L10n => ({ ar, tr, en })
const Fd = (id: string, type: FormField['type'], o: Partial<FormField> = {}): FormField => ({ ...newField(type), id, ...o })
const O = (id: string, ar: string, tr: string, en: string) => ({ id, label: L(ar, tr, en) })

/** The Union's executive offices (from the bylaws) — used as choices in several forms. */
const OFFICES = [
  O('events', 'مكتب الفعاليات والنشاطات', 'Etkinlik ve faaliyet ofisi', 'Events & activities office'),
  O('media', 'المكتب الإعلامي', 'Medya ofisi', 'Media office'),
  O('students', 'مكتب شؤون الطلاب', 'Öğrenci işleri ofisi', 'Student affairs office'),
  O('culture', 'المكتب الثقافي', 'Kültür ofisi', 'Cultural office'),
  O('relations', 'العلاقات الخارجية', 'Dış ilişkiler', 'External relations'),
  O('finance', 'المالية والشؤون اللوجستية', 'Mali ve lojistik işler', 'Finance & logistics'),
]

const MEMBERSHIP_FIELDS: FormField[] = [
  Fd('h_personal', 'heading', { label: L('البيانات الشخصية', 'Kişisel bilgiler', 'Personal details') }),
  Fd('full_name', 'text', { label: L('الاسم الكامل', 'Ad Soyad', 'Full name'), required: true, width: 'half', placeholder: L('الاسم الثلاثي', 'Adınız ve soyadınız', 'First and last name') }),
  Fd('email', 'email', { required: true, width: 'half', isEmailKey: true, placeholder: L('example@mail.com', 'ornek@mail.com', 'example@mail.com') }),
  Fd('phone', 'phone', { label: L('رقم الهاتف (واتساب)', 'Telefon (WhatsApp)', 'Phone (WhatsApp)'), required: true, width: 'half' }),
  Fd('nationality', 'country', { required: true, width: 'half', help: L('العضوية للطلاب المنتمين لمنطقة الشرق الأوسط', 'Üyelik Orta Doğu bölgesinden öğrencilere açıktır', 'Membership is for students from the Middle East region') }),
  Fd('gender', 'radio', { label: L('الجنس', 'Cinsiyet', 'Gender'), required: true, width: 'half', options: [O('m', 'ذكر', 'Erkek', 'Male'), O('f', 'أنثى', 'Kadın', 'Female')] }),
  Fd('pb1', 'pagebreak'),
  Fd('h_uni', 'heading', { label: L('البيانات الجامعية', 'Üniversite bilgileri', 'University details') }),
  Fd('student_no', 'text', {
    label: L('الرقم الجامعي', 'Öğrenci numarası', 'Student number'), required: true, width: 'half',
    pattern: '[0-9]{5,15}', patternMessage: L('أدخل أرقامًا فقط (5–15 رقمًا)', 'Yalnızca rakam girin (5–15 hane)', 'Digits only (5–15)'),
  }),
  Fd('faculty', 'text', { label: L('الكلية / القسم', 'Fakülte / Bölüm', 'Faculty / Department'), required: true, width: 'half' }),
  Fd('year', 'select', {
    label: L('السنة الدراسية', 'Sınıf', 'Year of study'), required: true, width: 'half',
    options: [
      O('prep', 'السنة التحضيرية', 'Hazırlık', 'Preparatory year'), O('y1', 'السنة الأولى', '1. sınıf', '1st year'), O('y2', 'السنة الثانية', '2. sınıf', '2nd year'),
      O('y3', 'السنة الثالثة', '3. sınıf', '3rd year'), O('y4', 'السنة الرابعة', '4. sınıf', '4th year'), O('y5', 'السنة الخامسة فأكثر', '5. sınıf ve üzeri', '5th year or later'),
      O('ma', 'ماجستير', 'Yüksek lisans', 'Master’s'), O('phd', 'دكتوراه', 'Doktora', 'PhD'),
    ],
  }),
  Fd('offices', 'checkbox', {
    label: L('المكاتب التي ترغب بالمشاركة فيها', 'Katkı vermek istediğiniz ofisler', 'Offices you would like to help with'),
    help: L('اختر مكتبين على الأكثر (اختياري)', 'En fazla iki ofis seçin (isteğe bağlı)', 'Choose up to two (optional)'),
    options: OFFICES, maxSelect: 2,
  }),
  Fd('skills', 'textarea', { label: L('مهاراتك واهتماماتك', 'Becerileriniz ve ilgi alanlarınız', 'Your skills and interests'), maxLength: 800 }),
  Fd('bylaws', 'consent', {
    label: L('الإقرار بالنظام الداخلي', 'İç tüzük taahhüdü', 'Bylaws declaration'), required: true,
    content: L(
      'أقرّ بالنظام الداخلي للاتحاد وأتعهّد بالالتزام به، وبحضور الاجتماعات الرسمية والمشاركة في عمليات اتخاذ القرار، والسعي لتطوير الاتحاد إذا طُلب مني ذلك.',
      'Birliğin iç tüzüğünü kabul eder, ona uymayı, resmî toplantılara katılmayı, karar süreçlerinde yer almayı ve istendiğinde birliğin gelişimine katkı sunmayı taahhüt ederim.',
      'I accept the Union’s bylaws and commit to following them, attending official meetings, taking part in decision-making, and helping the Union grow when asked.',
    ),
  }),
]

// "Khair Jalees" reading club (ongoing)
const KHAIR_JALEES_FIELDS: FormField[] = [
  Fd('full_name', 'text', { label: L('الاسم الكامل', 'Ad Soyad', 'Full name'), required: true, width: 'half' }),
  Fd('email', 'email', { required: true, width: 'half', isEmailKey: true, placeholder: L('example@mail.com', 'ornek@mail.com', 'example@mail.com') }),
  Fd('phone', 'phone', { label: L('رقم الهاتف (واتساب)', 'Telefon (WhatsApp)', 'Phone (WhatsApp)'), required: true, width: 'half', help: L('لإضافتك إلى مجموعة النادي', 'Kulüp grubuna eklenmeniz için', 'So we can add you to the club group') }),
  Fd('gender', 'radio', { label: L('الجنس', 'Cinsiyet', 'Gender'), required: true, width: 'half', options: [O('m', 'ذكر', 'Erkek', 'Male'), O('f', 'أنثى', 'Kadın', 'Female')] }),
  Fd('faculty', 'text', { label: L('الكلية / القسم', 'Fakülte / Bölüm', 'Faculty / Department'), required: true, width: 'half' }),
  Fd('reading_lang', 'checkbox', {
    label: L('لغة القراءة المفضّلة', 'Tercih ettiğiniz okuma dili', 'Preferred reading language'), width: 'half',
    options: [O('ar', 'العربية', 'Arapça', 'Arabic'), O('tr', 'التركية', 'Türkçe', 'Turkish'), O('en', 'الإنجليزية', 'İngilizce', 'English')],
  }),
  Fd('genres', 'textarea', {
    label: L('ما الذي تحب قراءته؟', 'Ne okumayı seversiniz?', 'What do you like to read?'),
    placeholder: L('رواية، تاريخ، فكر، تنمية ذاتية… أو آخر كتاب قرأته', 'Roman, tarih, düşünce, kişisel gelişim… ya da son okuduğunuz kitap', 'Novels, history, ideas, self-development… or the last book you read'),
    maxLength: 500,
  }),
  Fd('commit', 'consent', {
    label: L('الالتزام بالحضور', 'Katılım taahhüdü', 'Attendance commitment'), required: true,
    content: L(
      'أتعهّد بحضور الجلسات الأسبوعية وقراءة الجزء المقرّر قبل كل جلسة، فالمقاعد محدودة.',
      'Koltuklar sınırlı olduğu için haftalık oturumlara katılmayı ve her oturumdan önce belirlenen bölümü okumayı taahhüt ederim.',
      'Seats are limited, so I commit to attending the weekly sessions and reading the assigned part before each one.',
    ),
  }),
]

const out: string[] = ['-- Starting content (safe to edit or delete from the admin panel)', 'begin;']

// settings (the site also falls back to these defaults in code)
if (!process.argv.includes('--no-settings')) {
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    out.push(`insert into public.site_settings(key, value) values (${s(k)}, ${q(v)}) on conflict (key) do nothing;`)
  }
}

// forms
interface Form { slug: string; title: L10n; description: L10n; fields: FormField[]; settings?: FormSettings; base?: FormSettings }
const forms: Form[] = [
  {
    slug: 'membership', fields: MEMBERSHIP_FIELDS, base: { show_progress: true, one_per_email: true, ref_prefix: 'MEM' },
    title: L('طلب الانتساب إلى الاتحاد', 'Birliğe üyelik başvurusu', 'Membership application'),
    description: L(
      'عضوية المنتسب متاحة لطلاب جامعة حرّان المنتمين لمنطقة الشرق الأوسط والراغبين في تطوير الاتحاد والارتقاء به.',
      'Kayıtlı üyelik, Orta Doğu bölgesinden olan ve birliği geliştirmek isteyen Harran Üniversitesi öğrencilerine açıktır.',
      'Affiliate membership is open to Harran University students from the Middle East who want to help the Union grow.',
    ),
  },
  {
    slug: 'khair-jalees', fields: KHAIR_JALEES_FIELDS, base: { one_per_email: true, ref_prefix: 'KJ' },
    title: L('التسجيل في نادي القراءة «خير جليس»', '«Hayr-ı Celîs» okuma kulübüne kayıt', 'Join the “Khair Jalees” reading club'),
    description: L(
      'حلقات قراءة وجلسات أسبوعية بالتعاون مع «غرناطة». المقاعد محدودة… سجّل الآن، كتابك ينتظرك!',
      'Granada iş birliğiyle haftalık okuma halkaları ve oturumlar. Kontenjan sınırlı… Hemen kaydol, kitabın seni bekliyor!',
      'Weekly reading circles and sessions in cooperation with Granada. Seats are limited — sign up now, your book is waiting!',
    ),
  },
]
for (const f of forms) {
  out.push(
    `insert into public.forms(slug, title, description, fields, settings, is_active) values (${s(f.slug)}, ${q(f.title)}, ${q(f.description)}, ${q(f.fields)}, ${q({ ...f.base, ...f.settings })}, true) on conflict (slug) do nothing;`,
  )
}

// leadership team
const team = [
  { name: L('إبراهيم حنان', 'İbrahim Hannan', 'Ibrahim Hannan'), role: L('رئيس الاتحاد', 'Birlik Başkanı', 'President') },
  { name: L('تسنيم وائل', 'Tesnim Vail', 'Tasnim Wael'), role: L('نائب الرئيس', 'Başkan Yardımcısı', 'Vice President') },
  { name: L('ميسرة العيساوي', 'Meysere El-İsevi', 'Meisara Al-isewi'), role: L('المسؤول التقني', 'Teknik Sorumlu', 'Technical Officer') },
]
team.forEach((m, i) => {
  out.push(`insert into public.team_members(name, role, sort) select ${q(m.name)}, ${q(m.role)}, ${i} where not exists (select 1 from public.team_members where name->>'en' = ${s(m.name.en)});`)
})

out.push('commit;')
writeFileSync(new URL('../supabase/seed.sql', import.meta.url), out.join('\n') + '\n')
console.log(`seed.sql written: ${forms.length} form(s), ${team.length} team members`)
