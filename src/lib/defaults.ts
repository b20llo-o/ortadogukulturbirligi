import type { SiteSettings, ValueItem } from './types'

const v = (icon: string, ar: string, tr: string, en: string): ValueItem => ({ icon, title: { ar, tr, en }, text: {} })

/**
 * Fallback content used until/unless admins change it from the dashboard (Settings).
 * The texts are drawn from the Union's bylaws (النظام الداخلي).
 */
export const DEFAULT_SETTINGS: SiteSettings = {
  general: {
    site_name: { ar: 'اتحاد ثقافة الشرق الأوسط', tr: 'Orta Doğu Kültür Birliği', en: 'Middle East Culture Union' },
    tagline: {
      ar: 'مساحة طلابية تجمع كل أطياف الشرق الأوسط في جامعة حرّان',
      tr: 'Harran Üniversitesi’nde Orta Doğu’nun tüm renklerini buluşturan öğrenci topluluğu',
      en: 'A student community bringing together the whole Middle East at Harran University',
    },
    email: '',
    phone: '',
    address: { ar: 'جامعة حرّان، شانلي أورفا، تركيا', tr: 'Harran Üniversitesi, Şanlıurfa, Türkiye', en: 'Harran University, Şanlıurfa, Türkiye' },
    map_url: '',
    socials: { instagram: 'https://www.instagram.com/o.d.k.b.hru/', x: '', facebook: '', youtube: '', linkedin: '', telegram: '', whatsapp: '' },
  },
  hero: {
    eyebrow: { ar: 'كيان طلابي تطوعي في جامعة حرّان', tr: 'Harran Üniversitesi’nde gönüllü bir öğrenci topluluğu', en: 'A volunteer student body at Harran University' },
    title: { ar: 'أقرب لبعضنا،', tr: 'Birbirimize daha yakın,', en: 'Closer to each other,' },
    highlight: { ar: 'وسندٌ لبعضنا', tr: 'birbirimize destek', en: 'there for each other' },
    subtitle: {
      ar: 'مساحة طلابية تجمع كل أطياف الشرق الأوسط، لنخلق بيئة مريحة وودّية تساعد الطلاب على التكيّف والتطوّر، ونكون عونًا لكل طالب يحتاج إلى دعم أو إرشاد.',
      tr: 'Orta Doğu’nun tüm renklerini bir araya getiren bir öğrenci alanı: öğrencilerin uyum sağlamasına ve gelişmesine yardımcı olan rahat ve samimi bir ortam yaratıyor, desteğe ya da rehberliğe ihtiyaç duyan her öğrencinin yanında oluyoruz.',
      en: 'A student space for every community of the Middle East — creating a warm, friendly environment that helps students settle in and grow, and standing by every student who needs support or guidance.',
    },
    cta_primary: { ar: 'استكشف الفعاليات', tr: 'Etkinlikleri keşfet', en: 'Explore events' },
    cta_secondary: { ar: 'تعرّف علينا', tr: 'Bizi tanıyın', en: 'About us' },
  },
  about: {
    intro: {
      ar: 'اتحاد ثقافة الشرق الأوسط كيان طلابي تطوعي رائد في جامعة حرّان، يهدف إلى إيجاد بيئة أكاديمية واجتماعية متكاملة تجمع الطلبة من مختلف الخلفيات الثقافية المرتبطة بمنطقة الشرق الأوسط.',
      tr: 'Orta Doğu Kültür Birliği, Harran Üniversitesi’nde öncü bir gönüllü öğrenci topluluğudur; Orta Doğu ile bağı olan farklı kültürel geçmişlerden öğrencileri bir araya getiren bütüncül bir akademik ve sosyal ortam oluşturmayı amaçlar.',
      en: 'The Middle East Culture Union is a leading volunteer student body at Harran University, working to build a complete academic and social environment for students from the many cultural backgrounds connected to the Middle East.',
    },
    vision: {
      ar: 'أن تكون الجامعة بيتًا يجمع طلابًا من مختلف الدول والثقافات، وأن نكون جزءًا فعّالًا في المجتمع الجامعي يبني جسور الصداقة والتفاهم مع زملائنا من مختلف الجنسيات والانتماءات.',
      tr: 'Üniversitenin farklı ülke ve kültürlerden öğrencileri bir araya getiren bir yuva olması; farklı milliyet ve aidiyetlerden arkadaşlarımızla dostluk ve anlayış köprüleri kuran, üniversite topluluğunun etkin bir parçası olmak.',
      en: 'A university that feels like home to students from every country and culture — and a Union that is an active part of campus life, building bridges of friendship and understanding with classmates of every nationality and background.',
    },
    mission: {
      ar: 'تمثيل قضايا الطلاب وحقوقهم أمام الجهات الرسمية والخاصة بمهنية، مع التركيز على بناء جسور التواصل الثقافي والفكري بين مجتمع الجامعة والمجتمعات الأخرى، وتعزيز دور الطالب كعنصر فاعل ومؤثر في المسيرة التعليمية.',
      tr: 'Öğrencilerin meselelerini ve haklarını resmî ve özel kurumlar nezdinde profesyonelce temsil etmek; üniversite topluluğu ile diğer topluluklar arasında kültürel ve düşünsel iletişim köprüleri kurmak ve öğrencinin eğitim sürecindeki etkin rolünü güçlendirmek.',
      en: 'To represent students’ concerns and rights professionally before official and private bodies, to build bridges of cultural and intellectual exchange between the university and other communities, and to strengthen the student’s role as an active, influential part of their education.',
    },
    story: {
      ar: '<p>اتحاد ثقافة الشرق الأوسط في جامعة حرّان هو مساحة طلابية تجمع كل أطياف الشرق الأوسط لنكون أقرب لبعض وندعم بعضنا البعض في الحياة الجامعية والدراسية. هدفنا أن نخلق بيئة مريحة وودّية تساعد الطلاب على التكيّف والتطوّر، وأن نكون عونًا لكل طالب يحتاج إلى دعم أو إرشاد.</p><p>نحن نؤمن أن الجامعة بيت يجمع طلابًا من مختلف الدول والثقافات، ولذلك نحرص على التعاون والانفتاح مع الجميع، وبناء جسور صداقة وتفاهم مع زملائنا من مختلف الجنسيات والانتماءات.</p><p>اتحادنا ليس فقط كيانًا لنشر الثقافات المختلفة، بل أيضًا ليكون جزءًا فعّالًا في المجتمع الجامعي من خلال الأنشطة والمبادرات والتعاون مع باقي الاتحادات والطلاب، لنصنع معًا تجربة جامعية أفضل للجميع.</p>',
      tr: '<p>Harran Üniversitesi Orta Doğu Kültür Birliği, Orta Doğu’nun tüm renklerini bir araya getiren bir öğrenci alanıdır; amacımız birbirimize daha yakın olmak ve üniversite ile ders hayatında birbirimize destek olmaktır. Öğrencilerin uyum sağlamasına ve gelişmesine yardımcı olan rahat ve samimi bir ortam yaratmayı, desteğe ya da rehberliğe ihtiyaç duyan her öğrencinin yanında olmayı hedefliyoruz.</p><p>Üniversitenin farklı ülke ve kültürlerden öğrencileri bir araya getiren bir yuva olduğuna inanıyoruz. Bu yüzden herkesle iş birliğine ve açıklığa önem veriyor, farklı milliyet ve aidiyetlerden arkadaşlarımızla dostluk ve anlayış köprüleri kuruyoruz.</p><p>Birliğimiz yalnızca farklı kültürleri tanıtan bir yapı değil; etkinlikler, girişimler ve diğer topluluklar ve öğrencilerle iş birliği aracılığıyla üniversite topluluğunun etkin bir parçası olmayı ve hep birlikte herkes için daha iyi bir üniversite deneyimi oluşturmayı amaçlıyor.</p>',
      en: '<p>The Middle East Culture Union at Harran University is a student space that brings together every community of the Middle East, so that we can be closer to one another and support each other through university life and our studies. Our aim is to create a warm, friendly environment that helps students settle in and grow, and to be there for every student who needs support or guidance.</p><p>We believe the university is a home that brings together students from many countries and cultures. That is why we value cooperation and openness with everyone, and build bridges of friendship and understanding with classmates of every nationality and background.</p><p>Our Union is not only a place to share different cultures — it is also an active part of the university community, through activities, initiatives and cooperation with other unions and students, so that together we can make university a better experience for everyone.</p>',
    },
    goals: [
      { icon: 'landmark', title: { ar: 'الهوية الثقافية', tr: 'Kültürel kimlik', en: 'Cultural identity' }, text: { ar: 'تعزيز الوعي بالهوية الثقافية والحضارية لمنطقة الشرق الأوسط في الأوساط الجامعية.', tr: 'Orta Doğu’nun kültürel ve medeniyet kimliğine dair farkındalığı üniversite ortamında güçlendirmek.', en: 'Raise awareness of the cultural and civilisational identity of the Middle East on campus.' } },
      { icon: 'link', title: { ar: 'حلقة وصل', tr: 'Köprü görevi', en: 'A bridge to the university' }, text: { ar: 'العمل كحلقة وصل فعّالة بين الطلبة وإدارة الجامعة لإيجاد حلول عملية للتحديات الأكاديمية والاجتماعية.', tr: 'Akademik ve sosyal sorunlara pratik çözümler bulmak için öğrenciler ile üniversite yönetimi arasında etkin bir köprü olmak.', en: 'Act as an effective link between students and the university administration to find practical solutions to academic and social challenges.' } },
      { icon: 'users', title: { ar: 'الانسجام وتبادل الخبرات', tr: 'Uyum ve deneyim paylaşımı', en: 'Harmony & shared experience' }, text: { ar: 'تعزيز الانسجام والتواصل بين الطلبة، وخلق مساحة لتبادل الخبرات والأفكار، ورفع المستوى الثقافي والعلمي للطلبة.', tr: 'Öğrenciler arasında uyumu ve iletişimi güçlendirmek, deneyim ve fikir alışverişi için alan açmak, öğrencilerin kültürel ve bilimsel düzeyini yükseltmek.', en: 'Strengthen harmony and communication among students, create space to exchange experience and ideas, and raise students’ cultural and academic level.' } },
      { icon: 'megaphone', title: { ar: 'صوت الطالب', tr: 'Öğrencinin sesi', en: 'The student’s voice' }, text: { ar: 'نقل سردية واقع الطالب وتعزيز حضورها في المجالين الأكاديمي والمجتمعي.', tr: 'Öğrencinin gerçekliğini anlatmak ve bu anlatının akademik ve toplumsal alandaki yerini güçlendirmek.', en: 'Tell the story of students’ real lives and give it a stronger presence in academic and community spaces.' } },
      { icon: 'smile', title: { ar: 'أجواء من المرح', tr: 'Keyifli bir ortam', en: 'Room for fun' }, text: { ar: 'الترفيه عن الطلاب وإضفاء أجواء من المرح على الحياة الدراسية.', tr: 'Öğrencilere eğlence sunmak ve ders hayatına keyif katmak.', en: 'Give students a break and bring a spirit of fun to student life.' } },
      { icon: 'lightbulb', title: { ar: 'تنمية المهارات', tr: 'Beceri gelişimi', en: 'Growing skills' }, text: { ar: 'إتاحة الفرصة لاكتشاف الخبرات والمهارات التقنية والحياتية وتنميتها.', tr: 'Teknik ve yaşam becerilerini keşfetme ve geliştirme fırsatı sunmak.', en: 'Offer opportunities to discover and develop technical and life skills.' } },
      { icon: 'handshake', title: { ar: 'شراكات هادفة', tr: 'Anlamlı iş birlikleri', en: 'Meaningful partnerships' }, text: { ar: 'التعاون مع الجهات والمؤسسات والمبادرات التعليمية والخدمية بما يفيد مصلحة الطلبة.', tr: 'Öğrencilerin yararına eğitim ve hizmet kurumları, kuruluşlar ve girişimlerle iş birliği yapmak.', en: 'Work with educational and service organisations and initiatives for the benefit of students.' } },
    ],
    values: [
      v('hand-heart', 'الاحترام', 'Saygı', 'Respect'),
      v('handshake', 'التعاون', 'İş birliği', 'Cooperation'),
      v('sparkles', 'التشجيع', 'Teşvik', 'Encouragement'),
      v('shield-check', 'الثقة', 'Güven', 'Trust'),
      v('gem', 'الأمانة', 'Emanete sadakat', 'Trustworthiness'),
      v('target', 'المسؤولية', 'Sorumluluk', 'Responsibility'),
      v('clock', 'الانتظام', 'Düzenlilik', 'Discipline'),
      v('repeat', 'الاستمرارية', 'Süreklilik', 'Continuity'),
      v('users', 'التشاركية', 'Katılımcılık', 'Participation'),
      v('scale', 'المساءلة', 'Hesap verebilirlik', 'Accountability'),
      v('ear', 'التفهّم', 'Anlayış', 'Understanding'),
      v('badge-check', 'الصدق', 'Dürüstlük', 'Honesty'),
      v('heart', 'الإخلاص', 'İhlas', 'Sincerity'),
      v('briefcase', 'العمل بمهنية', 'Profesyonellik', 'Professionalism'),
      v('book', 'التعلّم', 'Öğrenme', 'Learning'),
      v('trending-up', 'التطوير', 'Gelişim', 'Development'),
      v('moon', 'الالتزام بالأخلاق الإسلامية', 'İslami ahlaka bağlılık', 'Commitment to Islamic ethics'),
    ],
  },
  stats: [
    { value: 5, suffix: '', icon: 'landmark', label: { ar: 'أعضاء في مجلس الإدارة', tr: 'Yönetim kurulu üyesi', en: 'Board members' } },
    { value: 6, suffix: '', icon: 'briefcase', label: { ar: 'مكاتب ومسؤوليات تنفيذية', tr: 'Yürütme ofisi ve görev alanı', en: 'Executive offices' } },
    { value: 7, suffix: '', icon: 'target', label: { ar: 'أهداف استراتيجية', tr: 'Stratejik hedef', en: 'Strategic goals' } },
    { value: 17, suffix: '', icon: 'heart', label: { ar: 'قيمة نلتزم بها', tr: 'Bağlı olduğumuz değer', en: 'Values we live by' } },
  ],
  announcement: {
    enabled: true,
    text: {
      ar: 'باب الانتساب إلى الاتحاد مفتوح الآن لطلاب جامعة حرّان — قدّم طلبك!',
      tr: 'Birliğe üyelik başvuruları Harran Üniversitesi öğrencilerine açıldı — hemen başvurun!',
      en: 'Membership is now open to Harran University students — apply today!',
    },
    url: '/f/membership',
  },
}
