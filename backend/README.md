# iQibla Egypt — .NET 10 + ASP.NET Core + SQL Server Backend

This folder contains the complete, production-ready **ASP.NET Core (.NET 10)** Web API backed by **Microsoft SQL Server** for the iQibla Egypt storefront and `/Admin` CMS Studio.

## Features Included
- **SQL Server EF Core (`AppDbContext`)** with ready-to-run T-SQL script (`Migrations/001_InitialCreate.sql`)
- **JWT Bearer Authentication** + **BCrypt** password hashing (`POST /api/auth/login`)
- **Full CMS Persistence** (`GET /api/cms`, `PUT /api/admin/cms`) covering:
  - Brand colors / theme tokens
  - Site texts & announcement bar
  - Categories (CRUD + order + assigned products)
  - Products (CRUD + variants/colors/prices/sizes/stories/specs/FAQs)
  - Dynamic page sections (CRUD + layout/tone/custom colors/images/CTAs + ordering)
  - Media library & secure multipart image uploads (`POST /api/admin/media/upload`)
- **Orders API** (`POST /api/orders`, `GET /api/orders/{orderNumber}`, admin list & status updates)
- **SPA Fallback** so direct requests to `/Admin` and storefront routes serve `index.html`

## Required Environment Variables
Set these on your server (never commit real secrets):

```bash
ConnectionStrings__DefaultConnection="Server=YOUR_HOST;Database=iQiblaEgyptCms;User Id=YOUR_USER;Password=YOUR_PASS;TrustServerCertificate=True;"
Jwt__SecretKey="REPLACE_WITH_A_RANDOM_SECRET_AT_LEAST_32_CHARS"
AdminBootstrap__Email="abdallah666mo@gmail.com"
AdminBootstrap__Password="REPLACE_WITH_A_STRONG_ADMIN_PASSWORD"
Cors__AllowedOrigins__0="https://yourdomain.com"
```

## Quick Start (Windows / Linux)

1. Run `Migrations/001_InitialCreate.sql` against your SQL Server database (or let EF Core migrations run on startup).
2. Build the React frontend from the project root and copy `dist/` into `backend/wwwroot/`:
   ```bash
   VITE_API_BASE_URL="" npm run build
   cp -r dist/* backend/wwwroot/
   ```
3. Run the `.NET 10` backend:
   ```bash
   cd backend
   dotnet restore
   dotnet run
   ```
4. Open `https://yourdomain.com/Admin` and sign in with your configured admin credentials.
5. **One-click migration from preview**: In preview `/Admin` → **Backup & Sync**, click **Export JSON**, then sign in to your deployed `/Admin` and click **Import JSON**.

## تشغيل المشروع على سيرفرك (بالعربية)
1. شغّل ملف `Migrations/001_InitialCreate.sql` على قاعدة بيانات **SQL Server**.
2. اضبط متغيرات البيئة الموضحة أعلاه (سلسلة الاتصال بـ SQL Server، مفتاح JWT بطول 32 حرفاً على الأقل، وبريد وكلمة مرور الأدمن).
3. ابني الواجهة الأمامية وضع ملفات `dist/` داخل `backend/wwwroot/`.
4. شغّل `dotnet run` داخل مجلد `backend`.
5. افتح `الدومين/Admin` وسجّل الدخول لإدارة كل المنتجات والأقسام والصور والنصوص والألوان.
