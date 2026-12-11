/**
 * Generates supabase/seed.sql: sample (editable) content in Arabic, Turkish and English,
 * plus registration forms built from the built-in templates.
 * Run: npx tsx scripts/seed.ts
 */
import { writeFileSync } from 'node:fs'
import { BUILTIN_TEMPLATES } from '../src/forms/templates'
import { DEFAULT_SETTINGS } from '../src/lib/defaults'
import type { FormSettings, L10n } from '../src/lib/types'

const q = (v: unknown) => `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
const s = (v: string | null) => (v === null ? 'null' : `'${v.replace(/'/g, "''")}'`)
const L = (ar: string, tr: string, en: string): L10n => ({ ar, tr, en })
const P = (...ps: string[]) => ps.map((p) => `<p>${p}</p>`).join('')
const tpl = (id: string) => BUILTIN_TEMPLATES.find((t) => t.id === id)!

const out: string[] = ['-- Sample content (safe to edit or delete from the admin panel)', 'begin;']

// settings (the site also falls back to these defaults in code)
for (const [k, v] of Object.entries(DEFAULT_SETTINGS)) {
  if (process.argv.includes('--no-settings')) break
  out.push(`insert into public.site_settings(key, value) values (${s(k)}, ${q(v)}) on conflict (key) do nothing;`)
}

// forms
interface F { slug: string; tpl: string; title: L10n; description: L10n; settings?: FormSettings }
const forms: F[] = [
  {
    slug: 'festival-of-cultures-2027', tpl: 'event',
    title: L('التسجيل في مهرجان الثقافات 2027', 'Kültürler Festivali 2027 Kaydı', 'Festival of Cultures 2027 — Registration'),
    description: L('احجز مقعدك في أكبر احتفال ثقافي للاتحاد. الدخول مجاني والتسجيل إلزامي.', 'Birliğin en büyük kültür şölenine yerinizi ayırtın. Giriş ücretsiz, kayıt zorunludur.', 'Book your seat at the Union’s biggest cultural celebration. Entry is free; registration is required.'),
    settings: { max_responses: 300, show_capacity: true, one_per_email: true, show_progress: true, ref_prefix: 'FEST', closes_at: '2027-01-15T21:00:00Z' },
  },
  {
    slug: 'poetry-evening', tpl: 'event',
    title: L('حجز مقعد: أمسية قصائد من الشرق', 'Yer ayırtma: Doğu’dan Şiirler Akşamı', 'Seat booking: Poems from the East'),
    description: L('عدد المقاعد محدود.', 'Kontenjan sınırlıdır.', 'Seats are limited.'),
    settings: { max_responses: 80, show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'POEM' },
  },
  {
    slug: 'calligraphy-workshop', tpl: 'workshop',
    title: L('التسجيل في ورشة الخط العربي', 'Hat Sanatı Atölyesi Kaydı', 'Arabic Calligraphy Workshop — Registration'),
    description: L('الأدوات متوفرة في الورشة. المقاعد 25 فقط مع قائمة انتظار.', 'Malzemeler atölyede sağlanır. 25 kişilik kontenjan ve bekleme listesi.', 'Materials are provided. 25 seats only, with a waitlist.'),
    settings: { max_responses: 25, show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'HAT' },
  },
  {
    slug: 'volunteer-2027', tpl: 'volunteer',
    title: L('برنامج التطوع 2027', 'Gönüllülük Programı 2027', 'Volunteer Programme 2027'),
    description: L('انضم إلى فريق المتطوعين وكن جزءًا من صناعة الفعاليات.', 'Gönüllü ekibimize katılın, etkinliklerin mutfağında yer alın.', 'Join our volunteer team and help bring our events to life.'),
  },
  {
    slug: 'mardin-trip', tpl: 'trip',
    title: L('التسجيل في الرحلة الثقافية إلى ماردين', 'Mardin Kültür Gezisi Kaydı', 'Cultural Trip to Mardin — Registration'),
    description: L('رحلة لمدة ثلاثة أيام تشمل المواصلات والإقامة والجولات.', 'Ulaşım, konaklama ve turları içeren üç günlük gezi.', 'A three-day trip including transport, accommodation and tours.'),
    settings: { max_responses: 45, show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'MRD', show_progress: true },
  },
  {
    slug: 'poetry-story-competition', tpl: 'competition',
    title: L('المشاركة في مسابقة الشعر والقصة', 'Şiir ve Öykü Yarışması Başvurusu', 'Poetry & Short Story Competition — Entry'),
    description: L('آخر موعد لاستقبال المشاركات 28 فبراير 2027.', 'Son başvuru tarihi 28 Şubat 2027.', 'Deadline for entries: 28 February 2027.'),
    settings: { closes_at: '2027-02-28T20:59:00Z', one_per_email: true, ref_prefix: 'CMP', show_progress: true },
  },
  {
    slug: 'event-feedback', tpl: 'feedback',
    title: L('استبيان رأي الحضور', 'Katılımcı Memnuniyet Anketi', 'Attendee Feedback Survey'),
    description: L('رأيك يساعدنا على التحسّن.', 'Görüşünüz gelişmemize yardımcı olur.', 'Your feedback helps us improve.'),
  },
]
// each template's fields are written once, into a temporary table
out.push('create temp table _tpl (id text primary key, fields jsonb, settings jsonb) on commit drop;')
for (const id of [...new Set(forms.map((f) => f.tpl))]) {
  const t = tpl(id)
  out.push(`insert into _tpl values (${s(id)}, ${q(t.fields)}, ${q({ show_progress: true, ...t.settings })});`)
}
for (const f of forms) {
  out.push(
    `insert into public.forms(slug, title, description, fields, settings, is_active) select ${s(f.slug)}, ${q(f.title)}, ${q(f.description)}, fields, settings || ${q(f.settings || {})}, true from _tpl where id = ${s(f.tpl)} on conflict (slug) do nothing;`,
  )
}

// posts
interface Post {
  type: 'news' | 'event' | 'activity'; slug: string; title: L10n; excerpt: L10n; body: L10n; category?: L10n; cover: string
  starts?: string; ends?: string; location?: L10n; form?: string; featured?: boolean; published_at: string; tags?: string[]
}
const IST = L('إسطنبول', 'İstanbul', 'Istanbul')
const posts: Post[] = [
  {
    type: 'event', slug: 'festival-of-cultures-2027', cover: 'covers/cover-1.webp', featured: true, form: 'festival-of-cultures-2027',
    starts: '2027-01-16T11:00:00Z', ends: '2027-01-16T18:00:00Z', published_at: '2026-12-05T09:00:00Z', tags: ['festival', 'culture'],
    location: L('مركز المؤتمرات، إسطنبول', 'Kongre Merkezi, İstanbul', 'Congress Centre, Istanbul'),
    category: L('مهرجان', 'Festival', 'Festival'),
    title: L('مهرجان الثقافات 2027', 'Kültürler Festivali 2027', 'Festival of Cultures 2027'),
    excerpt: L(
      'يومٌ كامل من الموسيقى والأزياء والمأكولات والحِرف من أكثر من 18 بلدًا — احتفالنا السنوي الأكبر يعود بحلّة جديدة.',
      '18’den fazla ülkeden müzik, kıyafet, yemek ve el sanatlarıyla dolu bir gün — en büyük yıllık kutlamamız yepyeni haliyle geri dönüyor.',
      'A full day of music, costumes, food and crafts from 18+ countries — our biggest annual celebration returns with a fresh look.',
    ),
    body: L(
      P('يعود مهرجان الثقافات في نسخته الجديدة ليجمع الطلاب والعائلات والمبدعين من مختلف بلدان الشرق الأوسط في يوم استثنائي.', 'يتضمن البرنامج أجنحة للدول المشاركة، وعروضًا موسيقية حيّة، وركنًا للخط العربي والزخرفة، ومسابقات للأطفال، وتذوقًا لأشهر الأطباق التقليدية.', '<strong>الدخول مجاني</strong> لكن التسجيل المسبق إلزامي لضمان التنظيم الجيد.'),
      P('Kültürler Festivali, Orta Doğu’nun farklı ülkelerinden öğrencileri, aileleri ve sanatçıları sıra dışı bir günde buluşturmak için yeni haliyle geri dönüyor.', 'Programda ülke stantları, canlı müzik performansları, hat ve tezhip köşesi, çocuklar için yarışmalar ve geleneksel lezzetlerin tadımı yer alıyor.', '<strong>Giriş ücretsizdir</strong>, ancak düzenli bir organizasyon için ön kayıt zorunludur.'),
      P('The Festival of Cultures returns, bringing together students, families and creators from across the Middle East for an extraordinary day.', 'The programme features country pavilions, live music, a calligraphy and illumination corner, children’s competitions and tastings of beloved traditional dishes.', '<strong>Entry is free</strong>, but advance registration is required so we can organise everything well.'),
    ),
  },
  {
    type: 'event', slug: 'poems-from-the-east', cover: 'covers/cover-6.webp', form: 'poetry-evening',
    starts: '2026-12-26T16:00:00Z', ends: '2026-12-26T19:00:00Z', published_at: '2026-12-08T09:00:00Z', tags: ['poetry', 'literature'],
    location: L('قاعة الاتحاد الثقافية، الفاتح', 'Birlik Kültür Salonu, Fatih', 'Union Cultural Hall, Fatih'), category: L('أدب', 'Edebiyat', 'Literature'),
    title: L('أمسية «قصائد من الشرق»', '“Doğu’dan Şiirler” Akşamı', '“Poems from the East” Evening'),
    excerpt: L('أمسية شعرية بثلاث لغات يلتقي فيها المتنبي ويونس إمره وحافظ الشيرازي على منصة واحدة.', 'Mütenebbî, Yunus Emre ve Hâfız-ı Şîrâzî’nin aynı sahnede buluştuğu üç dilli bir şiir akşamı.', 'A trilingual poetry evening where al-Mutanabbi, Yunus Emre and Hafez meet on one stage.'),
    body: L(
      P('ندعوكم إلى أمسية دافئة نقرأ فيها مختارات من عيون الشعر العربي والتركي والفارسي، مع ترجمات حيّة ومرافقة موسيقية على العود والناي.', 'يُفتح المجال في الجزء الثاني لمشاركات الحضور من الشعراء الشباب.'),
      P('Arap, Türk ve Fars şiirinin seçkin örneklerini canlı çeviriler, ud ve ney eşliğinde okuyacağımız sıcak bir akşama davetlisiniz.', 'İkinci bölümde genç şairlerin katılımına açık bir sahne olacak.'),
      P('Join us for a warm evening of selected Arabic, Turkish and Persian poetry, with live translations and oud and ney accompaniment.', 'The second half is an open stage for young poets in the audience.'),
    ),
  },
  {
    type: 'event', slug: 'arabic-calligraphy-workshop', cover: 'covers/cover-3.webp', form: 'calligraphy-workshop',
    starts: '2027-01-09T08:00:00Z', ends: '2027-01-09T12:00:00Z', published_at: '2026-12-03T09:00:00Z', tags: ['calligraphy', 'workshop', 'art'],
    location: L('مرسم الاتحاد، أسكودار', 'Birlik Atölyesi, Üsküdar', 'Union Studio, Üsküdar'), category: L('فنون', 'Sanat', 'Art'),
    title: L('ورشة الخط العربي للمبتدئين', 'Yeni Başlayanlar İçin Hat Atölyesi', 'Arabic Calligraphy for Beginners'),
    excerpt: L('تعلّم أساسيات خط الرقعة والنسخ مع خطاط محترف — الأدوات علينا!', 'Profesyonel bir hattatla rik’a ve nesih yazının temellerini öğrenin — malzemeler bizden!', 'Learn the basics of Ruq’ah and Naskh with a professional calligrapher — materials on us!'),
    body: L(
      P('ورشة عملية لمدة أربع ساعات تبدأ بتاريخ الخط العربي ومدارسه، ثم التدريب على مسك القلم وضبط النِّسب وكتابة الحروف المفردة.', 'يحصل كل مشارك على شهادة حضور وعدة خط بسيطة يحتفظ بها.'),
      P('Hat sanatının tarihi ve ekolleriyle başlayan, ardından kalem tutuşu, oranlar ve harflerin tek tek yazımı üzerine dört saatlik uygulamalı bir atölye.', 'Her katılımcıya katılım belgesi ve kendisine kalacak basit bir hat seti verilecek.'),
      P('A four-hour hands-on workshop starting with the history and schools of calligraphy, then pen grip, proportions and writing individual letters.', 'Every participant receives a certificate and a simple calligraphy kit to keep.'),
    ),
  },
  {
    type: 'event', slug: 'international-student-forum', cover: 'covers/cover-4.webp',
    starts: '2027-02-20T07:00:00Z', ends: '2027-02-20T15:00:00Z', published_at: '2026-12-01T09:00:00Z', tags: ['forum', 'students'],
    location: IST, category: L('ملتقى', 'Forum', 'Forum'),
    title: L('ملتقى الطلاب الدولي الثالث', '3. Uluslararası Öğrenci Buluşması', '3rd International Student Forum'),
    excerpt: L('جلسات حوارية وورش مهارات وفرص تواصل مهني للطلاب الدوليين في تركيا. التسجيل يُفتح قريبًا.', 'Türkiye’deki uluslararası öğrenciler için paneller, beceri atölyeleri ve kariyer ağı fırsatları. Kayıtlar yakında.', 'Panels, skills workshops and networking for international students in Türkiye. Registration opens soon.'),
    body: L(P('تفاصيل البرنامج والمتحدثين ستُعلن قريبًا. تابعونا!'), P('Program ve konuşmacılar yakında duyurulacak. Takipte kalın!'), P('Programme and speakers will be announced soon. Stay tuned!')),
  },
  {
    type: 'event', slug: 'cinema-night-november', cover: 'covers/cover-8.webp',
    starts: '2026-11-14T16:00:00Z', ends: '2026-11-14T19:30:00Z', published_at: '2026-11-01T09:00:00Z', tags: ['cinema'],
    location: IST, category: L('سينما', 'Sinema', 'Cinema'),
    title: L('ليلة السينما: حكايات من المنطقة', 'Sinema Gecesi: Bölgeden Hikâyeler', 'Cinema Night: Stories from the Region'),
    excerpt: L('عرض فيلمين قصيرين من إنتاج شباب المنطقة تلاه نقاش مفتوح مع المخرجين.', 'Bölge gençlerinin ürettiği iki kısa film gösterimi ve yönetmenlerle açık söyleşi.', 'Two short films by young regional filmmakers, followed by an open talk with the directors.'),
    body: L(P('شكرًا لكل من حضر! نلقاكم في الليلة القادمة.'), P('Katılan herkese teşekkürler! Bir sonraki gecede görüşmek üzere.'), P('Thank you to everyone who came! See you at the next one.')),
  },
  {
    type: 'event', slug: 'heritage-exhibition', cover: 'covers/cover-2.webp',
    starts: '2026-10-03T08:00:00Z', ends: '2026-10-05T16:00:00Z', published_at: '2026-09-20T09:00:00Z', tags: ['exhibition', 'heritage'],
    location: IST, category: L('معرض', 'Sergi', 'Exhibition'),
    title: L('معرض «ذاكرة المكان» للتراث', '“Mekânın Hafızası” Miras Sergisi', '“Memory of Place” Heritage Exhibition'),
    excerpt: L('ثلاثة أيام من الصور والمقتنيات والحكايات التي توثّق ذاكرة المدن العريقة في منطقتنا.', 'Bölgemizin kadim şehirlerinin hafızasını belgeleyen fotoğraf, obje ve hikâyelerle üç gün.', 'Three days of photographs, artefacts and stories documenting the memory of our region’s historic cities.'),
    body: L(P('استقبل المعرض أكثر من 1200 زائر على مدار ثلاثة أيام.'), P('Sergi üç gün boyunca 1200’den fazla ziyaretçiyi ağırladı.'), P('The exhibition welcomed more than 1,200 visitors over three days.')),
  },
  // news
  {
    type: 'news', slug: 'new-trilingual-website', cover: 'covers/cover-5.webp', featured: true, published_at: '2026-12-10T09:00:00Z', tags: ['announcement'],
    category: L('إعلان', 'Duyuru', 'Announcement'),
    title: L('الاتحاد يطلق موقعه الإلكتروني الجديد بثلاث لغات', 'Birlik üç dilli yeni web sitesini yayına aldı', 'The Union launches its new trilingual website'),
    excerpt: L('منصة جديدة بالعربية والتركية والإنجليزية تتيح متابعة الأخبار والتسجيل في الفعاليات بسهولة.', 'Arapça, Türkçe ve İngilizce yeni platformla haberleri takip etmek ve etkinliklere kaydolmak artık çok kolay.', 'A new Arabic, Turkish and English platform makes following news and registering for events easy.'),
    body: L(
      P('يسعدنا الإعلان عن إطلاق الموقع الرسمي الجديد للاتحاد، والذي صُمّم ليكون بوابتكم إلى كل فعالياتنا ونشاطاتنا.', 'أصبح بإمكانكم الآن التسجيل في الفعاليات مباشرة، والحصول على رقم تسجيل مرجعي ورمز QR لتسهيل الدخول يوم الفعالية.'),
      P('Birliğin yeni resmî web sitesinin yayına girdiğini duyurmaktan mutluluk duyuyoruz. Site, tüm etkinlik ve faaliyetlerimize açılan kapınız olarak tasarlandı.', 'Artık etkinliklere doğrudan kaydolabilir, etkinlik günü girişinizi kolaylaştıracak bir referans numarası ve QR kodu alabilirsiniz.'),
      P('We are delighted to announce the launch of the Union’s new official website, designed to be your gateway to all our events and activities.', 'You can now register for events directly and receive a reference number and QR code for a smooth check-in on the day.'),
    ),
  },
  {
    type: 'news', slug: 'young-talent-partnership', cover: 'covers/cover-7.webp', published_at: '2026-12-01T09:00:00Z', tags: ['partnership'],
    category: L('شراكات', 'İş birliği', 'Partnerships'),
    title: L('شراكة جديدة لدعم المواهب الشابة', 'Genç yetenekleri desteklemek için yeni iş birliği', 'A new partnership to support young talent'),
    excerpt: L('برنامج منح وورش تدريبية لدعم الكتّاب والفنانين الشباب خلال عام 2027.', '2027 boyunca genç yazar ve sanatçıları desteklemek için burs ve eğitim atölyeleri programı.', 'A grants and training programme supporting young writers and artists throughout 2027.'),
    body: L(P('تفاصيل البرنامج وشروط التقديم ستُنشر في يناير.'), P('Program detayları ve başvuru koşulları Ocak ayında yayımlanacak.'), P('Programme details and application criteria will be published in January.')),
  },
  {
    type: 'news', slug: 'short-story-results', cover: 'covers/cover-2.webp', published_at: '2026-11-25T09:00:00Z', tags: ['competition'],
    category: L('مسابقات', 'Yarışmalar', 'Competitions'),
    title: L('إعلان نتائج مسابقة القصة القصيرة', 'Öykü yarışmasının sonuçları açıklandı', 'Short story competition results announced'),
    excerpt: L('بعد تقييم أكثر من 140 مشاركة، تُعلن لجنة التحكيم أسماء الفائزين الثلاثة الأوائل.', '140’ı aşkın eserin değerlendirilmesinin ardından jüri ilk üç kazananı açıkladı.', 'After reviewing more than 140 entries, the jury announces the top three winners.'),
    body: L(P('نبارك للفائزين ونشكر جميع المشاركين على إبداعهم.'), P('Kazananları tebrik eder, tüm katılımcılara yaratıcılıkları için teşekkür ederiz.'), P('Congratulations to the winners and thank you to every participant for their creativity.')),
  },
  {
    type: 'news', slug: 'autumn-season-wrap-up', cover: 'covers/cover-4.webp', published_at: '2026-11-18T09:00:00Z',
    category: L('حصاد', 'Değerlendirme', 'Recap'),
    title: L('ختام الموسم الثقافي الخريفي بمشاركة واسعة', 'Sonbahar kültür sezonu geniş katılımla tamamlandı', 'Autumn cultural season wraps up with record turnout'),
    excerpt: L('12 فعالية وأكثر من 2000 مشارك — حصاد موسم مليء بالإبداع واللقاءات.', '12 etkinlik ve 2000’den fazla katılımcı — yaratıcılık ve buluşmalarla dolu bir sezon.', '12 events and 2,000+ participants — a season full of creativity and connection.'),
    body: L(P('شكرًا لكل المتطوعين والشركاء الذين جعلوا هذا الموسم ممكنًا.'), P('Bu sezonu mümkün kılan tüm gönüllülere ve paydaşlara teşekkürler.'), P('Thank you to all the volunteers and partners who made this season possible.')),
  },
  // activities
  {
    type: 'activity', slug: 'volunteer-programme-2027', cover: 'covers/cover-7.webp', form: 'volunteer-2027', published_at: '2026-12-06T09:00:00Z', featured: true,
    category: L('تطوع', 'Gönüllülük', 'Volunteering'), tags: ['volunteer'],
    title: L('برنامج التطوع 2027', 'Gönüllülük Programı 2027', 'Volunteer Programme 2027'),
    excerpt: L('انضم إلى فريق يصنع الفرق: تنظيم، إعلام، تصوير، ترجمة وأكثر — مع شهادات وتدريب.', 'Fark yaratan bir ekibe katılın: organizasyon, medya, fotoğraf, çeviri ve daha fazlası — sertifika ve eğitimle.', 'Join a team that makes a difference: organisation, media, photography, translation and more — with training and certificates.'),
    body: L(
      P('يفتح الاتحاد باب التطوع لعام 2027 لكل من يرغب في اكتساب الخبرة وبناء العلاقات وخدمة المجتمع.', 'يحصل المتطوعون على تدريب متخصص، وشهادة تطوع معتمدة، وأولوية في حضور الفعاليات.'),
      P('Birlik, deneyim kazanmak, ilişkiler kurmak ve topluma hizmet etmek isteyen herkes için 2027 gönüllülük başvurularını açtı.', 'Gönüllüler özel eğitim, onaylı gönüllülük belgesi ve etkinliklere öncelikli katılım hakkı kazanır.'),
      P('The Union opens its 2027 volunteer programme to everyone who wants to gain experience, build connections and serve the community.', 'Volunteers receive specialised training, an official volunteering certificate and priority access to events.'),
    ),
  },
  {
    type: 'activity', slug: 'mardin-cultural-trip', cover: 'covers/cover-3.webp', form: 'mardin-trip', published_at: '2026-12-04T09:00:00Z',
    starts: '2027-03-12T05:00:00Z', ends: '2027-03-14T18:00:00Z', location: L('ماردين، تركيا', 'Mardin, Türkiye', 'Mardin, Türkiye'),
    category: L('رحلات', 'Geziler', 'Trips'), tags: ['trip', 'heritage'],
    title: L('رحلة ثقافية إلى ماردين', 'Mardin Kültür Gezisi', 'Cultural Trip to Mardin'),
    excerpt: L('ثلاثة أيام بين الأزقة الحجرية والأديرة والأسواق القديمة لمدينة تحكي تاريخ الحضارات.', 'Medeniyetlerin tarihini anlatan bir şehrin taş sokakları, manastırları ve eski çarşıları arasında üç gün.', 'Three days among the stone alleys, monasteries and old bazaars of a city that tells the story of civilisations.'),
    body: L(
      P('تشمل الرحلة المواصلات والإقامة والجولات المصحوبة بمرشد. يرجى إكمال جميع البيانات بدقة بما فيها جهة الاتصال في حالات الطوارئ.'),
      P('Gezi ulaşım, konaklama ve rehberli turları kapsar. Lütfen acil durum iletişim bilgileri dahil tüm alanları eksiksiz doldurun.'),
      P('The trip includes transport, accommodation and guided tours. Please complete every field carefully, including the emergency contact.'),
    ),
  },
  {
    type: 'activity', slug: 'poetry-story-competition-2027', cover: 'covers/cover-1.webp', form: 'poetry-story-competition', published_at: '2026-12-02T09:00:00Z',
    category: L('مسابقات', 'Yarışmalar', 'Competitions'), tags: ['competition', 'literature'],
    title: L('مسابقة الشعر والقصة 2027', 'Şiir ve Öykü Yarışması 2027', 'Poetry & Short Story Competition 2027'),
    excerpt: L('شارك بقصيدة أو قصة أو عمل فني، وتنافس على جوائز قيّمة ونشر الأعمال الفائزة.', 'Bir şiir, öykü ya da sanat eseriyle katılın; değerli ödüller ve eserlerin yayımlanması için yarışın.', 'Enter a poem, story or artwork and compete for valuable prizes and publication of the winning works.'),
    body: L(P('آخر موعد لاستقبال المشاركات 28 فبراير 2027.'), P('Son başvuru tarihi 28 Şubat 2027.'), P('Deadline for entries: 28 February 2027.')),
  },
  {
    type: 'activity', slug: 'monthly-book-club', cover: 'covers/cover-5.webp', published_at: '2026-11-28T09:00:00Z',
    category: L('أدب', 'Edebiyat', 'Literature'), tags: ['books'],
    title: L('نادي القراءة الشهري', 'Aylık Okuma Kulübü', 'Monthly Book Club'),
    excerpt: L('كتاب واحد كل شهر، ونقاش مفتوح يجمع القرّاء من ثقافات مختلفة.', 'Her ay bir kitap ve farklı kültürlerden okurları buluşturan açık bir sohbet.', 'One book a month, and an open discussion bringing together readers from different cultures.'),
    body: L(P('نلتقي في السبت الأخير من كل شهر.'), P('Her ayın son cumartesi günü buluşuyoruz.'), P('We meet on the last Saturday of every month.')),
  },
  {
    type: 'activity', slug: 'language-exchange', cover: 'covers/cover-8.webp', published_at: '2026-11-20T09:00:00Z',
    category: L('لغات', 'Diller', 'Languages'), tags: ['languages'],
    title: L('حلقات تبادل اللغات العربية والتركية', 'Arapça–Türkçe Dil Değişim Buluşmaları', 'Arabic–Turkish Language Exchange'),
    excerpt: L('تعلّم التركية وعلّم العربية في جلسات أسبوعية ممتعة وغير رسمية.', 'Haftalık, eğlenceli ve samimi buluşmalarda Arapça öğretin, Türkçe öğrenin.', 'Learn Turkish and teach Arabic in fun, informal weekly sessions.'),
    body: L(P('الجلسات مجانية ومفتوحة لجميع المستويات.'), P('Buluşmalar ücretsizdir ve tüm seviyelere açıktır.'), P('Sessions are free and open to all levels.')),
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
