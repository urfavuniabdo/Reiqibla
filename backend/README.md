# تشغيل ونشر iQibla Egypt

الخلفية مبنية بـ ASP.NET Core 10 وEntity Framework Core 10 مع SQL Server. الموقع React وVite. تستخدم لوحة الإدارة جداول المنتجات والألوان والصفحات والسيكشنات وتعديلات المحتوى والوسائط في SQL.

## التشغيل المحلي

يلزم Node.js 22 و.NET 10 SDK ونسخة SQL Server متاحة. من جذر المشروع شغّل `npm ci`.

اضبط متغيرات البيئة في نافذة PowerShell الخاصة بتشغيل API. استبدل القيم التوضيحية ببيانات بيئتك.

```powershell
$env:ConnectionStrings__DefaultConnection = "Server=YOUR_HOST;Database=iQiblaEgyptCms;User Id=YOUR_USER;Password=YOUR_PASSWORD;TrustServerCertificate=True"
$env:Jwt__SecretKey = "YOUR_APPLICATION_SECRET_OF_AT_LEAST_32_CHARACTERS"
$env:AdminBootstrap__Email = "admin@example.com"
$env:AdminBootstrap__Password = "YOUR_INITIAL_ADMIN_PASSWORD"
$env:Media__Root = "D:\iqibla-data\uploads"
npm run api
```

تعمل API على `http://127.0.0.1:8103`. يطبّق التطبيق ترحيلات EF عند التشغيل. في نافذة ثانية شغّل `npm run dev:api` ثم افتح `http://127.0.0.1:8102/admin`.

لو مشروع المرجع شغال على نفس المنافذ، اضبط `IQIBLA_API_PORT` و`IQIBLA_WEB_PORT` لمنافذ متاحة في نافذتي التشغيل. يمكن تحديد عنوان API للواجهة مباشرة عبر `IQIBLA_API_TARGET`. لاستخدام SDK محدد اضبط `IQIBLA_DOTNET` على مسار ملف dotnet التنفيذي.

يمكن تشغيل SQL Server 2022 محليًا بواسطة `docker compose -f server/docker-compose.yml up -d` بعد ضبط `ACCEPT_EULA` و`MSSQL_SA_PASSWORD` لبيئة التطوير. المنفذ الافتراضي 14334 ويمكن تغييره بمتغير `IQIBLA_SQL_PORT`. استخدم قاعدة بيانات مستقلة لهذا المشروع.

## النشر على السيرفر

للنشر بخدمتين مثل المرجع، شغّل `npm run publish:split`. تُنشر API في `artifacts/api` وتبقى ملفات الواجهة في `dist`. شغّل `dotnet iQibla.Api.dll` من مجلد API واضبط عنوان الاستماع، ثم شغّل `npm run start` من جذر الواجهة. يمرّر خادم الواجهة طلبات API والوسائط إلى `IQIBLA_API_TARGET`.

للنشر بخدمة واحدة شغّل `npm run publish:server`. الناتج في `artifacts/server` ويشمل API وملفات الواجهة في `wwwroot`. يمكن أيضًا بناء صورة Docker باستخدام `Dockerfile`.

اضبط `Media__Root` على مجلد دائم خارج ملفات النشر. احتفظ بنسخة قاعدة البيانات ومجلد الوسائط معًا عند النقل. تشير سجلات الصور إلى الملفات الموجودة في المجلد.

يستخدم بناء الإنتاج API من نفس عنوان الموقع تلقائيًا. إذا كانت الواجهة وAPI على عنوانين مختلفين، اضبط `VITE_API_BASE_URL` وقت بناء الواجهة. لتشغيل الواجهة الثابتة محليًا على 8102 بجانب API استخدم `npm run build` ثم `npm run start`.

اجعل اسم قاعدة البيانات مختلفًا عن قاعدة مشروع `D:\IQIBLA-EG` عند استضافة المشروعين على نفس SQL Server. ترحيلات هذا المشروع مخصصة لقاعدته. خذ نسخة احتياطية من أي قاعدة موجودة قبل الترحيل.

## المحتوى

- يملك `ProductFamily` السعر المشترك، وترتبط به `ProductVariant` للألوان والصور.
- تحفظ `SitePage` و`ContentSection` ترتيب الأقسام ونصوصها وروابطها ووسائطها.
- تحفظ `ContentOverride` إعدادات الموقع والحقول الإضافية والترجمات، وتحتفظ `MediaAsset` بسجلات ملفات الوسائط.
- عند أول تشغيل، تُستورد بيانات CMS القديمة إن وجدت. وإلا تُزرع بيانات البداية المضمنة مرة واحدة. بعد ذلك تُقرأ التعديلات من SQL.
- تعرض لوحة `/admin` محررات المنتجات والأقسام والصور والنصوص والألوان. محرر الأقسام يعرض معاينة للتغييرات قبل الحفظ.

تتوفر واجهات القراءة `/api/catalog` و`/api/site-config` و`/api/content/{page}` و`/api/pages/{slug}` و`/api/media`، وتوجد واجهات الإدارة المقابلة للمجموعات والألوان والصفحات والوسائط. تحتفظ واجهة React بمسار `/api/cms` لتجميع بيانات العرض.

## فحص البناء

```powershell
npm run lint
npm run build
dotnet build backend/iQibla.Api.csproj
```

اختبر اتصال SQL وتسجيل الدخول وحفظ قسم ورفع صورة على بيئة النشر قبل فتح الموقع للزوار.
