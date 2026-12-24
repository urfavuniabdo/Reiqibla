import { BatteryCharging, Compass, Droplets, Fingerprint, HeartPulse, Layers, Monitor, Package, ShieldCheck, Smartphone, Sparkles, Truck } from 'lucide-react';
import type { LocalizedText, ProductExperienceChapter } from '../types/store';
import { CONCEPT_MEDIA } from './products';
export interface ProductStoryConfig {
  heroTone: 'dark' | 'light';
  heroImage: string;
  /** Optional hero media list (images/videos) from the product gallery. */
  heroSources?: string[];
  heroObjectPosition?: string;
  heroCaption: LocalizedText;
  eyebrow: LocalizedText;
  headline: LocalizedText;
  subtitle: LocalizedText;
  highlightIcons: Array<React.ComponentType<{ className?: string; strokeWidth?: number }>>;
  chapters: ProductExperienceChapter[];
  showInTheBoxStill: boolean;
  closingTitle: LocalizedText;
  closingBody: LocalizedText;
}

export const PRODUCT_STORIES: Record<string, ProductStoryConfig> = {
  'zikr-ring-jood-lite': {
    heroTone: 'dark',
    heroImage: CONCEPT_MEDIA.heroMonolith,
    heroCaption: {
      ar: 'تكوين معدني داكن وخط ذهبي مصقول يدور بهدوء في فضاء أوبسيديان صامت.',
      en: 'Matte obsidian titanium form and brushed gold seam drifting in silent shadow.',
    },
    eyebrow: { ar: 'Zikr Ring Jood Lite', en: 'Zikr Ring Jood Lite' },
    headline: { ar: 'حضور هادئ. دقة لا تغيب.', en: 'Quiet presence. Unbroken focus.' },
    subtitle: {
      ar: 'خاتم تسبيح ذكي بشاشة OLED مقاس 0.6 بوصة، زر عدّ لمسي، وتنبيهات لطيفة للصلوات الخمس في هيكل خفيف يتوارى في يدك.',
      en: 'A featherlight 0.6" OLED smart tasbih ring with tactile counting precision and gentle five-prayer alerts engineered for everyday wear.',
    },
    highlightIcons: [Monitor, BatteryCharging, Compass, Droplets],
    chapters: [
      {
        id: 'chapter-tactile',
        layout: 'split-dark',
        kicker: { ar: 'العدّ اللمسي', en: 'Tactile Precision' },
        title: { ar: 'لمسة واحدة. حضور كامل.', en: 'A quiet press. Unbroken focus.' },
        body: {
          ar: 'استجابة الزر المدمج تتيح لك عدّ التسبيح بثبات وهدوء دون الحاجة لإبعاد نظرك، مع عرض رقمي واضح على شاشة OLED مقاس 0.6 بوصة.',
          en: 'The concentric button answers every count with composed tactile feedback so you can stay present without looking down, paired with crisp 0.6" OLED legibility.',
        },
        metric: { ar: '0.6″ OLED', en: '0.6″ OLED' },
        image: CONCEPT_MEDIA.ringTactileLight,
        alt: {
          ar: 'تفصيل ماكرو لزر لمسي داكن مع حافة ذهبية مصقولة',
          en: 'Concentric matte titanium tactile surface with brushed gold hairline',
        },
      },
      {
        id: 'chapter-resilience',
        layout: 'full-dark',
        kicker: { ar: 'المقاومة اليومية', en: 'Everyday Resilience' },
        title: { ar: 'مصمم ليتحمل تفاصيل يومك.', en: 'Built for water, dust, and daily rhythm.' },
        body: {
          ar: 'مقاومة موثوقة للماء والغبار تمنحك راحة بال كاملة أثناء الوضوء والتنقل، مع بطارية تدوم حتى يومين من الاستخدام اليومي.',
          en: 'Water and dust resistance give you confidence through daily ablution and movement, supported by up to two days of battery life between charges.',
        },
        metric: { ar: 'حتى يومين', en: 'Up to 2 days' },
        image: CONCEPT_MEDIA.ringWaterDroplets,
        alt: {
          ar: 'قطرات ماء نقية على سطح معدني داكن ولمسة ذهبية',
          en: 'Crystalline water droplets beading on dark matte titanium and gold inlay',
        },
      },
      {
        id: 'chapter-craft',
        layout: 'centered-dark',
        kicker: { ar: 'التصميم والخامات', en: 'Form & Material' },
        title: { ar: 'توازن الظل بالذهب المصقول.', en: 'Where dark metal meets satin gold.' },
        body: {
          ar: 'أربعة ألوان هادئة — جملي، أسود، أخضر، وأحمر — بثلاثة مقاسات (18، 20، 22 ملم) لتناسب ذوقك ومقاس إصبعك بدقة.',
          en: 'Four restrained finishes — Camel, Obsidian, Olive, and Burgundy — in three inner sizes (18, 20, and 22 mm) crafted for all-day comfort.',
        },
        image: CONCEPT_MEDIA.zikrMacroGold,
        alt: {
          ar: 'تكبير ماكرو لالتقاء المعدن الداكن بالذهب المصقول',
          en: 'Architectural macro view where dark metal meets brushed champagne gold',
        },
      },
      {
        id: 'chapter-sanctuary',
        layout: 'ambient-dark',
        kicker: { ar: 'السكينة والتكامل', en: 'Quiet Connection' },
        title: { ar: 'ذكر مستقل. ومزامنة سلسة.', en: 'Independent when you pray. Connected when you sync.' },
        body: {
          ar: 'يعمل عدّاد التسبيح بشكل مستقل دون الهاتف، ويزامن أذكارك ومواقيت الصلوات الخمس مع تطبيق iQibla بكل بساطة.',
          en: 'Count freely without keeping your phone in hand. Daily counts and five-prayer reminders sync seamlessly whenever you open the iQibla app.',
        },
        image: CONCEPT_MEDIA.sanctuaryLight,
        alt: {
          ar: 'ضوء ذهبي هادئ ينعكس داخل مساحة معمارية صامتة',
          en: 'Golden light drifting across a minimalist stone sanctuary',
        },
        filmCaption: {
          ar: 'ضوء ذهبي يتسلل بهدوء مع إيقاع الصلوات الخمس.',
          en: 'A quiet golden beam drifting through minimalist architecture.',
        },
      },
    ],
    showInTheBoxStill: true,
    closingTitle: { ar: 'اجعله رفيق ذكرك اليومي.', en: 'Make remembrance effortless.' },
    closingBody: {
      ar: 'اختر لونك ومقاسك واطلب مباشرة بالدفع عند الاستلام في جميع محافظات مصر.',
      en: 'Choose your finish and size with Cash on Delivery across Egypt.',
    },
  },
  'qwatch-s6-lite': {
    heroTone: 'dark',
    heroImage: CONCEPT_MEDIA.qwatchArchitectural,
    heroCaption: {
      ar: 'منشور زجاجي مدخن وحافة ذهبية مصقولة فوق حجر جيري مضاء بضوء النهار.',
      en: 'Smoked glass monolith with chamfered gold edges resting on sunlit alabaster.',
    },
    eyebrow: { ar: 'Qwatch S6 Lite', en: 'Qwatch S6 Lite' },
    headline: { ar: 'وقتك. إيمانك. قبلتك.', en: 'Your time. Your faith. Your Qibla.' },
    subtitle: {
      ar: 'شاشة AMOLED مقاس 1.78 بوصة، بوصلة قبلة مدمجة، ومراقبة صحية هادئة مع بطارية حتى 4 أيام.',
      en: 'A 1.78" AMOLED display, built-in Qibla compass, and calm daily wellness powered by up to four days of battery life.',
    },
    highlightIcons: [Monitor, BatteryCharging, Compass, HeartPulse],
    chapters: [
      {
        id: 'chapter-amoled',
        layout: 'full-dark',
        kicker: { ar: 'شاشة 1.78 بوصة AMOLED', en: '1.78″ AMOLED Display' },
        title: { ar: 'وضوح عميق في كل ساعة.', en: 'Deep contrast for every glance.' },
        body: {
          ar: 'تمنحك شاشة AMOLED مقاس 1.78 بوصة قراءة مريحة للوقت المتبقي للصلاة القادمة والأذكار اليومية بتباين واضح ليلاً ونهاراً.',
          en: 'Edge-curved 1.78" AMOLED clarity renders deep obsidian blacks, live prayer countdowns, and daily Azkar reminders effortlessly day and night.',
        },
        metric: { ar: '1.78″ AMOLED', en: '1.78″ AMOLED' },
        image: CONCEPT_MEDIA.watchAmoledPrism,
        alt: {
          ar: 'زجاج ياقوتي مدخن بانكسارات ضوئية دافئة',
          en: 'Curved smoked sapphire glass refracting warm champagne light',
        },
      },
      {
        id: 'chapter-compass',
        layout: 'split-dark',
        reverse: true,
        kicker: { ar: 'بوصلة القبلة', en: 'Built-in Qibla Compass' },
        title: { ar: 'اتجاهك واضح أينما كنت.', en: 'Guidance anchored to your wrist.' },
        body: {
          ar: 'توجيه مباشر نحو القبلة على شاشة ساعتك دون الحاجة لفتح الهاتف، مع تنبيهات دقيقة لمواقيت الصلوات الخمس وأذكار الصباح والمساء.',
          en: 'Check Qibla direction immediately from your wrist without reaching for your phone, paired with discreet five-prayer and Azkar alerts.',
        },
        metric: { ar: '360° Qibla', en: '360° Qibla' },
        image: CONCEPT_MEDIA.watchCompassBrass,
        alt: {
          ar: 'بوصلة نحاسية ذهبية مصقولة فوق حجر بازلتي داكن',
          en: 'Precision brushed gold compass ring over dark basalt stone',
        },
      },
      {
        id: 'chapter-wellness',
        layout: 'centered-dark',
        kicker: { ar: 'العافية اليومية', en: 'Calm Wellness' },
        title: { ar: 'معرفة هادئة بنبضك وحيويتك.', en: 'Quiet insight into heart rate and SpO2.' },
        body: {
          ar: 'راقب معدل ضربات القلب ومستوى الأكسجين في الدم بهدوء طوال اليوم، مع تحكم سلس عبر شاشة اللمس وزر التاج الجانبي.',
          en: 'Keep track of daily heart rate and blood oxygen (SpO2) alongside touch and side digital crown controls, lasting up to four days on a single charge.',
        },
        metric: { ar: 'HR & SpO₂', en: 'HR & SpO₂' },
        image: CONCEPT_MEDIA.watchWellnessPulse,
        alt: {
          ar: 'موجة زجاجية دافئة تعبر عن التوازن والحيوية الهادئة',
          en: 'Translucent champagne glass ribbon gliding over calm obsidian slate',
        },
      },
      {
        id: 'chapter-ecosystem',
        layout: 'ambient-light',
        kicker: { ar: 'تطبيق iQibla', en: 'Unified Ecosystem' },
        title: { ar: 'تزامن مستمر مع يومك.', en: 'In quiet sync with the iQibla app.' },
        body: {
          ar: 'يتكامل تطبيق iQibla مع ساعتك لتحديث مواقيت الصلاة حسب موقعك وتنسيق أذكارك اليومية في تجربة واحدة منظمة.',
          en: 'Pair seamlessly with the iQibla app to sync location-accurate prayer times, Qibla alignment, and personal Azkar preferences.',
        },
        image: CONCEPT_MEDIA.ecosystemWaves,
        alt: {
          ar: 'حلقات ذهبية متحدة المركز ترمز لتكامل منظومة iQibla',
          en: 'Concentric brushed brass rings symbolizing connected harmony',
        },
      },
    ],
    showInTheBoxStill: true,
    closingTitle: { ar: 'اختبر وضوح الوقت والقبلة.', en: 'Clarity tuned for every hour.' },
    closingBody: {
      ar: 'متوفرة بثلاثة ألوان — أسود، رمادي، ووردي — مع الدفع عند الاستلام داخل مصر.',
      en: 'Available in Obsidian, Grey, and Pink with Cash on Delivery across Egypt.',
    },
  },
  'iqibla-magnetic-cable': {
    heroTone: 'light',
    heroImage: CONCEPT_MEDIA.accessoryStudioStill,
    heroObjectPosition: 'object-[50%_72%]',
    heroCaption: {
      ar: 'قرص شحن مغناطيسي وكابل مضفر داكن بتفصيل ذهبي مصقول.',
      en: 'Matte obsidian magnetic charging puck and dark braided cable with gold detail.',
    },
    eyebrow: { ar: 'Essential Accessory', en: 'Essential Accessory' },
    headline: { ar: 'كابل شحن إضافي.', en: 'Spare Charging Cable.' },
    subtitle: {
      ar: 'مخصص للمكتب أو السفر لتبقى أجهزتك جاهزة دائماً. عنصر مهيأ قيد الإدراج الرسمي.',
      en: 'Prepared for travel or desk setups. Structured catalog listing pending official Egypt stock.',
    },
    highlightIcons: [BatteryCharging, ShieldCheck],
    chapters: [
      {
        id: 'chapter-acc-material',
        layout: 'split-dark',
        kicker: { ar: 'تفاصيل التصميم', en: 'Material Study' },
        title: { ar: 'تكامل بسيط مع خامات أجهزتك.', en: 'Designed to match your iQibla hardware.' },
        body: {
          ar: 'سيتم تحديث تفاصيل الطول والتوافق الدقيق والسعر الرسمي فور ربط الإكسسوار بقاعدة بيانات المتجر.',
          en: 'Final cable length, compatibility confirmation, and official pricing will activate automatically once synced with inventory.',
        },
        image: CONCEPT_MEDIA.zikrMacroGold,
        alt: { ar: 'تفصيل ماكرو للمعدن المطفي والذهب', en: 'Matte dark metal and brushed gold detail' },
      },
    ],
    showInTheBoxStill: false,
    closingTitle: { ar: 'استكشف الأجهزة المتوفرة الآن.', en: 'Explore devices available today.' },
    closingBody: {
      ar: 'خاتم جود لايت وساعة كيو وتش اس لايت 6 متوفران للطلب المباشر بالدفع عند الاستلام.',
      en: 'Zikr Ring Jood Lite and Qwatch S6 Lite are ready to order with Cash on Delivery.',
    },
  },
  'zikr-ring-presentation-case': {
    heroTone: 'light',
    heroImage: CONCEPT_MEDIA.ecosystemWaves,
    heroCaption: {
      ar: 'تصور تقديمي هادئ على سطح حجر الترافرتين الدافئ.',
      en: 'Calm presentation surface inspired by warm honed travertine.',
    },
    eyebrow: { ar: 'Gift Presentation', en: 'Gift Presentation' },
    headline: { ar: 'علبة حفظ وإهداء أنيقة.', en: 'Presentation & Gift Case.' },
    subtitle: {
      ar: 'لحفظ خاتم Zikr Ring Jood Lite أو تقديمه كهدية راقية ذات معنى (يتوفر قريباً).',
      en: 'Elevated storage designed for all Zikr Ring Jood Lite sizes (coming soon).',
    },
    highlightIcons: [Package, Layers],
    chapters: [
      {
        id: 'chapter-case-sanctuary',
        layout: 'ambient-dark',
        kicker: { ar: 'فن الإهداء', en: 'Art of Gifting' },
        title: { ar: 'تفاصيل تليق بقيمة الهدية.', en: 'Quiet presentation for meaningful gifts.' },
        body: {
          ar: 'تم تجهيز هذه الصفحة ضمن هيكل المتجر لتفعيل الطلب مباشرة فور توفر المخزون الرسمي في مصر.',
          en: 'Structured cleanly inside the catalog to open for orders as soon as official stock arrives in Egypt.',
        },
        image: CONCEPT_MEDIA.sanctuaryLight,
        alt: { ar: 'إضاءة ذهبية معمارية هادئة', en: 'Golden architectural sanctuary light' },
      },
    ],
    showInTheBoxStill: false,
    closingTitle: { ar: 'استكشف خاتم جود لايت.', en: 'Discover Zikr Ring Jood Lite.' },
    closingBody: {
      ar: 'متوفر بأربعة ألوان وثلاثة مقاسات مع الدفع عند الاستلام.',
      en: 'Available in four finishes and three sizes with Cash on Delivery.',
    },
  },
  'qwatch-silicone-strap': {
    heroTone: 'dark',
    heroImage: CONCEPT_MEDIA.watchAmoledPrism,
    heroCaption: {
      ar: 'دراسة ضوئية لساعة كيو وتش اس لايت 6 مع تناغم الألوان البديلة.',
      en: 'Architectural optical study representing Qwatch S6 Lite strap finishes.',
    },
    eyebrow: { ar: 'Watch Strap', en: 'Watch Strap' },
    headline: { ar: 'سوار سيليكون بديل.', en: 'Qwatch S6 Lite Silicone Strap.' },
    subtitle: {
      ar: 'غيّر إطلالة ساعتك بألوان متناسقة — أسود، رمادي، ووردي (يتوفر قريباً).',
      en: 'Soft interchangeable straps matching Obsidian, Grey, and Pink Qwatch finishes (coming soon).',
    },
    highlightIcons: [Layers, ShieldCheck],
    chapters: [
      {
        id: 'chapter-strap-form',
        layout: 'split-light',
        kicker: { ar: 'توافق مباشر', en: 'Seamless Fit' },
        title: { ar: 'صُمم خصيصاً لكيو وتش اس لايت 6.', en: 'Tailored to Qwatch S6 Lite.' },
        body: {
          ar: 'ثلاثة تشطيبات لونية متناغمة مع هيكل الساعة، جاهزة للتفعيل فور وصول المخزون الرسمي.',
          en: 'Three muted finishes coordinated to the Qwatch S6 Lite case, prepared for launch once stock arrives.',
        },
        image: CONCEPT_MEDIA.qwatchArchitectural,
        alt: { ar: 'منشور زجاجي معماري لكيو وتش اس لايت 6', en: 'Architectural glass study for Qwatch S6 Lite' },
      },
    ],
    showInTheBoxStill: false,
    closingTitle: { ar: 'اكتشف ساعة كيو وتش اس لايت 6.', en: 'Discover Qwatch S6 Lite.' },
    closingBody: {
      ar: 'شاشة AMOLED مقاس 1.78 بوصة مع بوصلة القبلة وبطارية حتى 4 أيام.',
      en: '1.78" AMOLED display, built-in Qibla compass, and up to 4 days of battery life.',
    },
  },
};

