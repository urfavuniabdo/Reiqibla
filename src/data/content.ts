import type { LocalizedText } from '../types/store';

export interface EcosystemFeature {
  id: string;
  kicker: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  visualType: 'prayer' | 'qibla' | 'quran';
}

export const ECOSYSTEM_FEATURES: EcosystemFeature[] = [
  {
    id: 'prayer-reminders',
    kicker: { ar: 'تذكير المواقيت', en: '5 Prayer Time Reminders' },
    title: { ar: 'خمس صلوات، في وقتها تماماً.', en: 'Five prayers, right on time.' },
    description: {
      ar: 'اضبط التذكير على مدينتك لتصبح الصلاة فاصلاً منتظماً وهادئاً في يومك، بتنبيه لطيف يُبقي قلبك حاضراً قبل أن يمر الوقت.',
      en: 'Set reminders to your city so each prayer becomes a calm anchor in your day — gentle cues that never rush, never arrive late.',
    },
    visualType: 'prayer',
  },
  {
    id: 'qibla-compass',
    kicker: { ar: 'بوصلة القبلة', en: 'Qibla Compass' },
    title: { ar: 'يقين الاتجاه أينما كنت.', en: 'Certainty, wherever you stand.' },
    description: {
      ar: 'لمسة واحدة تكفي لمعرفة اتجاه الكعبة المشرفة بدقة أينما حللت، لتقوم إلى صلاتك بهدوء ويقين دون عناء البحث.',
      en: 'A single glance reveals the exact direction of the Kaaba wherever you travel, replacing hesitation with quiet certainty.',
    },
    visualType: 'qibla',
  },
  {
    id: 'quran-player',
    kicker: { ar: 'مشغّل القرآن', en: 'The Holy Quran Player' },
    title: { ar: 'تلاوة تُؤنس يومك وسكينتك.', en: 'Recitation crafted for stillness.' },
    description: {
      ar: 'في ضوء الصباح الأول أو هدوء المساء، اختر ما تطمئن إليه من السور واستمع بتلاوة نقية ترافق طريقك وسكينة بيتك.',
      en: 'In early morning light or quiet evening hours, stream the surahs that bring stillness to your commute and peace to your home.',
    },
    visualType: 'quran',
  },
];

export const BRAND_BENEFITS: Array<{
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}> = [
  {
    id: 'craft',
    title: { ar: 'جودة عالية ومتانة', en: 'Quality & Durability' },
    description: {
      ar: 'خامات مختارة بعناية وتصنيع متقن يُختبر قطعةً قطعة.',
      en: 'Carefully chosen materials inspected individually for lasting daily poise.',
    },
  },
  {
    id: 'battery',
    title: { ar: 'عمر بطارية طويل', en: 'Dependable Battery' },
    description: {
      ar: 'حتى يومين للخاتم وحتى 4 أيام للساعة دون شحن متكرر.',
      en: 'Up to 2 days on Zikr Ring and up to 4 days on Qwatch S6 Lite.',
    },
  },
  {
    id: 'cod',
    title: { ar: 'الدفع عند الاستلام', en: 'Cash on Delivery' },
    description: {
      ar: 'اطلب بسهولة دون إنشاء حساب وادفع نقداً عند استلام طلبك.',
      en: 'No account required. Inspect and pay in cash when your order arrives.',
    },
  },
  {
    id: 'warranty',
    title: { ar: 'ضمان حقيقي', en: 'Hardware Warranty' },
    description: {
      ar: 'ضمان على القطعة نفسها لراحة بالك (لا يشمل الفقد).',
      en: 'Genuine warranty covering the device itself (excludes loss).',
    },
  },
];

export const GENERAL_FAQS: Array<{
  id: string;
  category: 'orders' | 'devices' | 'warranty';
  question: LocalizedText;
  answer: LocalizedText;
}> = [
  {
    id: 'faq-cod',
    category: 'orders',
    question: { ar: 'هل أحتاج لإنشاء حساب لإتمام الطلب؟', en: 'Do I need to create an account to order?' },
    answer: {
      ar: 'لا. يتيح لك متجر iQibla مصر الطلب مباشرة دون تسجيل، وإدخال بيانات التوصيل الأساسية فقط مع الدفع عند الاستلام.',
      en: 'No account or password is required. Simply enter your name, phone number, governorate, and delivery address, then pay Cash on Delivery.',
    },
  },
  {
    id: 'faq-shipping',
    category: 'orders',
    question: { ar: 'كم تستغرق مدة التوصيل داخل مصر؟', en: 'How long does delivery take inside Egypt?' },
    answer: {
      ar: 'يختلف وقت التوصيل وتكلفته حسب المحافظة. تتراوح المدة التقديرية المعروضة من يوم إلى يومي عمل في القاهرة الكبرى، وتُؤكد المدة الفعلية عند تفعيل الربط مع شركة الشحن.',
      en: 'Estimated delivery windows vary by governorate (typically 1–2 business days in Greater Cairo in the configurable shipping table). Final timelines are confirmed upon live courier integration.',
    },
  },
  {
    id: 'faq-track',
    category: 'orders',
    question: { ar: 'كيف يمكنني تتبع طلبي؟', en: 'How do I track my order?' },
    answer: {
      ar: 'استخدم رقم الطلب الذي يظهر في صفحة تأكيد الطلب داخل صفحة تتبع الطلب، دون الحاجة لتسجيل الدخول.',
      en: 'Enter the unique order number from your confirmation screen on the Order Tracking page — no login required.',
    },
  },
  {
    id: 'faq-ring-vs-watch',
    category: 'devices',
    question: { ar: 'ما الفرق بين خاتم جود لايت وساعة كيو وتش اس 6؟', en: 'What is the difference between Zikr Ring Jood Lite and Qwatch S6 Lite?' },
    answer: {
      ar: 'خاتم جود لايت مخصص للتسبيح اليومي السريع وخفة الارتداء مع شاشة رقمية 0.6 بوصة. أما ساعة كيو وتش اس 6 فتقدم شاشة AMOLED مقاس 1.78 بوصة مع بوصلة القبلة وتذكير الأذكار ومراقبة نبض القلب والأكسجين في الدم.',
      en: 'Zikr Ring Jood Lite focuses on whisper-quiet daily tasbih counting in a compact ring with a 0.6" OLED display. Qwatch S6 Lite offers a full 1.78" AMOLED wrist experience with a built-in Qibla compass, Azkar reminders, and heart rate & SpO2 monitoring.',
    },
  },
  {
    id: 'faq-water',
    category: 'devices',
    question: { ar: 'هل خاتم جود لايت مقاوم للماء والغبار؟', en: 'Is Zikr Ring Jood Lite water and dust resistant?' },
    answer: {
      ar: 'نعم، خاتم جود لايت مقاوم للماء والغبار للاستخدام اليومي الطبيعي.',
      en: 'Yes, Zikr Ring Jood Lite is water and dust resistant for everyday wear.',
    },
  },
  {
    id: 'faq-warranty-details',
    category: 'warranty',
    question: { ar: 'ما هي شروط الضمان والاستبدال؟', en: 'What is covered under the warranty?' },
    answer: {
      ar: 'تأتي أجهزة iQibla بضمان على القطعة نفسها ضد عيوب الصناعة لراحة بالك. الضمان لا يشمل الفقد أو الكسر الناتج عن سوء الاستخدام.',
      en: 'iQibla devices carry a genuine warranty covering hardware manufacturing defects on the device itself. Loss and accidental misuse are excluded.',
    },
  },
];

export const POLICY_SECTIONS: Record<
  'privacy' | 'terms' | 'shipping-returns',
  {
    title: LocalizedText;
    subtitle: LocalizedText;
    updatedAt: LocalizedText;
    sections: Array<{ heading: LocalizedText; body: LocalizedText }>;
  }
> = {
  privacy: {
    title: { ar: 'سياسة الخصوصية', en: 'Privacy Policy' },
    subtitle: {
      ar: 'نلتزم بحماية بياناتك الشخصية واستخدامها فقط لإتمام طلباتك وتحسين تجربتك.',
      en: 'We respect your privacy and collect only the essentials needed to fulfill your order.',
    },
    updatedAt: { ar: 'آخر تحديث: ديسمبر 2026', en: 'Last updated: December 2026' },
    sections: [
      {
        heading: { ar: 'البيانات التي نجمعها', en: 'Information We Collect' },
        body: {
          ar: 'عند إتمام الطلب بنظام الدفع عند الاستلام، نطلب الاسم الكامل، رقم الهاتف، المحافظة، والعنوان التفصيلي فقط لتنسيق التوصيل. لا نطلب إنشاء حساب أو حفظ بطاقات بنكية.',
          en: 'When placing a Cash on Delivery order, we request only your full name, phone number, governorate, and delivery address. No account credentials or payment card details are collected.',
        },
      },
      {
        heading: { ar: 'التخزين المحلي في هذه النسخة', en: 'Local Browser Storage' },
        body: {
          ar: 'في هذه النسخة الأمامية من المنصة، تُحفظ سلة التسوق وتفضيلات اللغة والطلبات التجريبية محلياً داخل متصفحك فقط ولا تُرسل إلى خادم خارجي لحين تفعيل الربط البرمجي الرسمي.',
          en: 'In this frontend preview, your bag, language preference, and demo order records are stored locally in your browser until live backend API integration is enabled.',
        },
      },
      {
        heading: { ar: 'التواصل بشأن بياناتك', en: 'Privacy Inquiries' },
        body: {
          ar: 'يمكنك التواصل معنا عبر صفحة الدعم لحذف أو تعديل أي بيانات مرتبطة بطلبك بمجرد تفعيل نظام خدمة العملاء المباشر.',
          en: 'Reach out via our Support page to request updates or deletion of any order details once live customer service endpoints are connected.',
        },
      },
    ],
  },
  terms: {
    title: { ar: 'الشروط والأحكام', en: 'Terms & Conditions' },
    subtitle: {
      ar: 'توضح هذه الشروط طريقة الطلب والتسعير والضمان في متجر iQibla مصر.',
      en: 'Clear guidelines governing orders, pricing, and warranty coverage for iQibla Egypt.',
    },
    updatedAt: { ar: 'آخر تحديث: ديسمبر 2026', en: 'Last updated: December 2026' },
    sections: [
      {
        heading: { ar: 'المنتجات والأسعار', en: 'Products & Pricing' },
        body: {
          ar: 'أسعار الأجهزة الأساسية (خاتم جود لايت وكيو وتش اس 6) بالجنيه المصري. أي باقات ترويجية أو إكسسوارات أو رسوم شحن مميزة بعلامة «تجريبي» هي قيم قابلة للتحديث عند الربط الرسمي.',
          en: 'Core device prices (Zikr Ring Jood Lite and Qwatch S6 Lite) are displayed in Egyptian Pounds (EGP). Items or shipping rates marked as demo are configurable placeholders pending live backend integration.',
        },
      },
      {
        heading: { ar: 'الضمان', en: 'Warranty Scope' },
        body: {
          ar: 'يشمل الضمان عيوب الصناعة في الجهاز نفسه ولا يشمل الفقدان أو الأضرار الناتجة عن الاستخدام غير السليم.',
          en: 'Warranty covers manufacturing defects on the device itself and excludes loss, theft, or misuse.',
        },
      },
      {
        heading: { ar: 'الدفع عند الاستلام', en: 'Cash on Delivery' },
        body: {
          ar: 'يتم تأكيد الطلب عبر بيانات التواصل المدخلة ويُسدد المبلغ نقداً لشركة التوصيل عند الاستلام.',
          en: 'Orders are paid in cash upon arrival directly to the delivery courier once live dispatch is active.',
        },
      },
    ],
  },
  'shipping-returns': {
    title: { ar: 'الشحن والاسترجاع', en: 'Shipping & Returns' },
    subtitle: {
      ar: 'تفاصيل التوصيل بين المحافظات المصرية وسياسة الاستبدال والضمان.',
      en: 'Delivery coverage across Egyptian governorates and our device guarantee policy.',
    },
    updatedAt: { ar: 'آخر تحديث: ديسمبر 2026', en: 'Last updated: December 2026' },
    sections: [
      {
        heading: { ar: 'تكلفة ومدة الشحن', en: 'Shipping Rates & Timelines' },
        body: {
          ar: 'تُحسب تكلفة الشحن تلقائياً عند اختيار المحافظة في صفحة إتمام الطلب. القيم المعروضة حالياً هي جدول إعدادات تقديري مهيأ للربط المباشر بأسعار شركة الشحن الرسمية.',
          en: 'Shipping fees calculate dynamically from your selected governorate at checkout. The rates shown in this build are clearly marked configurable estimates ready to sync with official courier rates.',
        },
      },
      {
        heading: { ar: 'الاستبدال والفحص', en: 'Inspection & Returns' },
        body: {
          ar: 'يرجى فحص المنتج عند الاستلام للتأكد من مطابقة اللون والموديل والمقاس. في حال وجود عيب تصنيع، يغطي الضمان فحص القطعة واستبدالها وفق شروط الضمان الرسمية.',
          en: 'Please verify your selected model, finish, and ring size upon delivery. Manufacturing defects are handled through our official warranty replacement process.',
        },
      },
      {
        heading: { ar: 'حالات الاستثناء', en: 'Exclusions' },
        body: {
          ar: 'لا يشمل الضمان فقدان الجهاز أو التلف الناتج عن السقوط أو التعرض لظروف غير مخصصة له.',
          en: 'The warranty covers the device itself and does not include loss or accidental damage.',
        },
      },
    ],
  },
};
