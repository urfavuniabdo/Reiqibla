# iQibla Egypt

متجر إلكتروني لمنتجات iQibla في مصر: خواتم تسبيح ذكية وساعات Qwatch، مع لوحة إدارة (CMS) للتحكم في كل المحتوى.

- الواجهة عربية أولاً (RTL) مع دعم كامل للإنجليزية.
- الدفع عند الاستلام (Cash on Delivery) مع أسعار شحن لكل محافظة.
- لوحة إدارة على `/Admin` تتحكم في الثيم، النصوص، الأقسام، المنتجات، السكشنات، والصور.
- واجهة أمامية React + خلفية ASP.NET Core (.NET 10) + SQL Server.

---

## المنتجات

| المنتج | الفئة | السعر |
| --- | --- | --- |
| Zikr Ring Jood Lite (خاتم جود لايت) | خاتم تسبيح ذكي | 1,200 ج.م |
| Qwatch S6 Lite | ساعة ذكية | 1,899 ج.م |
| Complete Faith Duo (باقة الخاتم + الساعة) | باقة | 2,899 ج.م بدلاً من 3,099 ج.م |
| iQibla Magnetic Cable | إكسسوار | 249 ج.م (سعر تجريبي) |

أسعار الباقة والإكسسوار مُعلَّمة في الكود كأسعار تجريبية (`isDemoPricing`) وقابلة للتعديل من لوحة الإدارة.

---

## المميزات

### المتجر
- صفحة رئيسية مبنية من سكشنات ديناميكية تُدار من لوحة الإدارة (Hero، شبكة عروض، شريط سينمائي، CTA).
- 3 أقسام رئيسية: الساعات (`watches`)، خواتم التسبيح (`tasbih-rings`)، إكسسوارات أخرى (`other-accessories`).
- صفحة تجربة لكل منتج: اختيار اللون والمقاس، معرض صور، قصص المميزات، المواصفات، الأسئلة الشائعة، ومنتجات ذات صلة.
- صفحات شراء مباشرة (`/buy/:slug`) وصفحة مقارنة (`/compare`).
- بحث فوري، سلة جانبية (Drawer)، ومعاينة سريعة للمنتج.
- دفع من خطوة واحدة: الاسم، الموبايل المصري (010/011/012/015)، المحافظة، العنوان.
- صفحة تأكيد برقم طلب قابل للنسخ، وصفحة تتبع برقم الطلب.
- الشحن مجاني عند تجاوز 3,000 ج.م، وإلا يُحسب حسب المحافظة (26 محافظة).

### لوحة الإدارة `/Admin`
- تسجيل دخول بحساب الأدمن (عند الربط بالخلفية)، أو وضع معاينة محلي بدون خادم.
- **Overview**: ملخص المحتوى.
- **Sections**: إضافة وتعديل وترتيب وإخفاء سكشنات الصفحات (الرئيسية، الأقسام، Ecosystem، About).
- **Products**: إضافة وتعديل المنتجات: الألوان، الأسعار، المقاسات، الصور، القصص، المواصفات، الأسئلة الشائعة.
- **Categories**: تعديل الأقسام وترتيبها وإخفاؤها وربط المنتجات بها.
- **Brand**: تغيير ألوان الثيم (تُطبَّق فوراً كمتغيرات CSS) ونصوص الموقع وشريط الإعلان وبيانات التواصل.
- **Media**: مكتبة صور + رفع صور جديدة.
- **Backup**: تصدير واستيراد حالة الـ CMS كاملة بصيغة JSON، وإعادة التعيين للافتراضي.

---

## التقنيات

**الواجهة الأمامية**
- React 19 + TypeScript + Vite 8
- Tailwind CSS 4 (الإعداد داخل `src/index.css`)
- lucide-react للأيقونات

**الخلفية (`backend/`)**
- ASP.NET Core Web API على .NET 10
- Entity Framework Core + Microsoft SQL Server
- JWT Bearer للمصادقة + BCrypt لهاش كلمات السر
- Scalar / OpenAPI للتوثيق في بيئة التطوير

---

## هيكل المشروع

```
.
├── index.html
├── vite.config.ts
├── .env.example
├── src/
│   ├── main.tsx                 نقطة الدخول
│   ├── App.tsx                  مزوّدات الحالة + موجّه الصفحات
│   ├── index.css                إعداد Tailwind والثيم والحركات
│   ├── assets/images/           صور المنتجات والأقسام
│   ├── components/              الهيدر، الفوتر، السلة، البحث، المعاينة السريعة...
│   │   └── admin/               محررات لوحة الإدارة (منتج، سكشن، قسم، ميديا)
│   ├── config/
│   │   ├── integration.ts       مفاتيح التخزين المحلي + طلب تتبع تجريبي
│   │   └── shipping.ts          محافظات مصر وأسعار الشحن
│   ├── context/
│   │   ├── AppContext.tsx       اللغة، التوجيه، السلة، الطلبات
│   │   └── CmsContext.tsx       حالة الـ CMS والمصادقة والحفظ
│   ├── data/
│   │   ├── products.ts          بيانات المنتجات الافتراضية
│   │   ├── categories.ts        الأقسام الثلاثة
│   │   ├── cmsDefaults.ts       حالة CMS الافتراضية (ثيم، نصوص، سكشنات، ميديا)
│   │   └── content.ts           مميزات، أسئلة شائعة، محتوى ثابت
│   ├── i18n/translations.ts     كل نصوص الواجهة (ar / en)
│   ├── pages/                   صفحات المتجر + AdminPage
│   ├── services/cmsApi.ts       نداءات HTTP للخلفية + تخزين محلي
│   ├── types/                   أنواع TypeScript (store.ts، cms.ts)
│   └── utils/
│       ├── router.ts            توجيه بالـ hash + دعم /Admin
│       ├── commerce.ts          حساب السلة والشحن والتحقق من رقم الموبايل
│       ├── format.ts            تنسيق العملة والتاريخ
│       └── *.test.ts            اختبارات الوحدة
└── backend/
    ├── Program.cs               إعداد التطبيق، JWT، CORS، SPA fallback
    ├── Controllers/             AuthController، CmsController، AdminController
    ├── Data/                    AppDbContext، DbSeeder
    ├── Models/                  الكيانات و DTOs
    ├── Services/                JwtTokenService، UrlValidation
    ├── Migrations/001_InitialCreate.sql
    ├── appsettings.json
    └── iQibla.Api.csproj
```

---

## المسارات (Routes)

التوجيه يستخدم مسارات المتصفح العادية. الروابط القديمة التي تبدأ بـ `/#/` تتحول تلقائياً إلى المسار المقابل. عند النشر على استضافة ثابتة، يجب توجيه مسارات التطبيق إلى `index.html` عند إعادة التحميل. إعداد Render في `render.yaml` يتضمن هذا التوجيه.

| المسار | الصفحة |
| --- | --- |
| `/` | الرئيسية |
| `/category/watches` \| `/category/tasbih-rings` \| `/category/other-accessories` | صفحات الأقسام |
| `/zikr-ring`، `/qwatch` | صفحات تجربة المنتج |
| `/product/:slug` | صفحة أي منتج |
| `/buy/:slug` | صفحة الشراء المباشر |
| `/shop`، `/shop?category=:category` | المتجر مع الفلاتر |
| `/compare` | مقارنة المنتجات |
| `/ecosystem` | مميزات المنظومة |
| `/cart`، `/checkout` | السلة والدفع |
| `/confirmation/:orderNumber` | تأكيد الطلب |
| `/tracking`، `/tracking/:orderNumber` | تتبع الطلب |
| `/about` | من نحن |
| `/support`، `/support/faq` \| `contact` \| `shipping` | الدعم |
| `/policy/privacy` \| `terms` \| `shipping-returns` | السياسات |
| `/search?q=` | نتائج البحث |
| `/Admin` | لوحة الإدارة |

---

## التشغيل المحلي

### 1. الواجهة الأمامية

المتطلبات: Node.js 20 أو أحدث.

```bash
npm install
npm run dev
```

ثم افتح `http://127.0.0.1:3000`.

أوامر أخرى:

```bash
npm run build     # بناء الإنتاج في dist/
npm run preview   # معاينة بناء الإنتاج
npm run lint      # فحص الأنواع بـ tsc
npm run clean     # حذف dist/
```

### 2. وضعان للبيانات

**وضع المعاينة المحلية (الافتراضي)** — عندما يكون `VITE_API_BASE_URL` فارغاً:
- كل إعدادات الـ CMS تُحفظ في `localStorage` تحت المفتاح `iqibla_cms_state_v1`.
- السلة والطلبات واللغة تُحفظ في `localStorage` أيضاً.
- لوحة `/Admin` تفتح بزر "دخول إلى لوحة التحكم (/Admin)" بدون خادم.
- يمكن تصدير الحالة من **Backup → Export JSON** واستيرادها لاحقاً على الخادم.

**وضع الخلفية (API)** — عندما تضبط `VITE_API_BASE_URL` في `.env.local`:
- الواجهة تقرأ من `GET /api/cms` وتحفظ عبر `PUT /api/admin/cms` بتوكن JWT.
- `/Admin` يطلب تسجيل دخول عبر `POST /api/auth/login`.
- رفع الصور يذهب إلى `POST /api/admin/media/upload`.

### 3. الخلفية (.NET 10 + SQL Server)

المتطلبات: .NET 10 SDK و SQL Server.

```bash
cd backend
dotnet restore
dotnet run --urls http://localhost:5080
```

اضبط متغيرات البيئة قبل التشغيل:

```bash
ConnectionStrings__DefaultConnection="Server=YOUR_HOST;Database=iQiblaEgyptCms;User Id=YOUR_USER;Password=YOUR_PASS;TrustServerCertificate=True;"
Jwt__SecretKey="A_RANDOM_SECRET_AT_LEAST_32_CHARS_LONG"
AdminBootstrap__Email="admin@example.com"
AdminBootstrap__Password="A_STRONG_ADMIN_PASSWORD"
Cors__AllowedOrigins__0="http://127.0.0.1:3000"
```

نشر الواجهة على الخلفية:

```bash
VITE_API_BASE_URL="" npm run build
cp -r dist/* backend/wwwroot/
```

تفاصيل الخلفية موجودة في [`backend/README.md`](backend/README.md).

### 4. الاختبارات

توجد اختبارات وحدة في `src/utils` تستخدم `node:test` (منطق السلة والشحن، التحقق من رقم الموبايل، التوجيه، وفلاتر الروابط):

```bash
node --import tsx --test src/utils/commerce.test.ts src/utils/cms.test.ts
```

---

## نقاط نهاية الخلفية

| الطريقة | المسار | الوصف | المصادقة |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | تسجيل دخول الأدمن وإرجاع توكن JWT | لا |
| GET | `/api/cms` | كل حالة الـ CMS (ثيم، نصوص، أقسام، منتجات، سكشنات، ميديا) | لا |
| PUT | `/api/admin/cms` | حفظ حالة الـ CMS كاملة | نعم (Admin) |
| POST | `/api/admin/media/upload` | رفع صورة (حتى 5 ميجابايت) | نعم (Admin) |
| GET | `/api/admin/orders` | آخر 200 طلب | نعم (Admin) |
| PATCH | `/api/admin/orders/{orderNumber}/status` | تحديث حالة الطلب | نعم (Admin) |
| POST | `/api/orders` | إنشاء طلب | لا |
| GET | `/api/orders/{orderNumber}` | تتبع طلب | لا |

حالات الطلب المقبولة: `confirmed`، `preparing`، `dispatched`، `out-for-delivery`، `delivered`، `cancelled`.

---

## ملاحظات مهمة

- **الدفع حالياً محلي بالكامل.** صفحة الدفع تحفظ الطلب في `localStorage` وتولّد رقماً بصيغة `IQB-YYMMDD-XXXX`، ولا ترسل الطلب إلى `/api/orders` بعد. الدفع عند الاستلام فقط.
- **التتبع محلي أيضاً.** يبحث في الطلبات المحفوظة في المتصفح، ويوجد طلب تجريبي للتجربة برقم `IQB-DEMO-1042`.
- **أسعار الشحن تقديرية** ومُعرَّفة في `src/config/shipping.ts`. يمكن تعديلها أو ربطها بشركة شحن لاحقاً.
- **قاعدة البيانات.** ملف `backend/Migrations` يحتوي على سكربت SQL واحد لإنشاء الجداول، بينما `Program.cs` يستخدم `Database.MigrateAsync()`. شغّل السكربت يدوياً على SQL Server أو أضف EF Core migrations قبل أول تشغيل.
- **صور المنتجات** تُشار إليها بمسارات جذرية مثل `/src/assets/images/...`. إعداد Vite ينسخ مجلد `src/assets` إلى `dist` أثناء البناء حتى تعمل هذه المسارات في الإنتاج.
- **رابط النشرة البريدية** في الفوتر يحفظ الإيميلات في `localStorage` فقط (بدون خادم).
- أيقونات وألوان الثيم الافتراضية معرّفة في `src/index.css` و `src/data/cmsDefaults.ts`، ويمكن تغييرها مباشرة من تبويب **Brand** في لوحة الإدارة.
