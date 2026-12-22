import type { CategoryDefinition, CategorySlug, Product } from '../types/store';
import { CONCEPT_MEDIA, getProductBySlug } from './products';

/**
 * Single source of truth for the three official iQibla storefront categories.
 * Each category carries its own distinct collection-level visual and editorial
 * narrative — deliberately separated from the individual product hero pages.
 */
export const CATEGORIES: CategoryDefinition[] = [
  {
    id: 'watches',
    slug: 'watches',
    code: '01 · Watches',
    tone: 'light',
    heroImage: CONCEPT_MEDIA.categoryWatchesGallery,
    heroObjectPosition: 'object-center',
    secondaryImage: CONCEPT_MEDIA.watchCompassBrass,
    name: {
      ar: 'الساعات',
      en: 'Watches',
    },
    eyebrow: {
      ar: 'مجموعة الساعات · iQibla',
      en: 'Watches Collection · iQibla',
    },
    headline: {
      ar: 'إيقاع الوقت. بلغة السكينة.',
      en: 'Time, composed in stillness.',
    },
    description: {
      ar: 'مجموعة الساعات الذكية المصممة لتنظيم يومك حول مواقيت الصلاة والقبلة والوضوح اليومي الهادئ.',
      en: 'A curated line of smart timepieces shaped around daily prayer rhythm, Qibla clarity, and quiet wrist presence.',
    },
    editorialChapter: {
      kicker: {
        ar: 'رؤية الفئة',
        en: 'Collection Vision',
      },
      title: {
        ar: 'مساحة واحدة تجمع الدقة بالهدوء.',
        en: 'Precision designed without distraction.',
      },
      body: {
        ar: 'صُممت فئة ساعات iQibla لتُعيد تعريف علاقتك بالوقت على معصمك — بعيداً عن الإشعارات المشتتة، وأقرب إلى مواقيت صلاتك واتجاه قبلتك.',
        en: 'Every iQibla timepiece is conceived to bring calm clarity to your wrist — free from noisy distractions and centered around prayer and Qibla.',
      },
    },
    productSlugs: ['qwatch-s6-lite'],
  },
  {
    id: 'tasbih-rings',
    slug: 'tasbih-rings',
    code: '02 · Tasbih Rings',
    tone: 'dark',
    heroImage: CONCEPT_MEDIA.categoryRingsObsidian,
    heroObjectPosition: 'object-[50%_72%]',
    secondaryImage: CONCEPT_MEDIA.ringTactileLight,
    name: {
      ar: 'خواتم التسبيح',
      en: 'Tasbih Rings',
    },
    eyebrow: {
      ar: 'مجموعة خواتم التسبيح · iQibla',
      en: 'Tasbih Rings Collection · iQibla',
    },
    headline: {
      ar: 'الذكر بين يديك. بخفة مطلقة.',
      en: 'Remembrance, shaped for your hand.',
    },
    description: {
      ar: 'مجموعة خواتم التسبيح الذكية المصممة للعدّ الهادئ والدقة اللمسية في أي لحظة ومكان.',
      en: 'A dedicated family of featherlight smart tasbih rings crafted for quiet tactile counting wherever your day leads.',
    },
    editorialChapter: {
      kicker: {
        ar: 'هوية الفئة',
        en: 'Collection Craft',
      },
      title: {
        ar: 'حضور هادئ في أصغر تفصيلة.',
        en: 'Quiet focus in its purest form.',
      },
      body: {
        ar: 'تجمع فئة خواتم التسبيح بين خفة الارتداء طوال اليوم، دقة الاستجابة اللمسية، والبساطة الهندسية لتجعل الذكر عادة سلسة دون أي تشتيت.',
        en: 'Our tasbih rings unite all-day comfort, balanced tactile feedback, and restrained geometry so daily remembrance feels effortless.',
      },
    },
    productSlugs: ['zikr-ring-jood-lite'],
  },
  {
    id: 'other-accessories',
    slug: 'other-accessories',
    code: '03 · Other Accessories',
    tone: 'sand',
    heroImage: CONCEPT_MEDIA.accessoryStudioStill,
    heroObjectPosition: 'object-[50%_72%]',
    name: {
      ar: 'مستلزمات أخرى',
      en: 'Other Accessories',
    },
    eyebrow: {
      ar: 'مستلزمات iQibla · قيد التجهيز',
      en: 'iQibla Essentials · In Preparation',
    },
    headline: {
      ar: 'تفاصيل تُكمّل التجربة.',
      en: 'Considered essentials, coming soon.',
    },
    description: {
      ar: 'مساحة مخصصة للمستلزمات والملحقات الرسمية المتوافقة مع أجهزة iQibla فور اعتمادها وإضافتها إلى المتجر.',
      en: 'A dedicated space reserved for official iQibla essentials and accessories as they are curated and introduced.',
    },
    emptyState: {
      kicker: {
        ar: 'قيد الإعداد',
        en: 'Being Curated',
      },
      title: {
        ar: 'يتم تجهيز هذه الفئة حالياً.',
        en: 'This collection is currently being prepared.',
      },
      body: {
        ar: 'نحرص على عرض المستلزمات والملحقات الرسمية فقط بعد اعتماد مواصفاتها وتوفرها الفعلي. لا توجد منتجات مضافة في هذه الفئة حالياً.',
        en: 'Only verified official accessories with confirmed specifications and availability will appear here. No items have been added to this category yet.',
      },
      hint: {
        ar: 'يمكنك في الوقت الحالي استكشاف الساعات وخواتم التسبيح المتوفرة للطلب المباشر.',
        en: 'In the meantime, explore our Watches and Tasbih Rings available to order today.',
      },
    },
    // Intentionally empty — no invented products, prices, or specs.
    productSlugs: [],
  },
];

export function getCategoryBySlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.slug === slug);
}

export function getProductsForCategory(category: CategoryDefinition): Product[] {
  return category.productSlugs
    .map((slug) => getProductBySlug(slug))
    .filter((p): p is Product => Boolean(p));
}

export function getCategoryForProductSlug(slug: string): CategoryDefinition | undefined {
  return CATEGORIES.find((c) => c.productSlugs.includes(slug));
}

export const CATEGORY_ROUTE_MAP: Record<CategorySlug, { name: 'category'; slug: CategorySlug }> = {
  watches: { name: 'category', slug: 'watches' },
  'tasbih-rings': { name: 'category', slug: 'tasbih-rings' },
  'other-accessories': { name: 'category', slug: 'other-accessories' },
};
