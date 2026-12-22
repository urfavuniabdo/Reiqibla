import type { Product } from '../types/store';

/**
 * Brand-new conceptual, architectural, and macro visual world for Turn 2.
 * All Turn 1 product photos and studio images are intentionally replaced.
 */
export const CONCEPT_MEDIA = {
  heroMonolith: '/src/assets/images/concept_hero_monolith_1797930258001.jpg',
  qwatchArchitectural: '/src/assets/images/concept_qwatch_architectural_1797930258088.jpg',
  zikrMacroGold: '/src/assets/images/concept_zikr_macro_gold_1797930259598.jpg',
  sanctuaryLight: '/src/assets/images/concept_sanctuary_light_1797930260418.jpg',
  ecosystemWaves: '/src/assets/images/concept_ecosystem_waves_1797930260976.jpg',
  duoSculpture: '/src/assets/images/concept_duo_sculpture_1797930259686.jpg',
  // Turn 3 bespoke product-page chapter visuals (zero text, zero repeated shots)
  ringWaterDroplets: '/src/assets/images/prod_ring_water_droplets_1797931734649.jpg',
  ringTactileLight: '/src/assets/images/prod_ring_tactile_light_1797931733611.jpg',
  watchAmoledPrism: '/src/assets/images/prod_watch_amoled_prism_1797931734010.jpg',
  watchCompassBrass: '/src/assets/images/prod_watch_compass_brass_1797931736934.jpg',
  watchWellnessPulse: '/src/assets/images/prod_watch_wellness_pulse_1797931735612.jpg',
  accessoryStudioStill: '/src/assets/images/prod_accessory_studio_still_1797931738285.jpg',
  // Distinct collection-level visuals separating Category pages from Product pages
  categoryWatchesGallery: '/src/assets/images/category_watches_gallery_1797935635314.jpg',
  categoryRingsObsidian: '/src/assets/images/category_rings_obsidian_1797935635492.jpg',
} as const;

export const PRODUCTS: Product[] = [
  {
    id: 'zikr-ring-jood-lite',
    slug: 'zikr-ring-jood-lite',
    category: 'zikr-ring',
    featured: true,
    code: '01 · Zikr Ring Jood Lite',
    storyRoute: { name: 'zikr-ring' },
    name: {
      ar: 'خاتم جود لايت',
      en: 'Zikr Ring Jood Lite',
    },
    tagline: {
      ar: 'ذكرك في كل لحظة.',
      en: 'Your remembrance, distilled.',
    },
    shortDescription: {
      ar: 'خاتم تسبيح ذكي بشاشة رقمية 0.6 بوصة وتنبيهات مواقيت الصلوات الخمس.',
      en: 'Smart tasbih ring with a 0.6" digital OLED display and five daily prayer reminders.',
    },
    editorialIntro: {
      ar: 'صُمم خاتم جود لايت ليكون امتداداً هادئاً وطبيعياً ليومك. هيكل متوازن، زر لمسي دقيق للتسبيح، وشاشة رقمية واضحة تتكامل مع تطبيق iQibla لتُبقيك قريباً من ذكرك ومواقيت صلاتك أينما كنت.',
      en: 'Engineered to feel like a quiet extension of your daily rhythm. A sculpted housing, a tactile concentric counting button, and a crisp digital display pair effortlessly with the iQibla app to keep every prayer and remembrance close.',
    },
    badge: { ar: 'الأكثر طلباً', en: 'Signature' },
    variants: [
      {
        id: 'camel',
        sku: 'IQB-ZL-CML',
        colorName: { ar: 'جملي', en: 'Camel' },
        colorHex: '#998A77',
        priceEgp: 1200,
        image: CONCEPT_MEDIA.heroMonolith,
        imageStyle: 'editorial',
        tintClass: 'tint-camel',
        availability: 'in-stock',
        ringSizes: [18, 20, 22],
      },
      {
        id: 'obsidian',
        sku: 'IQB-ZL-BLK',
        colorName: { ar: 'أسود', en: 'Obsidian' },
        colorHex: '#191919',
        priceEgp: 1200,
        image: CONCEPT_MEDIA.heroMonolith,
        imageStyle: 'editorial',
        tintClass: 'tint-obsidian',
        availability: 'in-stock',
        ringSizes: [18, 20, 22],
      },
      {
        id: 'olive',
        sku: 'IQB-ZL-OLV',
        colorName: { ar: 'أخضر', en: 'Olive' },
        colorHex: '#272D1C',
        priceEgp: 1200,
        image: CONCEPT_MEDIA.zikrMacroGold,
        imageStyle: 'editorial',
        tintClass: 'tint-olive',
        availability: 'in-stock',
        ringSizes: [18, 20, 22],
      },
      {
        id: 'burgundy',
        sku: 'IQB-ZL-BRG',
        colorName: { ar: 'أحمر', en: 'Burgundy' },
        colorHex: '#431D1D',
        priceEgp: 1200,
        image: CONCEPT_MEDIA.zikrMacroGold,
        imageStyle: 'editorial',
        tintClass: 'tint-burgundy',
        availability: 'low-stock',
        ringSizes: [18, 20, 22],
      },
    ],
    gallery: [
      {
        src: CONCEPT_MEDIA.heroMonolith,
        alt: { ar: 'تكوين معدني داكن يستحضر تصميم خاتم جود لايت', en: 'Sculptural obsidian and gold ring study' },
        style: 'editorial',
      },
      {
        src: CONCEPT_MEDIA.zikrMacroGold,
        alt: { ar: 'تفصيل ماكرو لمعدن مطفي ولمسة ذهبية مصقولة', en: 'Macro seam of matte dark titanium and brushed gold' },
        style: 'editorial',
      },
      {
        src: CONCEPT_MEDIA.sanctuaryLight,
        alt: { ar: 'مساحة معمارية هادئة يغمرها الضوء الذهبي', en: 'Minimal architectural sanctuary bathed in golden light' },
        style: 'editorial',
      },
    ],
    highlights: [
      { label: { ar: 'الشاشة', en: 'Display' }, value: { ar: '0.6 بوصة رقمية', en: '0.6" OLED Digital' } },
      { label: { ar: 'البطارية', en: 'Battery Life' }, value: { ar: 'حتى يومين', en: 'Up to 2 days' } },
      { label: { ar: 'التنبيهات', en: 'Reminders' }, value: { ar: '5 صلوات يومياً', en: '5 daily prayers' } },
      { label: { ar: 'المتانة', en: 'Protection' }, value: { ar: 'مقاوم للماء والغبار', en: 'Water & dust resistant' } },
    ],
    featureStories: [
      {
        id: 'ring-counter',
        kicker: { ar: 'عدّاد تسبيح ذكي', en: 'Precision Counting' },
        title: {
          ar: 'لمسة واحدة، حضور كامل.',
          en: 'A quiet click. Complete focus.',
        },
        description: {
          ar: 'زر التسبيح المدمج مصمم لاستجابة واضحة ومريحة تتيح لك عدّ الأذكار دون الحاجة للنظر إلى الشاشة، مع عرض فوري للأرقام على شاشة OLED الساطعة.',
          en: 'The recessed concentric button responds with calm tactile precision so you can keep count naturally without looking down. Numbers stay crisp on the integrated 0.6" OLED screen.',
        },
        image: CONCEPT_MEDIA.zikrMacroGold,
        imageStyle: 'editorial',
        tone: 'dark',
      },
      {
        id: 'ring-lifestyle',
        kicker: { ar: 'مصمم لليوم بأكمله', en: 'Everyday Poise' },
        title: {
          ar: 'رفيق خفيف لا يفرض حضوره.',
          en: 'Subtle enough for every moment.',
        },
        description: {
          ar: 'يتحمل تفاصيل يومك بفضل مقاومته للماء والغبار وبطاريته التي تدوم حتى يومين، ويُذكِّرك بهدوء بمواقيت الصلوات الخمس وأهداف التسبيح اليومية.',
          en: 'Built for everyday wear with water and dust resistance and up to two days of battery life. Gentle reminders keep your five daily prayers and tasbih goals seamlessly aligned.',
        },
        image: CONCEPT_MEDIA.sanctuaryLight,
        imageStyle: 'editorial',
        tone: 'dark',
      },
    ],
    specs: [
      { label: { ar: 'الموديل', en: 'Model' }, value: { ar: 'Zikr Ring Jood Lite', en: 'Zikr Ring Jood Lite' } },
      { label: { ar: 'الشاشة', en: 'Display' }, value: { ar: 'شاشة رقمية OLED مقاس 0.6 بوصة', en: '0.6" OLED digital display' } },
      { label: { ar: 'العدّاد', en: 'Counter' }, value: { ar: 'عدّاد تسبيح ذكي بزر لمسي مدمج', en: 'Smart tasbih counter with tactile button' } },
      { label: { ar: 'التنبيهات', en: 'Reminders' }, value: { ar: 'تذكيرات مواقيت الصلوات الخمس + التسبيح', en: '5 daily prayer times & tasbih reminders' } },
      { label: { ar: 'عمر البطارية', en: 'Battery' }, value: { ar: 'تدوم حتى يومين (حسب الاستخدام)', en: 'Up to 2 days (usage dependent)' } },
      { label: { ar: 'المقاومة', en: 'Durability' }, value: { ar: 'مقاوم للماء والغبار', en: 'Water and dust resistant' } },
      { label: { ar: 'الاتصال', en: 'App Sync' }, value: { ar: 'متوافق مع تطبيق iQibla', en: 'Compatible with iQibla companion app' } },
      { label: { ar: 'الضمان', en: 'Warranty' }, value: { ar: 'ضمان على القطعة نفسها (لا يشمل الفقد)', en: 'Hardware warranty (excludes loss)' } },
    ],
    specGroups: [
      {
        id: 'ring-design',
        icon: 'layers',
        title: { ar: 'التصميم والمقاسات', en: 'Design & Fit' },
        items: [
          { label: { ar: 'الموديل', en: 'Model' }, value: { ar: 'Zikr Ring Jood Lite', en: 'Zikr Ring Jood Lite' } },
          { label: { ar: 'التشطيبات المتاحة', en: 'Finishes' }, value: { ar: 'جملي، أسود، أخضر، أحمر', en: 'Camel, Obsidian, Olive, Burgundy' } },
          { label: { ar: 'المقاسات', en: 'Ring Sizes' }, value: { ar: '18 / 20 / 22 ملم', en: '18 / 20 / 22 mm' } },
        ],
      },
      {
        id: 'ring-display',
        icon: 'monitor',
        title: { ar: 'الشاشة والتحكم', en: 'Display & Control' },
        items: [
          { label: { ar: 'الشاشة', en: 'Display' }, value: { ar: 'شاشة رقمية OLED مقاس 0.6 بوصة', en: '0.6" OLED digital display' } },
          { label: { ar: 'التحكم', en: 'Control' }, value: { ar: 'عدّاد تسبيح ذكي بزر لمسي مدمج', en: 'Integrated tactile tasbih button' } },
        ],
      },
      {
        id: 'ring-faith',
        icon: 'compass',
        title: { ar: 'الذكر والتنبيهات', en: 'Faith Features' },
        items: [
          { label: { ar: 'تنبيهات الصلاة', en: 'Prayer Reminders' }, value: { ar: 'مواقيت الصلوات الخمس يومياً', en: '5 daily prayer time alerts' } },
          { label: { ar: 'التسبيح', en: 'Tasbih Tracking' }, value: { ar: 'عدّ مستقل ومزامنة الأهداف عبر التطبيق', en: 'Standalone counting with app sync' } },
          { label: { ar: 'اتجاه القبلة', en: 'Qibla Direction' }, value: { ar: 'عبر تطبيق iQibla', en: 'Via iQibla companion app' } },
        ],
      },
      {
        id: 'ring-battery',
        icon: 'battery',
        title: { ar: 'البطارية والمتانة', en: 'Battery & Durability' },
        items: [
          { label: { ar: 'عمر البطارية', en: 'Battery Life' }, value: { ar: 'تدوم حتى يومين (حسب الاستخدام)', en: 'Up to 2 days (usage dependent)' } },
          { label: { ar: 'المقاومة', en: 'Protection' }, value: { ar: 'مقاوم للماء والغبار', en: 'Water and dust resistant' } },
        ],
      },
      {
        id: 'ring-sync',
        icon: 'smartphone',
        title: { ar: 'التوافق والضمان', en: 'Connectivity & Warranty' },
        items: [
          { label: { ar: 'التطبيق المرافق', en: 'Companion App' }, value: { ar: 'متوافق مع تطبيق iQibla', en: 'Compatible with iQibla app' } },
          { label: { ar: 'الضمان', en: 'Warranty' }, value: { ar: 'ضمان على القطعة نفسها (لا يشمل الفقد)', en: 'Hardware warranty (excludes loss)' } },
        ],
      },
      {
        id: 'ring-box',
        icon: 'package',
        title: { ar: 'محتويات العلبة', en: 'In the Box' },
        items: [
          { label: { ar: 'الجهاز', en: 'Device' }, value: { ar: 'خاتم Zikr Ring Jood Lite', en: 'Zikr Ring Jood Lite device' } },
          { label: { ar: 'الملحقات', en: 'Included' }, value: { ar: 'كابل الشحن ودليل الاستخدام السريع', en: 'Charging cable & quick start guide' } },
        ],
      },
    ],
    inTheBox: [
      { ar: 'خاتم Zikr Ring Jood Lite', en: 'Zikr Ring Jood Lite device' },
      { ar: 'كابل الشحن المغناطيسي', en: 'Charging cable' },
      { ar: 'دليل الاستخدام السريع', en: 'Quick start guide' },
    ],
    compatibleAccessoryIds: ['iqibla-magnetic-cable', 'zikr-ring-presentation-case'],
    relatedProductIds: ['qwatch-s6-lite', 'complete-faith-duo'],
    faqs: [
      {
        question: { ar: 'كيف أختار المقاس المناسب؟', en: 'How do I select the right ring size?' },
        answer: {
          ar: 'يتوفر الخاتم بمقاسات 18 و20 و22 ملم. يمكنك قياس محيط الإصبع باستخدام خيط رفيع ثم مقارنته بالقطر الداخلي المريح لك.',
          en: 'The ring is available in 18, 20, and 22 mm inner diameter options. Measure your preferred finger circumference with a strip of paper to pick the closest comfortable fit.',
        },
      },
      {
        question: { ar: 'هل يعمل الخاتم بدون الهاتف؟', en: 'Does the ring work without my phone nearby?' },
        answer: {
          ar: 'نعم، يعمل عدّاد التسبيح والشاشة الرقمية بشكل مستقل تماماً، وتُزامن بياناتك مع تطبيق iQibla عند الاتصال.',
          en: 'Yes. Counting and the OLED display work completely independently; counts and prayer schedules sync whenever you connect to the iQibla app.',
        },
      },
      {
        question: { ar: 'ماذا يشمل الضمان؟', en: 'What does the warranty cover?' },
        answer: {
          ar: 'الضمان يغطي عيوب الصناعة في القطعة نفسها، ولا يشمل الفقد أو سوء الاستخدام.',
          en: 'Warranty covers manufacturing defects on the device itself and does not cover loss or physical misuse.',
        },
      },
    ],
    comparisonData: {
      display: { ar: '0.6 بوصة OLED رقمية', en: '0.6" OLED Digital' },
      battery: { ar: 'حتى يومين', en: 'Up to 2 days' },
      prayerReminders: { ar: 'نعم — الصلوات الخمس', en: 'Yes — 5 daily prayers' },
      qiblaCompass: { ar: 'عبر تطبيق iQibla', en: 'Via iQibla App' },
      tasbihCounter: { ar: 'مدمج — زر لمسي مباشر', en: 'Built-in tactile button' },
      healthTracking: { ar: 'غير متوفر', en: 'Not included' },
      waterResistance: { ar: 'مقاوم للماء والغبار', en: 'Water & dust resistant' },
      companionApp: { ar: 'تطبيق iQibla', en: 'iQibla App' },
      idealFor: { ar: 'التسبيح اليومي الهادئ وخفة الارتداء', en: 'Dedicated daily tasbih and featherlight wear' },
    },
  },
  {
    id: 'qwatch-s6-lite',
    slug: 'qwatch-s6-lite',
    category: 'qwatch',
    featured: true,
    code: '02 · Qwatch S6 Lite',
    storyRoute: { name: 'qwatch' },
    name: {
      ar: 'ساعة كيو وتش اس 6',
      en: 'Qwatch S6 Lite',
    },
    tagline: {
      ar: 'وقتك. إيمانك. قبلتك.',
      en: 'Your time. Your faith. Your Qibla.',
    },
    shortDescription: {
      ar: 'ساعة ذكية بشاشة AMOLED مقاس 1.78 بوصة، بوصلة قبلة، تذكيرات صلاة وأذكار، ومتابعة صحية.',
      en: '1.78" AMOLED smartwatch with Qibla compass, prayer and Azkar reminders, and daily health tracking.',
    },
    editorialIntro: {
      ar: 'ساعة تواكب يومك وتُقرّبك من ربك. تجمع كيو وتش اس 6 بين شاشة AMOLED عالية الوضوح، بوصلة دقيقة لاتجاه القبلة، تنبيهات مواقيت الصلوات الخمس، ومراقبة معدل ضربات القلب ومستوى الأكسجين في الدم.',
      en: 'A timepiece built to move through your day with quiet clarity. Qwatch S6 Lite pairs a vibrant 1.78" AMOLED display with a Qibla direction compass, five daily prayer reminders, Azkar alerts, and continuous heart rate and SpO2 monitoring.',
    },
    badge: { ar: 'إصدار متميز', en: 'Flagship Watch' },
    variants: [
      {
        id: 'obsidian',
        sku: 'IQB-QS6-BLK',
        colorName: { ar: 'أسود', en: 'Obsidian' },
        colorHex: '#484848',
        priceEgp: 1899,
        image: CONCEPT_MEDIA.qwatchArchitectural,
        imageStyle: 'editorial',
        tintClass: 'tint-obsidian',
        availability: 'in-stock',
      },
      {
        id: 'grey',
        sku: 'IQB-QS6-GRY',
        colorName: { ar: 'رمادي', en: 'Grey' },
        colorHex: '#97948C',
        priceEgp: 1899,
        image: CONCEPT_MEDIA.qwatchArchitectural,
        imageStyle: 'editorial',
        tintClass: 'tint-grey',
        availability: 'in-stock',
      },
      {
        id: 'pink',
        sku: 'IQB-QS6-PNK',
        colorName: { ar: 'وردي', en: 'Pink' },
        colorHex: '#D6C7BB',
        priceEgp: 1899,
        image: CONCEPT_MEDIA.qwatchArchitectural,
        imageStyle: 'editorial',
        tintClass: 'tint-pink',
        availability: 'in-stock',
      },
    ],
    gallery: [
      {
        src: CONCEPT_MEDIA.qwatchArchitectural,
        alt: { ar: 'تكوين معماري من الزجاج المدخن وحواف ذهبية على حجر جيري', en: 'Architectural smoked glass prism over sunlit alabaster' },
        style: 'editorial',
      },
      {
        src: CONCEPT_MEDIA.ecosystemWaves,
        alt: { ar: 'حلقات نحاسية ذهبية وأقراص زجاجية تعبر عن تناغم المنظومة', en: 'Concentric brushed brass rings and smoked glass discs' },
        style: 'editorial',
      },
      {
        src: CONCEPT_MEDIA.duoSculpture,
        alt: { ar: 'دراسة ضوئية تجمع الدائرة والمنشور الزجاجي', en: 'Chiaroscuro sculpture pairing ring and monolith forms' },
        style: 'editorial',
      },
    ],
    highlights: [
      { label: { ar: 'الشاشة', en: 'Display' }, value: { ar: '1.78 بوصة AMOLED', en: '1.78" AMOLED' } },
      { label: { ar: 'البطارية', en: 'Battery Life' }, value: { ar: 'حتى 4 أيام', en: 'Up to 4 days' } },
      { label: { ar: 'القبلة والصلاة', en: 'Faith Tools' }, value: { ar: 'بوصلة + 5 صلوات', en: 'Qibla + 5 prayers' } },
      { label: { ar: 'الصحة', en: 'Vitals' }, value: { ar: 'نبض القلب والأكسجين', en: 'Heart rate & SpO2' } },
    ],
    featureStories: [
      {
        id: 'watch-display',
        kicker: { ar: 'وضوح في كل نظرة', en: '1.78" AMOLED Display' },
        title: {
          ar: 'وقت الصلاة واضح، والتفاصيل أنيقة.',
          en: 'Clarity tuned for every hour.',
        },
        description: {
          ar: 'شاشة AMOLED مقاس 1.78 بوصة تمنحك تبايناً عميقاً وقراءة مريحة للوقت المتبقي للصلاة القادمة واتجاه القبلة والأذكار اليومية.',
          en: 'An edge-curved 1.78" AMOLED panel renders deep blacks, the countdown to your next prayer, and daily Azkar reminders with effortless legibility indoors and outdoors.',
        },
        image: CONCEPT_MEDIA.qwatchArchitectural,
        imageStyle: 'editorial',
        tone: 'light',
      },
      {
        id: 'watch-harmony',
        kicker: { ar: 'توازن اليوم والصحة', en: 'Faith Meets Wellness' },
        title: {
          ar: 'متابعة صحية بهدوء دون ضجيج.',
          en: 'Quiet insight into your daily wellbeing.',
        },
        description: {
          ar: 'راقب معدل ضربات القلب ومستوى الأكسجين في الدم إلى جانب تذكيرات الأذكار ومواقيت الصلاة، مع بطارية تصمد حتى 4 أيام متواصلة.',
          en: 'Monitor heart rate and blood oxygen levels alongside Qibla guidance and gentle Azkar cues, supported by up to four days of battery life between charges.',
        },
        image: CONCEPT_MEDIA.ecosystemWaves,
        imageStyle: 'editorial',
        tone: 'light',
      },
    ],
    specs: [
      { label: { ar: 'الموديل', en: 'Model' }, value: { ar: 'Qwatch S6 Lite', en: 'Qwatch S6 Lite' } },
      { label: { ar: 'الشاشة', en: 'Display' }, value: { ar: 'AMOLED مقاس 1.78 بوصة', en: '1.78" AMOLED display' } },
      { label: { ar: 'القبلة', en: 'Qibla' }, value: { ar: 'بوصلة اتجاه القبلة مدمجة', en: 'Built-in Qibla direction compass' } },
      { label: { ar: 'الصلوات والأذكار', en: 'Reminders' }, value: { ar: 'تنبيهات الصلوات الخمس + تذكير بالأذكار', en: '5 daily prayers & Azkar reminders' } },
      { label: { ar: 'الصحة والحيوية', en: 'Health Sensors' }, value: { ar: 'مراقبة معدل ضربات القلب والأكسجين في الدم', en: 'Heart rate & blood oxygen (SpO2)' } },
      { label: { ar: 'عمر البطارية', en: 'Battery' }, value: { ar: 'تدوم حتى 4 أيام', en: 'Up to 4 days' } },
      { label: { ar: 'التحكم', en: 'Control' }, value: { ar: 'شاشة لمس + زر تاج جانبي', en: 'Touch display + side digital crown' } },
      { label: { ar: 'الضمان', en: 'Warranty' }, value: { ar: 'ضمان على القطعة نفسها (لا يشمل الفقد)', en: 'Hardware warranty (excludes loss)' } },
    ],
    specGroups: [
      {
        id: 'watch-design',
        icon: 'layers',
        title: { ar: 'التصميم والتشطيبات', en: 'Design & Finishes' },
        items: [
          { label: { ar: 'الموديل', en: 'Model' }, value: { ar: 'Qwatch S6 Lite', en: 'Qwatch S6 Lite' } },
          { label: { ar: 'الألوان المتاحة', en: 'Finishes' }, value: { ar: 'أسود، رمادي، وردي', en: 'Obsidian, Grey, Pink' } },
          { label: { ar: 'التحكم', en: 'Controls' }, value: { ar: 'شاشة لمس + زر تاج جانبي', en: 'Touch display + side digital crown' } },
        ],
      },
      {
        id: 'watch-display',
        icon: 'monitor',
        title: { ar: 'الشاشة والوضوح', en: 'Display' },
        items: [
          { label: { ar: 'النوع والمقاس', en: 'Panel' }, value: { ar: 'AMOLED مقاس 1.78 بوصة', en: '1.78" AMOLED display' } },
          { label: { ar: 'العرض', en: 'Clarity' }, value: { ar: 'تباين عميق لقراءة مواقيت الصلاة والأذكار', en: 'High-contrast prayer countdown & Azkar view' } },
        ],
      },
      {
        id: 'watch-faith',
        icon: 'compass',
        title: { ar: 'الصلاة والقبلة والأذكار', en: 'Faith Features' },
        items: [
          { label: { ar: 'بوصلة القبلة', en: 'Qibla Compass' }, value: { ar: 'مدمجة مباشرة على المعصم', en: 'Built-in on wrist' } },
          { label: { ar: 'تنبيهات الصلاة', en: 'Prayer Reminders' }, value: { ar: 'الصلوات الخمس يومياً + تذكير بالأذكار', en: '5 daily prayers & Azkar reminders' } },
        ],
      },
      {
        id: 'watch-wellness',
        icon: 'sparkles',
        title: { ar: 'الصحة والحيوية', en: 'Wellness Sensors' },
        items: [
          { label: { ar: 'معدل نبض القلب', en: 'Heart Rate' }, value: { ar: 'مراقبة يومية لنبض القلب', en: 'Continuous daily heart rate tracking' } },
          { label: { ar: 'الأكسجين في الدم', en: 'Blood Oxygen' }, value: { ar: 'قياس مستوى الأكسجين (SpO2)', en: 'Blood oxygen (SpO2) monitoring' } },
        ],
      },
      {
        id: 'watch-battery',
        icon: 'battery',
        title: { ar: 'البطارية والاستخدام اليومي', en: 'Battery & Durability' },
        items: [
          { label: { ar: 'عمر البطارية', en: 'Battery Life' }, value: { ar: 'تدوم حتى 4 أيام', en: 'Up to 4 days' } },
          { label: { ar: 'المتانة', en: 'Everyday Protection' }, value: { ar: 'مناسبة للاستخدام اليومي ورذاذ الماء', en: 'Everyday splash protection' } },
        ],
      },
      {
        id: 'watch-sync',
        icon: 'smartphone',
        title: { ar: 'التوافق والضمان', en: 'Connectivity & Warranty' },
        items: [
          { label: { ar: 'التطبيق المرافق', en: 'Companion App' }, value: { ar: 'تطبيق iQibla', en: 'iQibla companion app' } },
          { label: { ar: 'الضمان', en: 'Warranty' }, value: { ar: 'ضمان على القطعة نفسها (لا يشمل الفقد)', en: 'Hardware warranty (excludes loss)' } },
        ],
      },
      {
        id: 'watch-box',
        icon: 'package',
        title: { ar: 'محتويات العلبة', en: 'In the Box' },
        items: [
          { label: { ar: 'الجهاز', en: 'Device' }, value: { ar: 'ساعة Qwatch S6 Lite مع السوار الأصلي', en: 'Qwatch S6 Lite with silicone strap' } },
          { label: { ar: 'الملحقات', en: 'Included' }, value: { ar: 'كابل الشحن المغناطيسي ودليل البدء السريع', en: 'Magnetic charging cable & quick start guide' } },
        ],
      },
    ],
    inTheBox: [
      { ar: 'ساعة Qwatch S6 Lite مع السوار الأصلي', en: 'Qwatch S6 Lite with silicone strap' },
      { ar: 'كابل الشحن المغناطيسي', en: 'Magnetic charging cable' },
      { ar: 'دليل البدء السريع', en: 'Quick start guide' },
    ],
    compatibleAccessoryIds: ['iqibla-magnetic-cable', 'qwatch-silicone-strap'],
    relatedProductIds: ['zikr-ring-jood-lite', 'complete-faith-duo'],
    faqs: [
      {
        question: { ar: 'كم تدوم بطارية كيو وتش اس 6؟', en: 'How long does the Qwatch S6 Lite battery last?' },
        answer: {
          ar: 'تدوم البطارية حتى 4 أيام من الاستخدام اليومي المعتاد حسب سطوع الشاشة وتكرار التنبيهات.',
          en: 'Battery life reaches up to 4 days of typical daily use depending on screen brightness and notification frequency.',
        },
      },
      {
        question: { ar: 'هل الساعة متوافقة مع تطبيق iQibla؟', en: 'Does it pair with the iQibla app?' },
        answer: {
          ar: 'نعم، تتكامل مع تطبيق iQibla لمزامنة مواقيت الصلاة حسب موقعك واتجاه القبلة والأذكار.',
          en: 'Yes. It connects directly with the iQibla app to sync location-accurate prayer times, Qibla direction, and Azkar preferences.',
        },
      },
    ],
    comparisonData: {
      display: { ar: '1.78 بوصة AMOLED', en: '1.78" AMOLED' },
      battery: { ar: 'حتى 4 أيام', en: 'Up to 4 days' },
      prayerReminders: { ar: 'نعم — الصلوات الخمس', en: 'Yes — 5 daily prayers' },
      qiblaCompass: { ar: 'مدمجة على المعصم', en: 'Built-in on wrist' },
      tasbihCounter: { ar: 'تذكير بالأذكار', en: 'Azkar reminders' },
      healthTracking: { ar: 'نبض القلب والأكسجين (SpO2)', en: 'Heart rate & SpO2' },
      waterResistance: { ar: 'للاستخدام اليومي', en: 'Everyday splash protection' },
      companionApp: { ar: 'تطبيق iQibla', en: 'iQibla App' },
      idealFor: { ar: 'تجربة شاملة تجمع الصلاة والقبلة والصحة', en: 'All-in-one prayer, Qibla, and daily wellness' },
    },
  },
  {
    id: 'complete-faith-duo',
    slug: 'complete-faith-duo',
    category: 'bundle',
    featured: true,
    code: '03 · Signature Duo',
    storyRoute: { name: 'product', slug: 'complete-faith-duo' },
    name: {
      ar: 'مجموعة الإيمان المتكاملة',
      en: 'The Complete iQibla Duo',
    },
    tagline: {
      ar: 'الخاتم والساعة في تناغم واحد.',
      en: 'Zikr Ring Jood Lite and Qwatch S6 Lite, paired together.',
    },
    shortDescription: {
      ar: 'اختر لون الخاتم ولون الساعة معاً واستمتع بتوفير فوري في باقة واحدة.',
      en: 'Pair your preferred Zikr Ring and Qwatch finishes in one cohesive bundle.',
    },
    editorialIntro: {
      ar: 'عندما يعمل خاتم جود لايت وساعة كيو وتش اس 6 معاً، يكتمل التوازن بين التسبيح الصامت على إصبعك ومعرفة الوقت والقبلة على معصمك. باقة مصممة للاقتناء الشخصي أو كهدية راقية ذات معنى.',
      en: 'Together, Zikr Ring Jood Lite and Qwatch S6 Lite form the complete iQibla ritual — quiet tasbih counting on your hand, prayer times and Qibla direction on your wrist. Curated for daily use or meaningful gifting.',
    },
    badge: { ar: 'باقة التوفير', en: 'Bundle Offer' },
    isDemoPricing: true,
    variants: [
      {
        id: 'camel-obsidian',
        sku: 'IQB-DUO-CM-BK',
        colorName: { ar: 'جملي + أسود', en: 'Camel Ring + Obsidian Watch' },
        colorHex: '#998A77',
        priceEgp: 2899,
        compareAtEgp: 3099,
        image: CONCEPT_MEDIA.duoSculpture,
        imageStyle: 'editorial',
        tintClass: 'tint-camel',
        availability: 'in-stock',
        ringSizes: [18, 20, 22],
      },
      {
        id: 'obsidian-obsidian',
        sku: 'IQB-DUO-BK-BK',
        colorName: { ar: 'أسود + أسود', en: 'Obsidian Ring + Obsidian Watch' },
        colorHex: '#191919',
        priceEgp: 2899,
        compareAtEgp: 3099,
        image: CONCEPT_MEDIA.duoSculpture,
        imageStyle: 'editorial',
        tintClass: 'tint-obsidian',
        availability: 'in-stock',
        ringSizes: [18, 20, 22],
      },
    ],
    gallery: [
      {
        src: CONCEPT_MEDIA.duoSculpture,
        alt: { ar: 'منحوتتان داكنتان تستحضران ثنائي الخاتم والساعة', en: 'Chiaroscuro sculpture representing the iQibla Duo' },
        style: 'editorial',
      },
      {
        src: CONCEPT_MEDIA.ecosystemWaves,
        alt: { ar: 'تكوين هندسي للتكامل بين أجهزة iQibla', en: 'Architectural harmony across the iQibla ecosystem' },
        style: 'editorial',
      },
    ],
    highlights: [
      { label: { ar: 'محتوى الباقة', en: 'Included' }, value: { ar: 'خاتم + ساعة', en: '1 Ring + 1 Watch' } },
      { label: { ar: 'التوفير', en: 'Bundle Saving' }, value: { ar: '200 ج.م', en: '200 EGP' } },
      { label: { ar: 'التخصيص', en: 'Configuration' }, value: { ar: 'اختر الألوان والمقاس', en: 'Pick finishes & size' } },
      { label: { ar: 'التكامل', en: 'Ecosystem' }, value: { ar: 'تطبيق iQibla واحد', en: 'Unified iQibla App' } },
    ],
    featureStories: [
      {
        id: 'duo-harmony',
        kicker: { ar: 'تجربة واحدة متكاملة', en: 'One Unified Ritual' },
        title: {
          ar: 'هدية تبقى في اليوم كله.',
          en: 'Designed to be worn together.',
        },
        description: {
          ar: 'الساعة ترشدك نحو القبلة وتذكرك بالمواقيت وتتابع صحتك، والخاتم يرافقك في الذكر والتسبيح بخفة تامة — كلاهما عبر تطبيق iQibla.',
          en: 'Qwatch guides your prayers, Qibla, and daily wellness while Zikr Ring keeps every tasbih effortless. Both devices work seamlessly inside the iQibla app.',
        },
        image: CONCEPT_MEDIA.duoSculpture,
        imageStyle: 'editorial',
        tone: 'dark',
      },
    ],
    specs: [
      { label: { ar: 'الجهاز الأول', en: 'Device 1' }, value: { ar: 'Zikr Ring Jood Lite (السعر الفردي 1,200 ج.م)', en: 'Zikr Ring Jood Lite (1,200 EGP standalone)' } },
      { label: { ar: 'الجهاز الثاني', en: 'Device 2' }, value: { ar: 'Qwatch S6 Lite (السعر الفردي 1,899 ج.م)', en: 'Qwatch S6 Lite (1,899 EGP standalone)' } },
      { label: { ar: 'سعر الباقة التقديري', en: 'Bundle Price (Demo)' }, value: { ar: '2,899 ج.م (بدلاً من 3,099 ج.م)', en: '2,899 EGP (vs. 3,099 EGP combined)' } },
      { label: { ar: 'الدفع', en: 'Payment' }, value: { ar: 'الدفع عند الاستلام داخل مصر', en: 'Cash on Delivery across Egypt' } },
    ],
    specGroups: [
      {
        id: 'duo-devices',
        icon: 'layers',
        title: { ar: 'الأجهزة المشمولة', en: 'Included Devices' },
        items: [
          { label: { ar: 'الجهاز الأول', en: 'Device 1' }, value: { ar: 'Zikr Ring Jood Lite (السعر الفردي 1,200 ج.م)', en: 'Zikr Ring Jood Lite (1,200 EGP standalone)' } },
          { label: { ar: 'الجهاز الثاني', en: 'Device 2' }, value: { ar: 'Qwatch S6 Lite (السعر الفردي 1,899 ج.م)', en: 'Qwatch S6 Lite (1,899 EGP standalone)' } },
        ],
      },
      {
        id: 'duo-pricing',
        icon: 'sparkles',
        title: { ar: 'التسعير والتوفير', en: 'Bundle Value' },
        items: [
          { label: { ar: 'سعر الباقة التقديري', en: 'Bundle Price (Demo)' }, value: { ar: '2,899 ج.م (بدلاً من 3,099 ج.م)', en: '2,899 EGP (vs. 3,099 EGP combined)' } },
          { label: { ar: 'التوفير الفوري', en: 'Savings' }, value: { ar: '200 ج.م (عرض تجريبي قابل للتحديث)', en: '200 EGP (configurable demo offer)' } },
          { label: { ar: 'الدفع', en: 'Payment' }, value: { ar: 'الدفع عند الاستلام داخل مصر', en: 'Cash on Delivery across Egypt' } },
        ],
      },
      {
        id: 'duo-sync',
        icon: 'smartphone',
        title: { ar: 'التوافق والضمان', en: 'Ecosystem & Warranty' },
        items: [
          { label: { ar: 'التطبيق', en: 'Companion App' }, value: { ar: 'تطبيق iQibla واحد للجهازين', en: 'One unified iQibla app' } },
          { label: { ar: 'الضمان', en: 'Warranty' }, value: { ar: 'ضمان على كل قطعة (لا يشمل الفقد)', en: 'Hardware warranty on each device (excludes loss)' } },
        ],
      },
    ],
    inTheBox: [
      { ar: 'خاتم Zikr Ring Jood Lite باللون والمقاس المختارين', en: 'Zikr Ring Jood Lite in your chosen finish and size' },
      { ar: 'ساعة Qwatch S6 Lite باللون المختار', en: 'Qwatch S6 Lite in your chosen finish' },
      { ar: 'كابلات الشحن وأدلة الاستخدام للقطعتين', en: 'Charging cables and quick start guides for both devices' },
    ],
    compatibleAccessoryIds: ['iqibla-magnetic-cable'],
    relatedProductIds: ['zikr-ring-jood-lite', 'qwatch-s6-lite'],
    faqs: [
      {
        question: { ar: 'هل سعر الباقة نهائي؟', en: 'Is the bundle price final?' },
        answer: {
          ar: 'الأسعار الفردية (1,200 ج.م و1,899 ج.م) مستمدة من الموقع الرسمي. خصم الباقة (200 ج.م) مُعد كعرض تجريبي قابل للتحديث من لوحة المتجر عند الربط.',
          en: 'Individual device prices (1,200 EGP & 1,899 EGP) match the current Egypt storefront. The 200 EGP bundle saving is configured as a demo offer ready to connect to live pricing.',
        },
      },
    ],
    bundleItems: [
      { productId: 'zikr-ring-jood-lite', defaultVariantId: 'camel', label: { ar: 'خاتم جود لايت', en: 'Zikr Ring Jood Lite' } },
      { productId: 'qwatch-s6-lite', defaultVariantId: 'obsidian', label: { ar: 'ساعة كيو وتش اس 6', en: 'Qwatch S6 Lite' } },
    ],
    bundleSavingsEgp: 200,
  },
  {
    id: 'iqibla-magnetic-cable',
    slug: 'iqibla-magnetic-cable',
    category: 'accessory',
    featured: false,
    code: '04 · Essential Accessory',
    storyRoute: { name: 'product', slug: 'iqibla-magnetic-cable' },
    name: {
      ar: 'كابل شحن إضافي',
      en: 'Spare Charging Cable',
    },
    tagline: {
      ar: 'للمكتب أو السفر.',
      en: 'Keep a spare for travel or the desk.',
    },
    shortDescription: {
      ar: 'كابل شحن مغناطيسي احتياطي (عنصر مهيأ لعرض قسم الإكسسوارات — السعر قابل للتحديث).',
      en: 'Configurable placeholder accessory listing ready for official iQibla Egypt SKU pricing.',
    },
    editorialIntro: {
      ar: 'أضف كابل شحن إضافي لحقيبة سفرك أو مكتبك لتبقى أجهزتك جاهزة دائماً. تم إعداد هذا المنتج كنموذج واضح لقسم الإكسسوارات لحين تزويده بتفاصيل التوافق والأسعار الرسمية من قاعدة البيانات.',
      en: 'Keep your devices ready wherever the day takes you. This accessory slot is structured for direct SKU replacement once official Egypt accessory pricing and compatibility feeds are connected.',
    },
    badge: { ar: 'إكسسوار تجريبي', en: 'Demo Item' },
    isDemoPricing: true,
    variants: [
      {
        id: 'standard-black',
        sku: 'IQB-ACC-CHG',
        colorName: { ar: 'أسود', en: 'Obsidian' },
        colorHex: '#191919',
        priceEgp: 249,
        image: CONCEPT_MEDIA.accessoryStudioStill,
        imageStyle: 'editorial',
        tintClass: 'tint-obsidian',
        availability: 'coming-soon',
      },
    ],
    gallery: [
      {
        src: CONCEPT_MEDIA.accessoryStudioStill,
        alt: { ar: 'قرص شحن مغناطيسي وكابل مضفر على حجر الترافرتين', en: 'Minimalist magnetic charging puck and braided cable on travertine' },
        style: 'editorial',
      },
    ],
    highlights: [
      { label: { ar: 'الحالة', en: 'Availability' }, value: { ar: 'يتوفر قريباً', en: 'Coming Soon' } },
      { label: { ar: 'النوع', en: 'Category' }, value: { ar: 'شاحن احتياطي', en: 'Spare Charger' } },
    ],
    featureStories: [],
    specs: [
      { label: { ar: 'نوع العنصر', en: 'Listing Type' }, value: { ar: 'إكسسوار مهيأ للربط بقاعدة البيانات', en: 'Structured accessory placeholder' } },
      { label: { ar: 'التسعير', en: 'Pricing' }, value: { ar: 'سعر تقديري قابل للتعديل', en: 'Configurable demo price' } },
    ],
    specGroups: [
      {
        id: 'cable-overview',
        icon: 'battery',
        title: { ar: 'معلومات الإكسسوار', en: 'Accessory Details' },
        items: [
          { label: { ar: 'نوع العنصر', en: 'Listing Type' }, value: { ar: 'إكسسوار مهيأ للربط بقاعدة البيانات', en: 'Structured accessory placeholder' } },
          { label: { ar: 'الحالة', en: 'Availability' }, value: { ar: 'يتوفر قريباً', en: 'Coming Soon' } },
          { label: { ar: 'التسعير', en: 'Pricing' }, value: { ar: 'سعر تقديري قابل للتعديل (249 ج.م)', en: 'Configurable demo price (249 EGP)' } },
        ],
      },
      {
        id: 'cable-compat',
        icon: 'smartphone',
        title: { ar: 'الأجهزة المرتبطة', en: 'Device Compatibility' },
        items: [
          { label: { ar: 'خواتم وساعات iQibla', en: 'iQibla Lineup' }, value: { ar: 'Zikr Ring Jood Lite / Qwatch S6 Lite (حسب الإصدار الرسمي)', en: 'Zikr Ring Jood Lite / Qwatch S6 Lite (pending final SKU)' } },
        ],
      },
    ],
    inTheBox: [
      { ar: 'كابل شحن احتياطي (حسب الإصدار الرسمي)', en: 'Spare charging cable (final SKU upon backend sync)' },
    ],
    compatibleAccessoryIds: [],
    relatedProductIds: ['zikr-ring-jood-lite', 'qwatch-s6-lite'],
    faqs: [],
  },
  {
    id: 'zikr-ring-presentation-case',
    slug: 'zikr-ring-presentation-case',
    category: 'accessory',
    featured: false,
    code: '05 · Gift Presentation',
    storyRoute: { name: 'product', slug: 'zikr-ring-presentation-case' },
    name: {
      ar: 'علبة حفظ وإهداء أنيقة',
      en: 'Presentation & Gift Case',
    },
    tagline: {
      ar: 'لحفظ الخاتم أو تقديمه كهدية.',
      en: 'Elevated storage for daily keeping or gifting.',
    },
    shortDescription: {
      ar: 'علبة مبطنة مخصصة لخاتم iQibla (قيد الإدراج — مهيأة للربط بالمخزون الفعلي).',
      en: 'Structured accessory slot for an official iQibla gift case (coming soon).',
    },
    editorialIntro: {
      ar: 'تفاصيل التقديم تكتمل بها قيمة الهدية. صُممت هذه الصفحة لإبراز الإكسسوارات الرسمية فور توفرها عبر المتجر.',
      en: 'Every meaningful gift deserves a quiet, considered presentation. Prepared in the catalog architecture for seamless activation once official stock arrives.',
    },
    badge: { ar: 'قريباً', en: 'Coming Soon' },
    isDemoPricing: true,
    variants: [
      {
        id: 'sand',
        sku: 'IQB-ACC-BOX',
        colorName: { ar: 'رملي', en: 'Warm Sand' },
        colorHex: '#C8B99E',
        priceEgp: 350,
        image: CONCEPT_MEDIA.ecosystemWaves,
        imageStyle: 'editorial',
        tintClass: 'tint-camel',
        availability: 'coming-soon',
      },
    ],
    gallery: [
      {
        src: CONCEPT_MEDIA.ecosystemWaves,
        alt: { ar: 'تقديم هادئ على سطح حجر الترافرتين', en: 'Refined warm stone presentation surface' },
        style: 'editorial',
      },
    ],
    highlights: [
      { label: { ar: 'الحالة', en: 'Availability' }, value: { ar: 'يتوفر قريباً', en: 'Coming Soon' } },
      { label: { ar: 'التوافق', en: 'Fit' }, value: { ar: 'جميع مقاسات جود لايت', en: 'All Jood Lite sizes' } },
    ],
    featureStories: [],
    specs: [
      { label: { ar: 'نوع العنصر', en: 'Listing Type' }, value: { ar: 'إكسسوار مهيأ للربط بقاعدة البيانات', en: 'Structured accessory placeholder' } },
    ],
    specGroups: [
      {
        id: 'case-overview',
        icon: 'package',
        title: { ar: 'معلومات الإكسسوار', en: 'Accessory Details' },
        items: [
          { label: { ar: 'نوع العنصر', en: 'Listing Type' }, value: { ar: 'إكسسوار مهيأ للربط بقاعدة البيانات', en: 'Structured accessory placeholder' } },
          { label: { ar: 'الحالة', en: 'Availability' }, value: { ar: 'يتوفر قريباً', en: 'Coming Soon' } },
          { label: { ar: 'التوافق', en: 'Compatibility' }, value: { ar: 'جميع مقاسات Zikr Ring Jood Lite (18 / 20 / 22 ملم)', en: 'All Zikr Ring Jood Lite sizes (18 / 20 / 22 mm)' } },
        ],
      },
    ],
    inTheBox: [{ ar: 'علبة حفظ مبطنة', en: 'Lined presentation case' }],
    compatibleAccessoryIds: [],
    relatedProductIds: ['zikr-ring-jood-lite', 'complete-faith-duo'],
    faqs: [],
  },
  {
    id: 'qwatch-silicone-strap',
    slug: 'qwatch-silicone-strap',
    category: 'accessory',
    featured: false,
    code: '06 · Watch Strap',
    storyRoute: { name: 'product', slug: 'qwatch-silicone-strap' },
    name: {
      ar: 'سوار سيليكون بديل لكيو وتش اس 6',
      en: 'Qwatch S6 Lite Silicone Strap',
    },
    tagline: {
      ar: 'غيّر إطلالة ساعتك في ثوانٍ.',
      en: 'Refresh your Qwatch look in seconds.',
    },
    shortDescription: {
      ar: 'أحزمة بديلة بألوان متناسقة مع كيو وتش اس 6 (عنصر مهيأ للربط بالمخزون).',
      en: 'Soft replacement straps matching Qwatch S6 Lite finishes (demo placeholder).',
    },
    editorialIntro: {
      ar: 'أضف لمسة جديدة على ساعتك اليومية مع سوار سيليكون ناعم ومريح يبدل بسهولة. مُدرج ضمن هيكل المتجر الجاهز للربط بالمخزون الرسمي.',
      en: 'Tailor your Qwatch S6 Lite to every occasion with soft-touch interchangeable straps. Ready in the store catalog to activate with official stock.',
    },
    badge: { ar: 'قريباً', en: 'Coming Soon' },
    isDemoPricing: true,
    variants: [
      {
        id: 'obsidian-strap',
        sku: 'IQB-STR-BLK',
        colorName: { ar: 'أسود', en: 'Obsidian' },
        colorHex: '#484848',
        priceEgp: 299,
        image: CONCEPT_MEDIA.watchAmoledPrism,
        imageStyle: 'editorial',
        tintClass: 'tint-obsidian',
        availability: 'coming-soon',
      },
      {
        id: 'grey-strap',
        sku: 'IQB-STR-GRY',
        colorName: { ar: 'رمادي', en: 'Grey' },
        colorHex: '#97948C',
        priceEgp: 299,
        image: CONCEPT_MEDIA.watchAmoledPrism,
        imageStyle: 'editorial',
        tintClass: 'tint-grey',
        availability: 'coming-soon',
      },
      {
        id: 'pink-strap',
        sku: 'IQB-STR-PNK',
        colorName: { ar: 'وردي', en: 'Pink' },
        colorHex: '#D6C7BB',
        priceEgp: 299,
        image: CONCEPT_MEDIA.watchAmoledPrism,
        imageStyle: 'editorial',
        tintClass: 'tint-pink',
        availability: 'coming-soon',
      },
    ],
    gallery: [
      {
        src: CONCEPT_MEDIA.watchAmoledPrism,
        alt: { ar: 'تكوين بصري لسوار كيو وتش اس 6', en: 'Architectural study for Qwatch S6 Lite strap' },
        style: 'editorial',
      },
    ],
    highlights: [
      { label: { ar: 'الحالة', en: 'Availability' }, value: { ar: 'يتوفر قريباً', en: 'Coming Soon' } },
      { label: { ar: 'التوافق', en: 'Compatibility' }, value: { ar: 'Qwatch S6 Lite', en: 'Qwatch S6 Lite' } },
    ],
    featureStories: [],
    specs: [
      { label: { ar: 'التوافق', en: 'Compatibility' }, value: { ar: 'Qwatch S6 Lite', en: 'Qwatch S6 Lite' } },
    ],
    specGroups: [
      {
        id: 'strap-overview',
        icon: 'layers',
        title: { ar: 'معلومات السوار', en: 'Strap Details' },
        items: [
          { label: { ar: 'التوافق', en: 'Compatibility' }, value: { ar: 'Qwatch S6 Lite', en: 'Qwatch S6 Lite' } },
          { label: { ar: 'الألوان', en: 'Finishes' }, value: { ar: 'أسود، رمادي، وردي', en: 'Obsidian, Grey, Pink' } },
          { label: { ar: 'الحالة', en: 'Availability' }, value: { ar: 'يتوفر قريباً', en: 'Coming Soon' } },
        ],
      },
    ],
    inTheBox: [{ ar: 'سوار بديل واحد', en: 'One replacement strap' }],
    compatibleAccessoryIds: [],
    relatedProductIds: ['qwatch-s6-lite'],
    faqs: [],
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return PRODUCTS.find((p) => p.id === id);
}

export function getVariantById(product: Product, variantId: string) {
  return product.variants.find((v) => v.id === variantId) ?? product.variants[0];
}
