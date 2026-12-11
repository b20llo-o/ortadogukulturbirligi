import type { SiteSettings } from './types'

/** Fallback content used until/unless admins change it from the dashboard (Settings). */
export const DEFAULT_SETTINGS: SiteSettings = {
  general: {
    site_name: { ar: 'اتحاد ثقافة الشرق الأوسط', tr: 'Orta Doğu Kültür Birliği', en: 'Middle East Culture Union' },
    tagline: {
      ar: 'جسرٌ ثقافي يجمع شعوب المنطقة عبر الفنون والمعرفة والحوار',
      tr: 'Bölge halklarını sanat, bilgi ve diyalogla buluşturan kültürel bir köprü',
      en: 'A cultural bridge uniting the peoples of the region through art, knowledge and dialogue',
    },
    email: 'info@ortadogukultur.org',
    phone: '+90 500 000 00 00',
    address: { ar: 'إسطنبول، تركيا', tr: 'İstanbul, Türkiye', en: 'Istanbul, Türkiye' },
    map_url: '',
    socials: { instagram: '', x: '', facebook: '', youtube: '', linkedin: '', telegram: '', whatsapp: '' },
  },
  hero: {
    eyebrow: { ar: 'معًا نصنع المشهد الثقافي', tr: 'Kültürel sahneyi birlikte inşa ediyoruz', en: 'Shaping the cultural scene together' },
    title: { ar: 'ثقافة واحدة،', tr: 'Tek kültür,', en: 'One culture,' },
    highlight: { ar: 'وألف حكاية', tr: 'bin hikâye', en: 'a thousand stories' },
    subtitle: {
      ar: 'اتحاد ثقافة الشرق الأوسط منصةٌ تجمع الطلاب والمبدعين والمثقفين من مختلف بلدان المنطقة، لنحتفي بتراثنا المشترك ونبني جسور التعارف والتعاون.',
      tr: 'Orta Doğu Kültür Birliği; bölgenin farklı ülkelerinden öğrencileri, sanatçıları ve aydınları bir araya getirerek ortak mirasımızı kutlayan ve tanışma ile iş birliği köprüleri kuran bir platformdur.',
      en: 'The Middle East Culture Union brings together students, creators and thinkers from across the region to celebrate our shared heritage and build bridges of friendship and collaboration.',
    },
    cta_primary: { ar: 'استكشف الفعاليات', tr: 'Etkinlikleri keşfet', en: 'Explore events' },
    cta_secondary: { ar: 'تعرّف علينا', tr: 'Bizi tanıyın', en: 'About us' },
  },
  about: {
    intro: {
      ar: 'تأسس اتحاد ثقافة الشرق الأوسط ليكون بيتًا جامعًا لكل من يحمل شغف الثقافة والفن والمعرفة من أبناء المنطقة، ومساحةً للحوار البنّاء بين الثقافات العربية والتركية والكردية والفارسية وغيرها.',
      tr: 'Orta Doğu Kültür Birliği; kültür, sanat ve bilgi tutkusu taşıyan bölge insanları için ortak bir yuva ve Arap, Türk, Kürt, Fars ve diğer kültürler arasında yapıcı bir diyalog alanı olmak üzere kuruldu.',
      en: 'The Middle East Culture Union was founded as a common home for everyone in the region who carries a passion for culture, art and knowledge — and as a space for constructive dialogue between Arab, Turkish, Kurdish, Persian and other cultures.',
    },
    vision: {
      ar: 'أن نكون المنصة الثقافية الرائدة التي تعكس غنى الشرق الأوسط وتنوعه، وتلهم جيلًا جديدًا من صنّاع الثقافة.',
      tr: 'Orta Doğu’nun zenginliğini ve çeşitliliğini yansıtan, yeni nesil kültür üreticilerine ilham veren öncü kültür platformu olmak.',
      en: 'To be the leading cultural platform reflecting the richness and diversity of the Middle East, inspiring a new generation of culture makers.',
    },
    mission: {
      ar: 'تنظيم فعاليات وأنشطة ثقافية وفنية وعلمية نوعية، ودعم المواهب الشابة، وتعزيز التواصل بين الطلاب والمجتمعات من مختلف بلدان المنطقة.',
      tr: 'Nitelikli kültürel, sanatsal ve bilimsel etkinlikler düzenlemek, genç yetenekleri desteklemek ve bölge ülkelerinden öğrenciler ile topluluklar arasındaki iletişimi güçlendirmek.',
      en: 'To organise high-quality cultural, artistic and academic events, support young talent, and strengthen connections between students and communities across the region.',
    },
    story: {
      ar: '<p>بدأت فكرة الاتحاد من لقاءات صغيرة بين طلاب من بلدان مختلفة، جمعهم حب الأدب والموسيقى والحوار. ومع كل لقاء كبرت الفكرة حتى أصبحت مؤسسة تضم مئات الأعضاء والمتطوعين.</p><p>اليوم ننظم الأمسيات الأدبية والمعارض الفنية والملتقيات العلمية ورحلات التعرف على التراث، ونفتح أبوابنا لكل من يؤمن بأن الثقافة جسرٌ لا جدار.</p>',
      tr: '<p>Birliğin fikri; edebiyat, müzik ve diyalog sevgisiyle bir araya gelen farklı ülkelerden öğrencilerin küçük buluşmalarıyla başladı. Her buluşmayla büyüyen fikir, bugün yüzlerce üye ve gönüllüyü kapsayan bir kuruma dönüştü.</p><p>Bugün edebiyat akşamları, sanat sergileri, bilimsel buluşmalar ve miras gezileri düzenliyor; kültürün duvar değil köprü olduğuna inanan herkese kapımızı açıyoruz.</p>',
      en: '<p>The Union began as small gatherings of students from different countries who shared a love of literature, music and conversation. With every meeting the idea grew, until it became an organisation of hundreds of members and volunteers.</p><p>Today we host literary evenings, art exhibitions, academic forums and heritage trips — and we open our doors to everyone who believes culture is a bridge, not a wall.</p>',
    },
    values: [
      { icon: 'handshake', title: { ar: 'الحوار', tr: 'Diyalog', en: 'Dialogue' }, text: { ar: 'نؤمن بأن الاختلاف ثراء، وبأن الحوار طريق الفهم المشترك.', tr: 'Farklılığın zenginlik, diyaloğun ortak anlayışın yolu olduğuna inanıyoruz.', en: 'We believe difference is richness and dialogue is the path to shared understanding.' } },
      { icon: 'palette', title: { ar: 'الإبداع', tr: 'Yaratıcılık', en: 'Creativity' }, text: { ar: 'ندعم المواهب ونمنحها مساحة لتتألق وتصل إلى جمهورها.', tr: 'Yetenekleri destekliyor, parlamaları ve kitlelerine ulaşmaları için alan açıyoruz.', en: 'We nurture talent and give it room to shine and reach its audience.' } },
      { icon: 'landmark', title: { ar: 'الأصالة', tr: 'Özgünlük', en: 'Heritage' }, text: { ar: 'نحافظ على تراث المنطقة ونقدمه بروح معاصرة.', tr: 'Bölgenin mirasını koruyor ve çağdaş bir ruhla sunuyoruz.', en: 'We preserve the region’s heritage and present it with a contemporary spirit.' } },
      { icon: 'users', title: { ar: 'المجتمع', tr: 'Topluluk', en: 'Community' }, text: { ar: 'نبني شبكة من الأصدقاء والمتطوعين تمتد عبر الحدود.', tr: 'Sınırların ötesine uzanan bir dost ve gönüllü ağı kuruyoruz.', en: 'We build a network of friends and volunteers that reaches across borders.' } },
    ],
  },
  stats: [
    { value: 120, suffix: '+', icon: 'calendar', label: { ar: 'فعالية ونشاط', tr: 'Etkinlik ve faaliyet', en: 'Events & activities' } },
    { value: 3500, suffix: '+', icon: 'users', label: { ar: 'مشارك ومشاركة', tr: 'Katılımcı', en: 'Participants' } },
    { value: 18, suffix: '', icon: 'globe', label: { ar: 'جنسية مختلفة', tr: 'Farklı milliyet', en: 'Nationalities' } },
    { value: 250, suffix: '+', icon: 'heart', label: { ar: 'متطوع ومتطوعة', tr: 'Gönüllü', en: 'Volunteers' } },
  ],
  announcement: {
    enabled: true,
    text: {
      ar: 'التسجيل مفتوح الآن لمهرجان الثقافات السنوي — سارع بحجز مقعدك!',
      tr: 'Yıllık Kültürler Festivali için kayıtlar açıldı — yerinizi hemen ayırtın!',
      en: 'Registration is now open for the annual Festival of Cultures — book your seat!',
    },
    url: '/events',
  },
}
