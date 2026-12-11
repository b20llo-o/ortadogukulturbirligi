/**
 * Generates supabase/seed.sql: sample (editable) content in Arabic, Turkish and English,
 * written for the Union at Harran University and drawn from its bylaws, plus
 * registration forms built from the built-in templates.
 * Run: npx tsx scripts/seed.ts [--no-settings]
 */
import { writeFileSync } from 'node:fs'
import { BUILTIN_TEMPLATES } from '../src/forms/templates'
import { newField } from '../src/forms/schema'
import { DEFAULT_SETTINGS } from '../src/lib/defaults'
import type { FormField, FormSettings, L10n } from '../src/lib/types'

const q = (v: unknown) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
const s = (v: string | null) => (v === null ? 'null' : `'${v.replace(/'/g, "''")}'`)
const L = (ar: string, tr: string, en: string): L10n => ({ ar, tr, en })
const P = (...ps: string[]) => ps.map((p) => `<p>${p}</p>`).join('')
const tpl = (id: string) => BUILTIN_TEMPLATES.find((t) => t.id === id)!
const Fd = (id: string, type: FormField['type'], o: Partial<FormField> = {}): FormField => ({ ...newField(type), id, ...o })
const O = (id: string, ar: string, tr: string, en: string) => ({ id, label: L(ar, tr, en) })

const CAMPUS = L('حرم عثمان بيه، جامعة حرّان', 'Osmanbey Kampüsü, Harran Üniversitesi', 'Osmanbey Campus, Harran University')

/** The Union's executive offices (from the bylaws) — used as choices in several forms. */
const OFFICES = [
  O('events', 'مكتب الفعاليات والنشاطات', 'Etkinlik ve faaliyet ofisi', 'Events & activities office'),
  O('media', 'المكتب الإعلامي', 'Medya ofisi', 'Media office'),
  O('students', 'مكتب شؤون الطلاب', 'Öğrenci işleri ofisi', 'Student affairs office'),
  O('culture', 'المكتب الثقافي', 'Kültür ofisi', 'Cultural office'),
  O('relations', 'العلاقات الخارجية', 'Dış ilişkiler', 'External relations'),
  O('finance', 'المالية والشؤون اللوجستية', 'Mali ve lojistik işler', 'Finance & logistics'),
]

/** Swap the options of one field in a template's field list. */
const withOptions = (fields: FormField[], id: string, options: FormField['options'], extra: Partial<FormField> = {}) =>
  fields.map((f) => (f.id === id ? { ...f, options, ...extra } : f))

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

const out: string[] = ['-- Sample content (safe to edit or delete from the admin panel)', 'begin;']

// settings (the site also falls back to these defaults in code)
if (!process.argv.includes('--no-settings')) {
  for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
    out.push(`insert into public.site_settings(key, value) values (${s(k)}, ${q(v)}) on conflict (key) do nothing;`)
  }
}

// forms
interface Form { slug: string; title: L10n; description: L10n; fields: FormField[]; settings?: FormSettings; base?: FormSettings }
const fromTpl = (id: string) => ({ fields: tpl(id).fields, base: { show_progress: true, ...tpl(id).settings } })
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
    slug: 'new-students-welcome', ...fromTpl('event'),
    title: L('التسجيل في لقاء استقبال الطلاب الجدد', 'Yeni öğrenci karşılama buluşması kaydı', 'New students’ welcome — registration'),
    description: L('سجّل حضورك ليصلك برنامج اللقاء وتفاصيله.', 'Programı ve ayrıntıları almak için kaydolun.', 'Register to receive the programme and details.'),
    settings: { max_responses: 200, show_capacity: true, one_per_email: true, ref_prefix: 'WLC', closes_at: '2027-02-19T20:59:00Z' },
  },
  {
    slug: 'cultural-identity-seminar', ...fromTpl('event'),
    title: L('حضور ندوة الهوية الثقافية', 'Kültürel kimlik semineri kaydı', 'Cultural identity seminar — registration'),
    description: L('المقاعد محدودة، مع قائمة انتظار عند اكتمال العدد.', 'Kontenjan sınırlıdır; dolduğunda bekleme listesi açılır.', 'Seats are limited, with a waitlist once full.'),
    settings: { max_responses: 120, show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'SEM' },
  },
  {
    slug: 'presentation-skills-workshop', ...fromTpl('workshop'),
    title: L('التسجيل في ورشة مهارات العرض والإلقاء', 'Sunum ve hitabet atölyesi kaydı', 'Presentation & public speaking workshop — registration'),
    description: L('ورشة تطبيقية بعدد مقاعد محدود.', 'Kontenjanı sınırlı uygulamalı atölye.', 'A hands-on workshop with limited seats.'),
    settings: { max_responses: 40, show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'WRK' },
  },
  {
    slug: 'volunteer-2027', base: fromTpl('volunteer').base,
    fields: withOptions(tpl('volunteer').fields, 'areas', OFFICES, {
      label: L('المكاتب التي ترغب بالتطوع فيها', 'Gönüllü olmak istediğiniz ofisler', 'Offices you would like to volunteer in'),
      help: L('اختر حتى ثلاثة مكاتب', 'En fazla üç ofis seçin', 'Choose up to three'), allowOther: false,
    }),
    title: L('التطوع في مكاتب الاتحاد', 'Birlik ofislerinde gönüllülük', 'Volunteer with the Union’s offices'),
    description: L('انضم إلى أحد مكاتب الاتحاد وشارك في تحويل الأفكار إلى أنشطة على أرض الواقع.', 'Birliğin ofislerinden birine katılın, fikirleri hayata geçirmemize yardım edin.', 'Join one of the Union’s offices and help turn ideas into real activities.'),
  },
  {
    slug: 'harran-trip', ...fromTpl('trip'),
    title: L('التسجيل في الرحلة الثقافية إلى حرّان وغوبكلي تبه', 'Harran ve Göbeklitepe kültür gezisi kaydı', 'Cultural trip to Harran & Göbekli Tepe — registration'),
    description: L('رحلة ليوم واحد تشمل المواصلات والجولات المصحوبة بمرشد.', 'Ulaşım ve rehberli turları içeren günübirlik gezi.', 'A one-day trip including transport and guided tours.'),
    settings: { max_responses: 45, show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'TRP' },
  },
  {
    slug: 'literary-competition', base: fromTpl('competition').base,
    fields: withOptions(tpl('competition').fields, 'category', [
      O('poem', 'الشعر', 'Şiir', 'Poetry'), O('story', 'القصة القصيرة', 'Öykü', 'Short story'), O('reading', 'القراءة (مراجعة كتاب)', 'Okuma (kitap incelemesi)', 'Reading (book review)'),
    ]),
    title: L('المشاركة في المسابقات الأدبية', 'Edebiyat yarışmalarına katılım', 'Literary competitions — entry'),
    description: L('آخر موعد لاستقبال المشاركات 28 فبراير 2027.', 'Son başvuru tarihi 28 Şubat 2027.', 'Deadline for entries: 28 February 2027.'),
    settings: { closes_at: '2027-02-28T20:59:00Z', one_per_email: true, ref_prefix: 'LIT' },
  },
  {
    slug: 'event-feedback', ...fromTpl('feedback'),
    title: L('استبيان رأي الحضور', 'Katılımcı memnuniyet anketi', 'Attendee feedback survey'),
    description: L('رأيك يساعد وحدة المتابعة والتقييم على تحسين فعالياتنا.', 'Görüşünüz, izleme ve değerlendirme birimimizin etkinliklerimizi geliştirmesine yardımcı olur.', 'Your feedback helps our Monitoring & Evaluation Unit improve our events.'),
  },
]
for (const f of forms) {
  out.push(
    `insert into public.forms(slug, title, description, fields, settings, is_active) values (${s(f.slug)}, ${q(f.title)}, ${q(f.description)}, ${q(f.fields)}, ${q({ ...f.base, ...f.settings })}, true) on conflict (slug) do nothing;`,
  )
}

// posts
interface Post {
  type: 'news' | 'event' | 'activity'; slug: string; title: L10n; excerpt: L10n; body: L10n; category?: L10n; cover: string
  starts?: string; ends?: string; location?: L10n; form?: string; featured?: boolean; published_at: string; tags?: string[]
}
const cover = (k: string) => `landmarks/${k}.webp`
const posts: Post[] = [
  // ---------- events ----------
  {
    type: 'event', slug: 'new-students-welcome-2027', cover: cover('balikligol'), featured: true, form: 'new-students-welcome',
    starts: '2027-02-20T11:00:00Z', ends: '2027-02-20T14:00:00Z', published_at: '2026-12-10T09:00:00Z', tags: ['welcome', 'students'],
    location: CAMPUS, category: L('لقاء طلابي', 'Öğrenci buluşması', 'Student meetup'),
    title: L('لقاء التعارف واستقبال الطلاب الجدد', 'Tanışma ve yeni öğrencileri karşılama buluşması', 'Meet & greet: welcoming new students'),
    excerpt: L(
      'أهلًا بك في جامعة حرّان! لقاء ودّي نتعرّف فيه على الطلاب الجدد من مختلف بلدان الشرق الأوسط، ونقدّم لهم ما يحتاجونه للتكيّف مع الحياة الجامعية.',
      'Harran Üniversitesi’ne hoş geldiniz! Orta Doğu’nun farklı ülkelerinden yeni öğrencilerle tanışıp üniversite hayatına uyum için ihtiyaç duyduklarını paylaştığımız samimi bir buluşma.',
      'Welcome to Harran University! A friendly gathering to meet new students from across the Middle East and share what they need to settle into university life.',
    ),
    body: L(
      P('ضمن مهام مكتب شؤون الطلاب في تقديم الدعم والإرشاد للطلاب المستجدين، ينظّم الاتحاد لقاءً للتعارف واستقبال الطلاب الجدد مع بداية الفصل الدراسي.', 'يتضمن اللقاء تعريفًا بالاتحاد ومكاتبه، ونصائح عملية حول السكن والتسجيل والحياة في شانلي أورفا، وفقرة للتعارف بين الطلاب، وضيافة خفيفة.'),
      P('Öğrenci işleri ofisimizin yeni öğrencilere destek ve rehberlik görevi kapsamında, dönem başında bir tanışma ve karşılama buluşması düzenliyoruz.', 'Buluşmada birliğimiz ve ofislerimiz tanıtılacak; barınma, kayıt ve Şanlıurfa’da yaşam hakkında pratik öneriler paylaşılacak, ardından tanışma bölümü ve ikram olacak.'),
      P('As part of our Student Affairs Office’s role in supporting and guiding new students, the Union is holding a meet-and-greet at the start of the semester.', 'The programme includes an introduction to the Union and its offices, practical tips on housing, registration and life in Şanlıurfa, time to get to know each other, and light refreshments.'),
    ),
  },
  {
    type: 'event', slug: 'cultural-identity-seminar', cover: cover('umayyad'), form: 'cultural-identity-seminar',
    starts: '2026-12-24T10:00:00Z', ends: '2026-12-24T12:00:00Z', published_at: '2026-12-08T09:00:00Z', tags: ['seminar', 'culture'],
    location: CAMPUS, category: L('ندوة', 'Seminer', 'Seminar'),
    title: L('ندوة: الهوية الثقافية للشرق الأوسط في الحياة الجامعية', 'Seminer: Üniversite hayatında Orta Doğu’nun kültürel kimliği', 'Seminar: Middle Eastern cultural identity in university life'),
    excerpt: L(
      'حوار مفتوح حول الحفاظ على الهوية الثقافية والحضارية في بيئة جامعية متعددة الجنسيات، وبناء جسور التفاهم مع الزملاء.',
      'Çok uluslu bir kampüste kültürel ve medeniyet kimliğini korumak ve arkadaşlarımızla anlayış köprüleri kurmak üzerine açık bir sohbet.',
      'An open conversation about keeping our cultural identity in a multinational campus — and building bridges of understanding with classmates.',
    ),
    body: L(
      P('تأتي هذه الندوة ضمن الهدف الأول للاتحاد: تعزيز الوعي بالهوية الثقافية والحضارية لمنطقة الشرق الأوسط في الأوساط الجامعية.', 'يشارك في الندوة طلاب وأكاديميون، ويُفتح باب النقاش والأسئلة للحضور في الجزء الثاني.'),
      P('Bu seminer, birliğimizin ilk hedefi olan Orta Doğu’nun kültürel ve medeniyet kimliğine dair farkındalığı üniversite ortamında güçlendirme amacıyla düzenleniyor.', 'Seminere öğrenciler ve akademisyenler katılacak; ikinci bölümde soru ve tartışmaya yer verilecek.'),
      P('This seminar serves the Union’s first goal: raising awareness of the Middle East’s cultural and civilisational identity on campus.', 'Students and academics will take part, and the second half is open for discussion and questions.'),
    ),
  },
  {
    type: 'event', slug: 'presentation-skills-workshop', cover: cover('isfahan'), form: 'presentation-skills-workshop',
    starts: '2027-01-06T09:00:00Z', ends: '2027-01-06T12:00:00Z', published_at: '2026-12-06T09:00:00Z', tags: ['workshop', 'skills'],
    location: CAMPUS, category: L('ورشة عمل', 'Atölye', 'Workshop'),
    title: L('ورشة: مهارات العرض والإلقاء', 'Atölye: Sunum ve hitabet becerileri', 'Workshop: presentation & public speaking'),
    excerpt: L(
      'كيف تقدّم مشروعك أو بحثك بثقة؟ ورشة تطبيقية لتنمية مهارات العرض والإلقاء — للطلاب بكل اللغات.',
      'Projenizi ya da araştırmanızı nasıl özgüvenle sunarsınız? Sunum ve hitabet becerilerini geliştiren uygulamalı bir atölye.',
      'How do you present your project or research with confidence? A hands-on workshop to build presentation and speaking skills.',
    ),
    body: L(
      P('ضمن هدف الاتحاد في إتاحة الفرصة لاكتشاف المهارات التقنية والحياتية وتنميتها، تتناول الورشة بناء العرض، ولغة الجسد، والتعامل مع رهبة الجمهور، مع تدريب عملي لكل مشارك.'),
      P('Birliğimizin teknik ve yaşam becerilerini geliştirme hedefi doğrultusunda atölyede sunum kurgusu, beden dili ve sahne heyecanıyla başa çıkma ele alınacak; her katılımcı uygulama yapacak.'),
      P('In line with our goal of helping students discover and develop technical and life skills, the workshop covers structuring a talk, body language and handling stage fright — with practice for every participant.'),
    ),
  },
  {
    type: 'event', slug: 'union-sports-tournament', cover: cover('giza'),
    starts: '2027-03-13T07:00:00Z', ends: '2027-03-13T14:00:00Z', published_at: '2026-12-02T09:00:00Z', tags: ['sports'],
    location: CAMPUS, category: L('رياضة', 'Spor', 'Sports'),
    title: L('بطولة الاتحاد الرياضية الأولى', 'Birlik 1. Spor Turnuvası', 'The Union’s first sports tournament'),
    excerpt: L(
      'منافسات ودّية بين فرق الطلاب من مختلف الجنسيات — لأن المرح جزء من الحياة الدراسية. التسجيل يُفتح قريبًا.',
      'Farklı milletlerden öğrenci takımları arasında dostluk maçları — çünkü eğlence de ders hayatının bir parçası. Kayıtlar yakında.',
      'Friendly matches between student teams of every nationality — because fun is part of student life. Registration opens soon.',
    ),
    body: L(
      P('ستتولى لجنة فورية يشكّلها مجلس الإدارة تنظيم البطولة، وسيُعلن عن الألعاب وطريقة تسجيل الفرق قريبًا.'),
      P('Turnuvayı yönetim kurulunun oluşturacağı geçici bir komisyon düzenleyecek; branşlar ve takım kayıt yöntemi yakında duyurulacak.'),
      P('An ad-hoc committee formed by the Board will run the tournament; the sports and team registration details will be announced soon.'),
    ),
  },
  {
    type: 'event', slug: 'first-get-together', cover: cover('hagiasophia'),
    starts: '2026-11-27T15:00:00Z', ends: '2026-11-27T18:00:00Z', published_at: '2026-11-15T09:00:00Z', tags: ['culture'],
    location: CAMPUS, category: L('أمسية', 'Akşam programı', 'Evening'),
    title: L('أمسية التعارف الأولى', 'İlk tanışma akşamı', 'Our first get-together evening'),
    excerpt: L(
      'أمسية جمعت طلابًا من بلدان مختلفة حول أطباق تقليدية وحكايات من مدنهم.',
      'Farklı ülkelerden öğrencileri geleneksel yemekler ve şehirlerinden hikâyeler etrafında buluşturan bir akşam.',
      'An evening that brought students from different countries together over traditional dishes and stories from home.',
    ),
    body: L(P('شكرًا لكل من حضر وشارك — نلقاكم في الأمسية القادمة!'), P('Katılan ve katkı veren herkese teşekkürler — bir sonraki akşamda görüşmek üzere!'), P('Thank you to everyone who came and took part — see you at the next one!')),
  },
  // ---------- news ----------
  {
    type: 'news', slug: 'official-website-launch', cover: cover('petra'), featured: true, published_at: '2026-12-11T09:00:00Z', tags: ['announcement'],
    category: L('إعلان', 'Duyuru', 'Announcement'),
    title: L('إطلاق الموقع الرسمي للاتحاد بثلاث لغات', 'Birliğin üç dilli resmî web sitesi yayında', 'The Union’s official trilingual website is live'),
    excerpt: L(
      'منصة جديدة بالعربية والتركية والإنجليزية لمتابعة أخبار الاتحاد وفعالياته والتسجيل فيها بسهولة.',
      'Birliğin haber ve etkinliklerini takip etmek ve kolayca kaydolmak için Arapça, Türkçe ve İngilizce yeni bir platform.',
      'A new Arabic, Turkish and English platform to follow the Union’s news and events and register in a few clicks.',
    ),
    body: L(
      P('ضمن مهام المسؤول الإعلامي في إدارة منصّات الاتحاد والموقع الرسمي، يسعدنا إطلاق الموقع الإلكتروني للاتحاد.', 'يمكنكم من خلاله متابعة الأخبار، والتسجيل في الفعاليات والحصول على رقم مرجعي ورمز QR، وتقديم طلب الانتساب إلى الاتحاد.'),
      P('Medya sorumlumuzun birliğin platformlarını ve resmî web sitesini yönetme görevi kapsamında web sitemizi yayına almaktan mutluluk duyuyoruz.', 'Sitede haberleri takip edebilir, etkinliklere kaydolup referans numarası ve QR kod alabilir, birliğe üyelik başvurusu yapabilirsiniz.'),
      P('As part of our Media Officer’s role in running the Union’s platforms and official website, we are delighted to launch our website.', 'You can follow our news, register for events and receive a reference number and QR code, and apply for membership.'),
    ),
  },
  {
    type: 'news', slug: 'membership-now-open', cover: cover('harran'), published_at: '2026-12-11T08:00:00Z', tags: ['membership'],
    category: L('العضوية', 'Üyelik', 'Membership'),
    title: L('فتح باب الانتساب إلى الاتحاد', 'Birliğe üyelik başvuruları açıldı', 'Membership applications are now open'),
    excerpt: L(
      'إذا كنت طالبًا في جامعة حرّان ومنتميًا لمنطقة الشرق الأوسط، فقدّم طلب الانتساب الآن وكن جزءًا من الاتحاد.',
      'Orta Doğu bölgesinden bir Harran Üniversitesi öğrencisiyseniz hemen üyelik başvurusu yapın ve birliğin bir parçası olun.',
      'If you are a Harran University student from the Middle East, apply now and become part of the Union.',
    ),
    body: L(
      P('شروط عضوية المنتسب: أن يكون الطالب منتميًا لمنطقة الشرق الأوسط، وصاحب قيد فعّال في جامعة حرّان، وأن يقرّ بالنظام الداخلي ويتعهّد بالالتزام به، ويتقدّم بطلب عبر رابط الانتساب.', 'ويحق للمنتسب الاستفادة من كل خدمات الاتحاد التعليمية والثقافية والترفيهية، والاطلاع على تقاريره السنوية.'),
      P('Kayıtlı üyelik koşulları: Orta Doğu bölgesinden olmak, Harran Üniversitesi’nde aktif kaydı bulunmak, iç tüzüğü kabul edip uymayı taahhüt etmek ve üyelik bağlantısından başvurmak.', 'Üyeler birliğin tüm eğitim, kültür ve eğlence hizmetlerinden yararlanabilir ve yıllık raporlarını inceleyebilir.'),
      P('Affiliate membership requirements: be from the Middle East region, be actively enrolled at Harran University, accept and commit to the bylaws, and apply through the membership link.', 'Members can use all of the Union’s educational, cultural and recreational services and access its annual reports.'),
    ),
  },
  {
    type: 'news', slug: 'bylaws-released', cover: cover('aqsa'), published_at: '2026-12-05T09:00:00Z', tags: ['bylaws'],
    category: L('تنظيم', 'Teşkilat', 'Organisation'),
    title: L('إصدار النظام الداخلي للاتحاد', 'Birliğin iç tüzüğü yayımlandı', 'The Union’s bylaws are published'),
    excerpt: L(
      'لائحة تنظيمية أولية تحدد هوية الاتحاد وأهدافه وقيمه وهيكله، وتراعي المرونة والبساطة بما يناسب مرحلة التأسيس.',
      'Birliğin kimliğini, hedeflerini, değerlerini ve yapısını belirleyen; kuruluş aşamasına uygun esneklik ve sadelikte ilk düzenleme.',
      'A first set of rules defining the Union’s identity, goals, values and structure — kept flexible and simple to suit its founding stage.',
    ),
    body: L(
      P('يأتي النظام الداخلي إطارًا تنظيميًا أوليًا لمسودة عمل الاتحاد، وهو قابل للتطوير والتعديل المستقبلي بما يتواكب مع الاعتماد الرسمي ونمو القاعدة الطلابية واتساع نطاق الأنشطة.'),
      P('İç tüzük, birliğin çalışmaları için ilk düzenleyici çerçevedir; resmî tanınma, öğrenci tabanının büyümesi ve faaliyetlerin genişlemesine uygun olarak geliştirilip güncellenebilir.'),
      P('The bylaws are a first organisational framework for the Union’s work, open to future development as it gains official recognition, its student base grows and its activities expand.'),
    ),
  },
  {
    type: 'news', slug: 'structure-and-offices', cover: cover('baalbek'), published_at: '2026-12-01T09:00:00Z', tags: ['structure'],
    category: L('تنظيم', 'Teşkilat', 'Organisation'),
    title: L('تعرّف على الهيكل التنظيمي ومكاتب الاتحاد', 'Birliğin teşkilat yapısı ve ofisleri', 'Meet the Union’s structure and offices'),
    excerpt: L(
      'مجلس إدارة من خمسة أعضاء، وإدارة عامة بستة مكاتب ومسؤوليات، ووحدة للمتابعة والتقييم.',
      'Beş kişilik yönetim kurulu, altı ofis ve görev alanından oluşan genel yönetim ve bir izleme-değerlendirme birimi.',
      'A five-member Board, a General Administration with six offices, and a Monitoring & Evaluation Unit.',
    ),
    body: L(
      P('يتكوّن مجلس الإدارة من الرئيس ونائبه وثلاثة أعضاء منتخبين، وتضم الإدارة العامة مسؤولي الفعاليات والإعلام والشؤون الثقافية والعلاقات الخارجية والمالية والشؤون اللوجستية ومكتب شؤون الطلاب، فيما تتولى وحدة المتابعة والتقييم مراقبة الأداء وتحقيق التوازن.', 'تفاصيل كل جهة متاحة في صفحة «من نحن».'),
      P('Yönetim kurulu başkan, başkan yardımcısı ve seçilmiş üç üyeden oluşur. Genel yönetimde etkinlik, medya, kültür, dış ilişkiler, mali ve lojistik işler sorumluları ile öğrenci işleri ofisi yer alır; izleme ve değerlendirme birimi ise performansı izleyip dengeyi sağlar.', 'Ayrıntılar “Hakkımızda” sayfasında.'),
      P('The Board is made up of the President, Vice President and three elected members. The General Administration includes the events, media, cultural, external relations and finance & logistics officers and the Student Affairs Office, while the Monitoring & Evaluation Unit keeps an eye on performance and balance.', 'Details are on the “About us” page.'),
    ),
  },
  // ---------- activities ----------
  {
    type: 'activity', slug: 'volunteer-with-us', cover: cover('gobeklitepe'), form: 'volunteer-2027', featured: true, published_at: '2026-12-09T09:00:00Z', tags: ['volunteer'],
    category: L('تطوع', 'Gönüllülük', 'Volunteering'),
    title: L('تطوّع في مكاتب الاتحاد', 'Birlik ofislerinde gönüllü olun', 'Volunteer with the Union'),
    excerpt: L(
      'الفعاليات، الإعلام، الشؤون الثقافية، شؤون الطلاب، العلاقات الخارجية، المالية واللوجستيات — اختر المكتب الذي يشبهك.',
      'Etkinlik, medya, kültür, öğrenci işleri, dış ilişkiler, mali ve lojistik — size uygun ofisi seçin.',
      'Events, media, culture, student affairs, external relations, finance & logistics — pick the office that suits you.',
    ),
    body: L(
      P('تتكوّن المكاتب التنفيذية من أعضاء عاملين تحت إشراف مسؤول كل مكتب، ومهمتها تحويل الأهداف إلى مشاريع وبرامج. ونحرص على اكتشاف الطلاب الموهوبين ودمجهم في الأنشطة لتكوين قاعدة كوادر جديدة.'),
      P('Yürütme ofisleri, ofis sorumlusunun gözetiminde çalışan aktif üyelerden oluşur ve hedefleri proje ve programlara dönüştürür. Yetenekli öğrencileri keşfedip faaliyetlere katarak yeni bir kadro oluşturmayı önemsiyoruz.'),
      P('Our executive offices are made up of working members led by each office’s officer, turning goals into projects and programmes. We are always looking for talented students to join in and build the next generation of the team.'),
    ),
  },
  {
    type: 'activity', slug: 'harran-gobeklitepe-trip', cover: cover('harran'), form: 'harran-trip', published_at: '2026-12-07T09:00:00Z',
    starts: '2027-03-27T06:00:00Z', ends: '2027-03-27T16:00:00Z', location: L('حرّان وغوبكلي تبه، شانلي أورفا', 'Harran ve Göbeklitepe, Şanlıurfa', 'Harran & Göbekli Tepe, Şanlıurfa'),
    category: L('رحلات', 'Geziler', 'Trips'), tags: ['trip', 'heritage'],
    title: L('رحلة ثقافية إلى حرّان وغوبكلي تبه', 'Harran ve Göbeklitepe kültür gezisi', 'Cultural trip to Harran & Göbekli Tepe'),
    excerpt: L(
      'يوم بين بيوت القباب الطينية في حرّان وأقدم معبد عرفه التاريخ في غوبكلي تبه — على بُعد خطوات من جامعتنا.',
      'Harran’ın kümbet evleri ile tarihin bilinen en eski tapınağı Göbeklitepe arasında bir gün — üniversitemizin hemen yanı başında.',
      'A day among Harran’s beehive houses and Göbekli Tepe, the oldest known temple in history — right on our doorstep.',
    ),
    body: L(
      P('تشمل الرحلة المواصلات والجولات المصحوبة بمرشد. يرجى إكمال جميع البيانات بدقة بما فيها جهة الاتصال في حالات الطوارئ.'),
      P('Gezi ulaşım ve rehberli turları kapsar. Lütfen acil durum iletişim bilgileri dahil tüm alanları eksiksiz doldurun.'),
      P('The trip includes transport and guided tours. Please fill in every field carefully, including the emergency contact.'),
    ),
  },
  {
    type: 'activity', slug: 'literary-competitions', cover: cover('samarra'), form: 'literary-competition', published_at: '2026-12-04T09:00:00Z',
    category: L('مسابقات', 'Yarışmalar', 'Competitions'), tags: ['competition', 'literature'],
    title: L('المسابقات الأدبية: شعر وقصة وقراءة', 'Edebiyat yarışmaları: şiir, öykü ve okuma', 'Literary competitions: poetry, stories & reading'),
    excerpt: L(
      'يشرف المكتب الثقافي على مسابقات أدبية لاكتشاف المواهب الطلابية — شارك بقصيدة أو قصة أو مراجعة كتاب.',
      'Kültür ofisimizin öğrenci yeteneklerini keşfetmek için düzenlediği edebiyat yarışmaları — bir şiir, öykü ya da kitap incelemesiyle katılın.',
      'Our Cultural Office runs literary competitions to discover student talent — enter a poem, a story or a book review.',
    ),
    body: L(
      P('ستُنشر الأعمال الفائزة في المجلة الطلابية للاتحاد. آخر موعد لاستقبال المشاركات 28 فبراير 2027.'),
      P('Kazanan eserler birliğin öğrenci dergisinde yayımlanacak. Son başvuru tarihi 28 Şubat 2027.'),
      P('Winning entries will be published in the Union’s student magazine. Deadline: 28 February 2027.'),
    ),
  },
  {
    type: 'activity', slug: 'student-support-office', cover: cover('balikligol'), published_at: '2026-11-30T09:00:00Z',
    category: L('شؤون الطلاب', 'Öğrenci işleri', 'Student affairs'), tags: ['support'],
    title: L('دعم وإرشاد الطلاب المستجدين', 'Yeni öğrencilere destek ve rehberlik', 'Support & guidance for new students'),
    excerpt: L(
      'مكتب شؤون الطلاب يرصد المشكلات الأكاديمية والخدمية التي تواجه الطلاب والطالبات، ويعمل على حلّها مع إدارة الجامعة.',
      'Öğrenci işleri ofisimiz, öğrencilerin karşılaştığı akademik ve hizmet sorunlarını takip eder ve üniversite yönetimiyle birlikte çözmeye çalışır.',
      'Our Student Affairs Office tracks the academic and practical issues students face and works with the university to solve them.',
    ),
    body: L(
      P('يضم المكتب مسؤول الطلاب ومسؤولة الطالبات، ويقدّم الدعم والإرشاد للطلاب المستجدين وتعريفهم بحقوقهم وواجباتهم، وينظّم لقاءات مفتوحة بين الإدارة والطلاب لتعزيز الشفافية. تواصل معنا عبر صفحة «تواصل معنا».'),
      P('Ofiste erkek ve kız öğrenci sorumluları görev yapar; yeni öğrencilere destek ve rehberlik sunar, onları hak ve sorumlulukları konusunda bilgilendirir ve şeffaflık için yönetim ile öğrenciler arasında açık toplantılar düzenler. “İletişim” sayfasından bize ulaşın.'),
      P('The office includes a male and a female student officer. It supports and guides new students, explains their rights and responsibilities, and holds open meetings between the administration and students to build transparency. Reach us through the “Contact” page.'),
    ),
  },
  {
    type: 'activity', slug: 'student-magazine', cover: cover('isfahan'), published_at: '2026-11-25T09:00:00Z',
    category: L('ثقافة', 'Kültür', 'Culture'), tags: ['magazine', 'writing'],
    title: L('المجلة الطلابية: شاركنا بقلمك', 'Öğrenci dergisi: kaleminizi bekliyoruz', 'Student magazine: write with us'),
    excerpt: L(
      'مجلة حائطية وإلكترونية تنقل سردية واقع الطالب وتفتح المجال للأقلام الشابة.',
      'Öğrencinin gerçekliğini anlatan ve genç kalemlere alan açan duvar ve e-dergimiz.',
      'A wall and online magazine telling the story of student life and giving young writers a platform.',
    ),
    body: L(
      P('نستقبل المقالات والقصص والقصائد والصور من الطلاب. أرسل مشاركتك عبر صفحة «تواصل معنا» مع ذكر «المجلة الطلابية» في الموضوع.'),
      P('Öğrencilerden makale, öykü, şiir ve fotoğraf kabul ediyoruz. Katkınızı konu kısmına “Öğrenci dergisi” yazarak “İletişim” sayfasından gönderin.'),
      P('We welcome articles, stories, poems and photos from students. Send yours through the “Contact” page with “Student magazine” in the subject.'),
    ),
  },
]
for (const p of posts) {
  out.push(
    `insert into public.posts(type, slug, title, excerpt, body, category, cover_url, location, starts_at, ends_at, tags, featured, published, published_at, form_id) values (` +
      [
        s(p.type), s(p.slug), q(p.title), q(p.excerpt), q(p.body), q(p.category || {}), s(p.cover), q(p.location || {}),
        p.starts ? s(p.starts) : 'null', p.ends ? s(p.ends) : 'null', `array[${(p.tags || []).map(s).join(',')}]::text[]`,
        p.featured ? 'true' : 'false', 'true', s(p.published_at),
        p.form ? `(select id from public.forms where slug = ${s(p.form)})` : 'null',
      ].join(', ') +
      `) on conflict (slug) do nothing;`,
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
console.log(`seed.sql written: ${forms.length} forms, ${posts.length} posts, ${team.length} team members`)
