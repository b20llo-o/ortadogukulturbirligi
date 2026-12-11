import type { FormField, FormTemplate } from '../lib/types'
import { L, newField } from './schema'

/** Build a field from defaults + overrides; ids are fixed inside a template so conditions can reference them. */
function F(id: string, type: FormField['type'], o: Partial<FormField> = {}): FormField {
  return { ...newField(type), id, ...o }
}
const O = (id: string, ar: string, tr: string, en: string) => ({ id, label: L(ar, tr, en) })

const name = F('full_name', 'text', { label: L('الاسم الكامل', 'Ad Soyad', 'Full name'), required: true, width: 'half', placeholder: L('الاسم الثلاثي', 'Adınız ve soyadınız', 'First and last name') })
const email = F('email', 'email', { required: true, width: 'half', placeholder: L('example@mail.com', 'ornek@mail.com', 'example@mail.com') })
const phone = F('phone', 'phone', { label: L('رقم الهاتف (واتساب)', 'Telefon (WhatsApp)', 'Phone (WhatsApp)'), required: true, width: 'half' })
const nationality = F('nationality', 'country', { required: true, width: 'half' })
const gender = F('gender', 'radio', {
  label: L('الجنس', 'Cinsiyet', 'Gender'), required: true, width: 'half',
  options: [O('m', 'ذكر', 'Erkek', 'Male'), O('f', 'أنثى', 'Kadın', 'Female')],
})
const university = F('university', 'text', { label: L('الجامعة / جهة العمل', 'Üniversite / Kurum', 'University / Organisation'), width: 'half' })
const consent = F('consent', 'consent')

export const BUILTIN_TEMPLATES: FormTemplate[] = [
  {
    id: 'blank', builtin: true, icon: 'file-plus',
    name: L('نموذج فارغ', 'Boş form', 'Blank form'),
    description: L('ابدأ من الصفر وصمّم نموذجك كما تريد', 'Sıfırdan başlayın, formunuzu dilediğiniz gibi tasarlayın', 'Start from scratch and design it your way'),
    fields: [], settings: { show_progress: true },
  },
  {
    id: 'event', builtin: true, icon: 'ticket',
    name: L('تسجيل في فعالية', 'Etkinlik kaydı', 'Event registration'),
    description: L('الاسم والتواصل والجنسية وكيف سمعت عنا — مع سعة ومقاعد', 'Ad, iletişim, uyruk ve bizi nereden duydunuz — kontenjanlı', 'Name, contact, nationality and referral — with capacity'),
    settings: { show_capacity: true, one_per_email: true, show_progress: true, ref_prefix: 'EVT' },
    fields: [
      name, email, phone, nationality, gender, university,
      F('heard', 'select', {
        label: L('كيف سمعت عن الفعالية؟', 'Etkinliği nereden duydunuz?', 'How did you hear about the event?'), width: 'half',
        options: [O('ig', 'إنستغرام', 'Instagram', 'Instagram'), O('wa', 'واتساب', 'WhatsApp', 'WhatsApp'), O('fr', 'صديق', 'Arkadaş', 'A friend'), O('uni', 'الجامعة', 'Üniversite', 'University')],
        allowOther: true,
      }),
      F('notes', 'textarea', { label: L('ملاحظات أو أسئلة', 'Notlar veya sorular', 'Notes or questions') }),
      consent,
    ],
  },
  {
    id: 'volunteer', builtin: true, icon: 'hand-heart',
    name: L('طلب تطوع', 'Gönüllü başvurusu', 'Volunteer application'),
    description: L('مجالات الاهتمام واللغات والتوفر والسيرة الذاتية', 'İlgi alanları, diller, uygunluk ve özgeçmiş', 'Interests, languages, availability and CV'),
    settings: { show_progress: true, one_per_email: true, ref_prefix: 'VOL' },
    fields: [
      F('h1', 'heading', { label: L('المعلومات الشخصية', 'Kişisel bilgiler', 'Personal information') }),
      name, email, phone,
      F('birth', 'date', { label: L('تاريخ الميلاد', 'Doğum tarihi', 'Date of birth'), required: true, width: 'half' }),
      nationality,
      F('city', 'text', { label: L('المدينة', 'Şehir', 'City'), width: 'half', required: true }),
      F('pb1', 'pagebreak'),
      F('h2', 'heading', { label: L('التطوع', 'Gönüllülük', 'Volunteering') }),
      F('areas', 'checkbox', {
        label: L('مجالات التطوع', 'Gönüllülük alanları', 'Areas of interest'), required: true, minSelect: 1, maxSelect: 3,
        help: L('اختر حتى ثلاثة مجالات', 'En fazla üç alan seçin', 'Choose up to three'),
        options: [
          O('org', 'التنظيم والاستقبال', 'Organizasyon ve karşılama', 'Organisation & reception'),
          O('media', 'الإعلام والتصميم', 'Medya ve tasarım', 'Media & design'),
          O('photo', 'التصوير', 'Fotoğrafçılık', 'Photography'),
          O('trans', 'الترجمة', 'Çeviri', 'Translation'),
          O('social', 'إدارة وسائل التواصل', 'Sosyal medya', 'Social media'),
          O('logi', 'الخدمات اللوجستية', 'Lojistik', 'Logistics'),
        ],
        allowOther: true,
      }),
      F('langs', 'checkbox', {
        label: L('اللغات التي تتقنها', 'Bildiğiniz diller', 'Languages you speak'),
        options: [O('ar', 'العربية', 'Arapça', 'Arabic'), O('tr', 'التركية', 'Türkçe', 'Turkish'), O('en', 'الإنجليزية', 'İngilizce', 'English'), O('fa', 'الفارسية', 'Farsça', 'Persian'), O('ku', 'الكردية', 'Kürtçe', 'Kurdish')],
        allowOther: true,
      }),
      F('avail', 'radio', {
        label: L('مدى التوفر', 'Uygunluk', 'Availability'), required: true,
        options: [O('wk', 'أيام الأسبوع', 'Hafta içi', 'Weekdays'), O('we', 'نهاية الأسبوع', 'Hafta sonu', 'Weekends'), O('any', 'مرن', 'Esnek', 'Flexible')],
      }),
      F('exp', 'yesno', { label: L('هل لديك خبرة تطوعية سابقة؟', 'Daha önce gönüllülük deneyiminiz var mı?', 'Any previous volunteering experience?'), required: true }),
      F('exp_details', 'textarea', {
        label: L('حدّثنا عن خبرتك', 'Deneyiminizden bahsedin', 'Tell us about your experience'),
        condition: { field: 'exp', op: 'eq', value: 'yes' },
      }),
      F('cv', 'file', { label: L('السيرة الذاتية (اختياري)', 'Özgeçmiş (isteğe bağlı)', 'CV (optional)'), accept: '.pdf,.doc,.docx', maxSizeMb: 5 }),
      consent,
    ],
  },
  {
    id: 'membership', builtin: true, icon: 'id-card',
    name: L('طلب عضوية', 'Üyelik başvurusu', 'Membership application'),
    description: L('بيانات أكاديمية واهتمامات وصورة شخصية', 'Akademik bilgiler, ilgi alanları ve fotoğraf', 'Academic details, interests and photo'),
    settings: { show_progress: true, one_per_email: true, ref_prefix: 'MEM' },
    fields: [
      name, email, phone,
      F('birth', 'date', { label: L('تاريخ الميلاد', 'Doğum tarihi', 'Date of birth'), required: true, width: 'half' }),
      nationality, gender,
      F('pb1', 'pagebreak'),
      F('h_acad', 'heading', { label: L('المعلومات الأكاديمية', 'Akademik bilgiler', 'Academic information') }),
      F('university', 'text', { label: L('الجامعة', 'Üniversite', 'University'), required: true, width: 'half' }),
      F('faculty', 'text', { label: L('الكلية / التخصص', 'Fakülte / Bölüm', 'Faculty / Major'), width: 'half' }),
      F('level', 'select', {
        label: L('المرحلة الدراسية', 'Öğrenim düzeyi', 'Study level'), required: true, width: 'half',
        options: [O('prep', 'تحضيري', 'Hazırlık', 'Preparatory'), O('ba', 'بكالوريوس', 'Lisans', 'Bachelor'), O('ma', 'ماجستير', 'Yüksek lisans', 'Master'), O('phd', 'دكتوراه', 'Doktora', 'PhD'), O('grad', 'خريج', 'Mezun', 'Graduate')],
      }),
      F('interests', 'checkbox', {
        label: L('اهتماماتك الثقافية', 'Kültürel ilgi alanlarınız', 'Your cultural interests'),
        options: [O('lit', 'الأدب والشعر', 'Edebiyat ve şiir', 'Literature & poetry'), O('mus', 'الموسيقى', 'Müzik', 'Music'), O('art', 'الفنون البصرية', 'Görsel sanatlar', 'Visual arts'), O('his', 'التاريخ والتراث', 'Tarih ve miras', 'History & heritage'), O('cin', 'السينما', 'Sinema', 'Cinema'), O('deb', 'الحوار والمناظرة', 'Münazara', 'Debate')],
      }),
      F('why', 'textarea', { label: L('لماذا ترغب بالانضمام؟', 'Neden katılmak istiyorsunuz?', 'Why do you want to join?'), required: true, minLength: 30 }),
      F('photo', 'file', { label: L('صورة شخصية', 'Vesikalık fotoğraf', 'Profile photo'), accept: 'image/*', maxSizeMb: 3 }),
      consent,
    ],
  },
  {
    id: 'workshop', builtin: true, icon: 'graduation-cap',
    name: L('ورشة / دورة تدريبية', 'Atölye / Eğitim', 'Workshop / Course'),
    description: L('المستوى وطريقة الحضور والتوقعات', 'Seviye, katılım şekli ve beklentiler', 'Level, attendance mode and expectations'),
    settings: { show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'WRK' },
    fields: [
      name, email, phone, university,
      F('level', 'radio', {
        label: L('مستواك في المجال', 'Alandaki seviyeniz', 'Your level'), required: true, width: 'half',
        options: [O('b', 'مبتدئ', 'Başlangıç', 'Beginner'), O('i', 'متوسط', 'Orta', 'Intermediate'), O('a', 'متقدم', 'İleri', 'Advanced')],
      }),
      F('mode', 'radio', {
        label: L('طريقة الحضور', 'Katılım şekli', 'Attendance'), required: true, width: 'half',
        options: [O('in', 'حضوري', 'Yüz yüze', 'In person'), O('on', 'عن بُعد', 'Çevrim içi', 'Online')],
      }),
      F('expect', 'textarea', { label: L('ماذا تتوقع أن تتعلم؟', 'Ne öğrenmeyi bekliyorsunuz?', 'What do you hope to learn?') }),
      consent,
    ],
  },
  {
    id: 'competition', builtin: true, icon: 'trophy',
    name: L('مشاركة في مسابقة', 'Yarışma başvurusu', 'Competition entry'),
    description: L('فئة المشاركة ورفع الأعمال وإقرار الحقوق', 'Kategori, eser yükleme ve hak beyanı', 'Category, work upload and rights statement'),
    settings: { one_per_email: true, ref_prefix: 'CMP', show_progress: true },
    fields: [
      name, email, phone, nationality,
      F('category', 'select', {
        label: L('فئة المسابقة', 'Yarışma kategorisi', 'Category'), required: true,
        options: [O('poem', 'الشعر', 'Şiir', 'Poetry'), O('story', 'القصة القصيرة', 'Öykü', 'Short story'), O('photo', 'التصوير الفوتوغرافي', 'Fotoğraf', 'Photography'), O('callig', 'الخط العربي', 'Hat sanatı', 'Calligraphy'), O('paint', 'الرسم', 'Resim', 'Painting')],
      }),
      F('work_title', 'text', { label: L('عنوان العمل', 'Eserin adı', 'Title of the work'), required: true }),
      F('work_desc', 'textarea', { label: L('وصف العمل', 'Eserin açıklaması', 'Description of the work'), maxLength: 1500 }),
      F('work_files', 'file', { label: L('ملفات العمل', 'Eser dosyaları', 'Work files'), required: true, maxFiles: 3, maxSizeMb: 10, accept: 'image/*,.pdf,.doc,.docx' }),
      F('rights', 'consent', { content: L('أقرّ بأن العمل من إنتاجي الخاص، وأسمح للاتحاد بعرضه ونشره مع ذكر اسمي.', 'Eserin bana ait olduğunu beyan eder, adımın belirtilmesi koşuluyla Birliğin sergilemesine ve yayımlamasına izin veririm.', 'I confirm the work is my own and allow the Union to exhibit and publish it with credit.') }),
    ],
  },
  {
    id: 'trip', builtin: true, icon: 'bus',
    name: L('رحلة ثقافية', 'Kültür gezisi', 'Cultural trip'),
    description: L('بيانات الهوية وجهة الطوارئ والاحتياجات الخاصة والتوقيع', 'Kimlik, acil durum kişisi, özel ihtiyaçlar ve imza', 'ID, emergency contact, special needs and signature'),
    settings: { show_capacity: true, waitlist: true, one_per_email: true, ref_prefix: 'TRP', show_progress: true },
    fields: [
      name, email, phone,
      F('idno', 'text', { label: L('رقم الهوية / جواز السفر', 'Kimlik / Pasaport no', 'ID / Passport number'), required: true, width: 'half', pattern: '[A-Za-z0-9]{5,20}', patternMessage: L('أدخل من 5 إلى 20 حرفًا أو رقمًا', '5–20 harf veya rakam girin', 'Enter 5–20 letters or digits') }),
      F('birth', 'date', { label: L('تاريخ الميلاد', 'Doğum tarihi', 'Date of birth'), required: true, width: 'half' }),
      F('pb1', 'pagebreak'),
      F('h_em', 'heading', { label: L('جهة اتصال للطوارئ', 'Acil durum iletişim', 'Emergency contact') }),
      F('em_name', 'text', { label: L('الاسم', 'Ad Soyad', 'Name'), required: true, width: 'half' }),
      F('em_phone', 'phone', { label: L('الهاتف', 'Telefon', 'Phone'), required: true, width: 'half' }),
      F('diet', 'yesno', { label: L('هل لديك قيود غذائية أو حالة صحية؟', 'Beslenme kısıtınız veya sağlık durumunuz var mı?', 'Any dietary restrictions or health conditions?'), required: true }),
      F('diet_details', 'textarea', { label: L('يرجى التوضيح', 'Lütfen açıklayın', 'Please explain'), required: true, condition: { field: 'diet', op: 'eq', value: 'yes' } }),
      F('sign', 'signature', { required: true, help: L('وقّع بإصبعك أو بالفأرة', 'Parmağınızla veya fareyle imzalayın', 'Sign with your finger or mouse') }),
      consent,
    ],
  },
  {
    id: 'feedback', builtin: true, icon: 'message-square-heart',
    name: L('استبيان رأي', 'Memnuniyet anketi', 'Feedback survey'),
    description: L('تقييم بالنجوم ومقياس ومصفوفة وأسئلة مفتوحة', 'Yıldız puanı, ölçek, matris ve açık uçlu sorular', 'Star rating, scale, matrix and open questions'),
    settings: { ref_prefix: 'FDB' },
    fields: [
      F('overall', 'rating', { label: L('تقييمك العام للفعالية', 'Etkinliğe genel puanınız', 'Overall rating of the event'), required: true }),
      F('nps', 'scale', { label: L('ما احتمال أن توصي بفعالياتنا لصديق؟', 'Etkinliklerimizi bir arkadaşınıza önerme olasılığınız?', 'How likely are you to recommend us to a friend?'), scaleMin: 0, scaleMax: 10, minLabel: L('مستبعد', 'Hiç olası değil', 'Not likely'), maxLabel: L('مؤكد', 'Kesinlikle', 'Very likely') }),
      F('aspects', 'matrix', {
        label: L('قيّم الجوانب التالية', 'Aşağıdaki yönleri değerlendirin', 'Rate the following aspects'),
        rows: [O('org', 'التنظيم', 'Organizasyon', 'Organisation'), O('content', 'المحتوى', 'İçerik', 'Content'), O('venue', 'المكان', 'Mekân', 'Venue'), O('time', 'التوقيت', 'Zamanlama', 'Timing')],
        options: [O('1', 'ضعيف', 'Zayıf', 'Poor'), O('2', 'مقبول', 'Orta', 'Fair'), O('3', 'جيد', 'İyi', 'Good'), O('4', 'ممتاز', 'Mükemmel', 'Excellent')],
      }),
      F('liked', 'textarea', { label: L('ما الذي أعجبك أكثر؟', 'En çok neyi beğendiniz?', 'What did you like most?') }),
      F('improve', 'textarea', { label: L('ما الذي يمكننا تحسينه؟', 'Neyi geliştirebiliriz?', 'What could we improve?') }),
    ],
  },
]
