import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Contrast,
  Database,
  FileText,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  Image as ImageIcon,
  LayoutDashboard,
  Layers,
  LogOut,
  Package,
  Palette,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import type { CmsCategory, CmsProduct, CmsSection, CmsSectionPageKey, CmsTheme } from '../types/cms';
import { useApp } from '../context/AppContext';
import { useCms } from '../context/CmsContext';
import { BrandMark } from '../components/BrandMark';
import { ProductEditor } from '../components/admin/ProductEditor';
import { SectionEditor } from '../components/admin/SectionEditor';
import { CategoryEditor } from '../components/admin/CategoryEditor';
import { AboutMediaEditor } from '../components/admin/AboutMediaEditor';
import { LocalPreviewBackup } from '../components/admin/LocalPreviewBackup';
import { CopyEditor } from '../components/admin/CopyEditor';
import { DimmingEditor } from '../components/admin/DimmingEditor';
import { getAboutMedia } from '../data/aboutMedia';
import { formatCurrency, t } from '../utils/format';
import { MediaThumb } from '../components/MediaThumb';
import { CmsSectionList } from '../components/CmsSectionList';
import { firstImageUrl, isVideoUrl, mediaListFrom } from '../utils/media';

type AdminTab = 'overview' | 'sections' | 'dimming' | 'products' | 'categories' | 'brand' | 'copy' | 'media' | 'backup';

const THEME_FIELDS: Array<{ key: keyof CmsTheme; labelAr: string; labelEn: string }> = [
  { key: 'obsidian', labelAr: 'الأسود الأساسي (Obsidian)', labelEn: 'Primary Obsidian' },
  { key: 'obsidianDeep', labelAr: 'الأسود العميق (Hero)', labelEn: 'Deep Obsidian' },
  { key: 'gold', labelAr: 'الذهبي الرئيسي (Gold)', labelEn: 'Primary Gold' },
  { key: 'goldLight', labelAr: 'الذهبي الفاتح', labelEn: 'Light Gold' },
  { key: 'goldInk', labelAr: 'الذهبي للنصوص', labelEn: 'Gold Ink' },
  { key: 'alabaster', labelAr: 'الخلفية العاجية (Alabaster)', labelEn: 'Alabaster Surface' },
  { key: 'canvas', labelAr: 'الأبيض النقي', labelEn: 'Canvas White' },
  { key: 'sand', labelAr: 'الرملي الدافئ (Sand)', labelEn: 'Warm Sand' },
  { key: 'inkMuted', labelAr: 'لون النص الثانوي', labelEn: 'Muted Text' },
];

export function AdminPage() {
  const { locale, isRtl, toggleLocale, navigate, showToast } = useApp();
  const {
    cms,
    authMode,
    session,
    saving,
    lastError,
    loginAdmin,
    enterLocalPreviewAdmin,
    logoutAdmin,
    upsertSection,
    deleteSection,
    reorderSections,
    upsertProduct,
    deleteProduct,
    upsertCategory,
    deleteCategory,
    updateTheme,
    updateSiteTexts,
    addMediaItem,
    uploadMediaFile,
    deleteMediaItem,
    resetToDefaults,
    exportJsonState,
    importJsonState,
  } = useCms();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [sectionPageFilter, setSectionPageFilter] = useState<CmsSectionPageKey>('home');
  const [editingProduct, setEditingProduct] = useState<CmsProduct | 'new' | null>(null);
  const [editingSection, setEditingSection] = useState<CmsSection | 'new' | null>(null);
  const [showPagePreview, setShowPagePreview] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CmsCategory | 'new' | null>(null);
  const [editingAboutMedia, setEditingAboutMedia] = useState(false);

  // Login state (for live .NET 10 API mode)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Brand / texts local draft
  const [themeDraft, setThemeDraft] = useState<CmsTheme>(cms.theme);
  const [textsDraft, setTextsDraft] = useState(cms.siteTexts);

  // Media add form
  const [newMediaTitle, setNewMediaTitle] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const uploadInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      await loginAdmin(email, password);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : isRtl ? 'بيانات الدخول غير صحيحة' : 'Invalid credentials');
    } finally {
      setLoginLoading(false);
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#05090D] text-white flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-3xl bg-[#0C141C] border border-white/[0.1] p-8 sm:p-10 space-y-6">
          <div className="flex items-center justify-between">
            <BrandMark className="text-xl" tone="light" />
            <button
              type="button"
              onClick={toggleLocale}
              className="text-xs font-medium text-white/70 hover:text-white"
            >
              {isRtl ? 'EN' : 'العربية'}
            </button>
          </div>

          <div>
            <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[#E3B657] mb-2">
              {isRtl ? 'لوحة الإدارة · CMS' : 'Admin Studio · CMS'}
            </p>
            <h1 className="font-editorial text-3xl leading-tight">
              {isRtl ? 'تحكم كامل في منصة iQibla.' : 'Control the entire iQibla storefront.'}
            </h1>
            <p className="mt-2 text-sm text-white/65 leading-relaxed">
              {authMode === 'api'
                ? isRtl
                  ? 'سجّل الدخول بحساب الأدمن للاتصال بخادم ASP.NET Core و SQL Server.'
                  : 'Sign in with your administrator credentials.'
                : isRtl
                  ? 'معاينة مباشرة للوحة التحكم — يمكنك تعديل كل الصور والنصوص والألوان وإضافة المنتجات والسيكشنات، وتصدير الإعدادات لخادم SQL Server.'
                  : 'Live Admin Studio preview — edit copy, colors, images, products, and sections, and export JSON for your SQL Server backend.'}
            </p>
          </div>

          {authMode === 'api' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              {loginError && (
                <div className="p-3 rounded-lg bg-[#9E2A2B]/20 border border-[#9E2A2B]/40 text-xs text-red-200">
                  {loginError}
                </div>
              )}
              <div>
                <label className="block text-xs text-white/70 mb-1.5">{isRtl ? 'البريد الإلكتروني' : 'Email'}</label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E0AC3E]"
                />
              </div>
              <div>
                <label className="block text-xs text-white/70 mb-1.5">{isRtl ? 'كلمة المرور' : 'Password'}</label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-4 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white focus:outline-none focus:border-[#E0AC3E]"
                />
              </div>
              <button
                type="submit"
                disabled={loginLoading}
                className="w-full h-11 rounded-full bg-[#E0AC3E] text-[#05090D] text-sm font-semibold hover:bg-[#E3B657] disabled:opacity-50 transition-colors"
              >
                {loginLoading ? '...' : isRtl ? 'تسجيل الدخول' : 'Sign in'}
              </button>
            </form>
          ) : (
            <div className="space-y-3">
              <button
                type="button"
                onClick={enterLocalPreviewAdmin}
                className="w-full h-11 rounded-full bg-[#E0AC3E] text-[#05090D] text-sm font-semibold hover:bg-[#E3B657] transition-colors"
              >
                {isRtl ? 'دخول إلى لوحة التحكم (/Admin)' : 'Open Admin Studio'}
              </button>
              <button
                type="button"
                onClick={() => navigate({ name: 'home' })}
                className="w-full h-11 rounded-full border border-white/20 text-white text-sm font-medium hover:bg-white/10 transition-colors"
              >
                {isRtl ? 'العودة إلى المتجر' : 'Back to Storefront'}
              </button>
            </div>
          )}
          {authMode === 'api' && <LocalPreviewBackup isRtl={isRtl} />}
        </div>
      </div>
    );
  }

  const pageSections = cms.sections
    .filter((s) => s.pageKey === sectionPageFilter)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const sortedProducts = [...cms.products].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedCategories = [...cms.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const selectedCategory = cms.categories.find((cat) => cat.slug === sectionPageFilter);
  const aboutMedia = getAboutMedia(cms.siteTexts.aboutMedia);

  const moveSection = async (idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= pageSections.length) return;
    const ids = pageSections.map((s) => s.id);
    [ids[idx], ids[targetIdx]] = [ids[targetIdx], ids[idx]];
    await reorderSections(sectionPageFilter, ids);
  };

  const handleExport = () => {
    const json = exportJsonState();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `iqibla-cms-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(isRtl ? 'تم تصدير ملف البيانات بنجاح' : 'CMS backup exported');
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (authMode === 'api' && !window.confirm(isRtl
      ? 'الاستيراد سيحدّث محتوى الموقع المشترك وقد يحذف عناصر غير موجودة في النسخة. هل تريد المتابعة؟'
      : 'Importing updates shared site content and may remove items missing from the backup. Continue?')) {
      e.target.value = '';
      return;
    }
    try {
      const text = await file.text();
      await importJsonState(text);
      showToast(isRtl ? 'تم استيراد البيانات بنجاح' : 'CMS backup imported');
    } catch (err) {
      showToast(err instanceof Error ? err.message : isRtl ? 'ملف غير صالح' : 'Invalid JSON file');
    } finally {
      e.target.value = '';
    }
  };

  const navItems: Array<{ id: AdminTab; labelAr: string; labelEn: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', labelAr: 'نظرة عامة', labelEn: 'Overview', icon: LayoutDashboard },
    { id: 'sections', labelAr: 'الأقسام والصفحات', labelEn: 'Sections', icon: Layers },
    { id: 'dimming', labelAr: 'التعتيم', labelEn: 'Dimming', icon: Contrast },
    { id: 'products', labelAr: 'المنتجات', labelEn: 'Products', icon: Package },
    { id: 'categories', labelAr: 'الفئات', labelEn: 'Categories', icon: FolderKanban },
    { id: 'brand', labelAr: 'الألوان والنصوص', labelEn: 'Brand & Copy', icon: Palette },
    { id: 'copy', labelAr: 'نصوص الواجهة', labelEn: 'Storefront Copy', icon: FileText },
    { id: 'media', labelAr: 'مكتبة الصور', labelEn: 'Media Library', icon: ImageIcon },
    { id: 'backup', labelAr: 'التصدير والربط', labelEn: 'Backup & Sync', icon: Database },
  ];

  const inputCls =
    'w-full h-10 px-3 rounded-lg bg-white border border-[#0C141C]/15 text-sm text-[#0C141C] focus:outline-none focus:border-[#E0AC3E]';

  return (
    <div className="min-h-screen bg-[#F2F2F2] text-[#0C141C] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 bg-[#0C141C] text-white flex flex-col justify-between shrink-0">
        <div>
          <div className="h-16 px-6 flex items-center justify-between border-b border-white/[0.08]">
            <button type="button" onClick={() => navigate({ name: 'home' })} className="text-start">
              <BrandMark className="text-[17px]" tone="light" />
            </button>
            <span className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#E3B657]">
              ADMIN
            </span>
          </div>

          <nav aria-label="Admin Navigation" className="p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setTab(item.id);
                    if (item.id === 'brand') {
                      setThemeDraft(cms.theme);
                      setTextsDraft(cms.siteTexts);
                    }
                  }}
                  className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#E0AC3E] text-[#05090D]'
                      : 'text-white/72 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{isRtl ? item.labelAr : item.labelEn}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex flex-col gap-2 p-4 border-t border-white/[0.08]">
          <button
            type="button"
            onClick={() => navigate({ name: 'home' })}
            className="h-10 px-4 rounded-xl bg-white/[0.08] text-white text-xs font-medium hover:bg-white/[0.14] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{isRtl ? 'معاينة المتجر المباشر' : 'View Storefront'}</span>
          </button>
          <div className="flex items-center justify-between pt-2 text-xs text-white/60">
            <button type="button" onClick={toggleLocale} className="hover:text-white">
              {isRtl ? 'English' : 'العربية'}
            </button>
            <button type="button" onClick={logoutAdmin} className="inline-flex items-center gap-1 hover:text-white">
              <LogOut className="w-3.5 h-3.5" />
              <span>{isRtl ? 'خروج' : 'Sign out'}</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 px-6 bg-white border-b border-[#0C141C]/[0.08] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-semibold text-[#0C141C] truncate">
              {isRtl
                ? navItems.find((n) => n.id === tab)?.labelAr
                : navItems.find((n) => n.id === tab)?.labelEn}
            </h1>
            <p className="text-[11px] text-[#6E6A66] truncate">
              {saving
                ? isRtl ? 'جاري حفظ التعديلات...' : 'Saving changes...'
                : `${isRtl ? 'آخر تحديث' : 'Last updated'}: ${new Date(cms.updatedAtIso).toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US')}`}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleLocale}
              className="lg:hidden h-9 px-3 rounded-lg border border-[#0C141C]/15 text-xs font-medium"
            >
              {isRtl ? 'EN' : 'AR'}
            </button>
            <button
              type="button"
              onClick={() => navigate({ name: 'home' })}
              className="h-9 px-4 rounded-full border border-[#0C141C]/15 text-xs font-semibold text-[#0C141C] hover:border-[#0C141C] inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isRtl ? 'المتجر' : 'Storefront'}</span>
            </button>
          </div>
        </header>

        <main className="p-5 sm:p-8 max-w-[1280px] w-full mx-auto space-y-6">
          {lastError && (
            <div className="p-3.5 rounded-xl bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 text-xs font-medium text-[#9E2A2B]">
              {lastError}
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { labelAr: 'المنتجات', labelEn: 'Products', value: cms.products.length, target: 'products' as AdminTab },
                  { labelAr: 'الأقسام والسيكشنات', labelEn: 'Sections', value: cms.sections.length, target: 'sections' as AdminTab },
                  { labelAr: 'الفئات', labelEn: 'Categories', value: cms.categories.length, target: 'categories' as AdminTab },
                  { labelAr: 'الصور في المكتبة', labelEn: 'Media Assets', value: cms.media.length, target: 'media' as AdminTab },
                ].map((stat) => (
                  <button
                    key={stat.target}
                    type="button"
                    onClick={() => setTab(stat.target)}
                    className="p-6 rounded-2xl bg-white border border-[#0C141C]/[0.08] text-start hover:border-[#E0AC3E] transition-colors"
                  >
                    <p className="text-xs font-medium text-[#6E6A66]">
                      {isRtl ? stat.labelAr : stat.labelEn}
                    </p>
                    <p className="mt-2 text-3xl font-semibold text-[#0C141C] tabular-nums">
                      {stat.value}
                    </p>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-6 rounded-2xl bg-white border border-[#0C141C]/[0.08] space-y-4">
                  <h2 className="text-sm font-semibold text-[#0C141C]">
                    {isRtl ? 'إجراءات سريعة' : 'Quick Actions'}
                  </h2>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setTab('products');
                        setEditingProduct('new');
                      }}
                      className="h-10 px-5 rounded-full bg-[#0C141C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isRtl ? 'إضافة منتج' : 'Add Product'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setTab('sections');
                        setEditingSection('new');
                      }}
                      className="h-10 px-5 rounded-full bg-[#E0AC3E] text-[#05090D] text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{isRtl ? 'إضافة سيكشن' : 'Add Section'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setThemeDraft(cms.theme);
                        setTextsDraft(cms.siteTexts);
                        setTab('brand');
                      }}
                      className="h-10 px-5 rounded-full border border-[#0C141C]/20 text-xs font-semibold text-[#0C141C]"
                    >
                      {isRtl ? 'تغيير الألوان والنصوص' : 'Edit Colors & Copy'}
                    </button>
                  </div>
                </div>

                <div className="p-6 rounded-2xl bg-[#0C141C] text-white space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E3B657]">
                    {isRtl ? 'الربط مع سيرفرك (.NET 10 + SQL Server)' : 'Backend (.NET 10 + SQL Server)'}
                  </p>
                  <p className="text-sm text-white/78 leading-relaxed">
                    {isRtl
                      ? 'تم تجهيز الباك اند الكامل داخل مجلد /backend بملفات ASP.NET Core 10 و EF Core و SQL Server و JWT Auth ليعمل مباشرة على سيرفرك.'
                      : 'The full ASP.NET Core 10 + SQL Server API is included in /backend, ready to deploy and connect via VITE_API_BASE_URL.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* DIMMING */}
          {tab === 'dimming' && <DimmingEditor isRtl={isRtl} />}

          {/* SECTIONS */}
          {tab === 'sections' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {(
                    [
                      ['home', 'الرئيسية', 'Home'],
                      ['watches', 'الساعات', 'Watches'],
                      ['tasbih-rings', 'خواتم التسبيح', 'Tasbih Rings'],
                      ['other-accessories', 'مستلزمات أخرى', 'Accessories'],
                      ['ecosystem', 'المنظومة', 'Ecosystem'],
                      ['about', 'عن iQibla', 'About'],
                    ] as const
                  ).map(([key, arLabel, enLabel]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSectionPageFilter(key)}
                      className={`h-9 px-4 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                        sectionPageFilter === key
                          ? 'bg-[#0C141C] text-white'
                          : 'bg-white border border-[#0C141C]/12 text-[#6E6A66] hover:text-[#0C141C]'
                      }`}
                    >
                      {isRtl ? arLabel : enLabel}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setEditingSection('new')}
                  className="h-10 px-5 rounded-full bg-[#E0AC3E] text-[#05090D] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isRtl ? 'إضافة سيكشن جديد' : 'Add Section'}</span>
                </button>
              </div>

              {sectionPageFilter === 'home' && pageSections.length > 0 && (
                <div className="space-y-3 rounded-2xl bg-white p-4">
                  <button type="button" className="rounded-full border border-[#0C141C]/15 px-5 py-2 text-sm font-semibold"
                    onClick={() => setShowPagePreview((visible) => !visible)}>
                    {showPagePreview
                      ? (isRtl ? 'إغلاق معاينة الصفحة' : 'Close page preview')
                      : (isRtl ? 'معاينة الصفحة واختيار قسم للتعديل' : 'Preview page and select a section')}
                  </button>
                  {showPagePreview && (
                    <>
                      <p className="text-xs text-[#6E6A66]">{isRtl ? 'اضغط على القسم في المعاينة لفتح محرره.' : 'Select a section in the preview to open its editor.'}</p>
                      <div className="admin-page-preview max-h-[65vh] overflow-y-auto border border-[#0C141C]/10"
                        onClickCapture={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          const id = (event.target as Element).closest('[data-cms-section]')?.getAttribute('data-cms-section');
                          const section = pageSections.find((item) => item.id === id);
                          if (section) setEditingSection(section);
                        }}>
                        <div style={{ zoom: 0.65, width: '153.85%' }}>
                          <CmsSectionList sections={pageSections.filter((section) => section.visible)} />
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {selectedCategory && (
                <div className="p-4 rounded-2xl bg-white border border-[#0C141C]/[0.08] flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-full sm:w-28 h-20 rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0">
                    <MediaThumb src={firstImageUrl(mediaListFrom(selectedCategory.heroImage, selectedCategory.heroMedia), selectedCategory.heroImage)} alt={t(selectedCategory.name, locale)} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-[#0C141C]">{isRtl ? `صور صفحة ${selectedCategory.name.ar}` : `${selectedCategory.name.en} page media`}</h3>
                    <p className="text-xs text-[#6E6A66] mt-1">{isRtl ? 'تحكم في صور خلفية الفئة وصور العرض داخلها.' : 'Edit the category hero and its product showcase media.'}</p>
                  </div>
                  <button type="button" onClick={() => setEditingCategory(selectedCategory)} className="h-9 px-4 rounded-lg bg-[#0C141C] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5">
                    <Pencil className="w-3.5 h-3.5" />{isRtl ? 'تعديل صور الفئة' : 'Edit category media'}
                  </button>
                </div>
              )}

              {sectionPageFilter === 'about' && (
                <div className="p-4 rounded-2xl bg-white border border-[#0C141C]/[0.08] flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="w-full sm:w-28 h-20 rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0">
                    <MediaThumb src={firstImageUrl(aboutMedia.hero, aboutMedia.hero[0] ?? '')} alt={isRtl ? 'صفحة عن iQibla' : 'About page'} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-[#0C141C]">{isRtl ? 'صور صفحة عن iQibla' : 'About page media'}</h3>
                    <p className="text-xs text-[#6E6A66] mt-1">{isRtl ? 'صور خلفية الصفحة ومعرض فلسفة iQibla.' : 'Page background and iQibla philosophy gallery.'}</p>
                  </div>
                  <button type="button" onClick={() => setEditingAboutMedia(true)} className="h-9 px-4 rounded-lg bg-[#0C141C] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5">
                    <Pencil className="w-3.5 h-3.5" />{isRtl ? 'تعديل الصور' : 'Edit media'}
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {pageSections.length === 0 ? (
                  <div className="p-10 rounded-2xl bg-white border border-[#0C141C]/[0.08] text-center space-y-3">
                    <p className="text-sm text-[#6E6A66]">
                      {isRtl ? 'لا توجد أقسام مضافة لهذه الصفحة حالياً.' : 'No custom sections for this page yet.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setEditingSection('new')}
                      className="h-9 px-5 rounded-full bg-[#0C141C] text-white text-xs font-semibold"
                    >
                      {isRtl ? 'إضافة أول سيكشن' : 'Add first section'}
                    </button>
                  </div>
                ) : (
                  pageSections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      className="p-4 rounded-2xl bg-white border border-[#0C141C]/[0.08] flex flex-col sm:flex-row sm:items-center gap-4"
                    >
                      <div className="w-full sm:w-28 h-20 rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0">
                        {sec.image || sec.media?.length ? (
                          <MediaThumb
                            src={firstImageUrl(mediaListFrom(sec.image, sec.media), sec.image ?? '')}
                            alt={t(sec.headline, locale)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-[#6E6A66]">
                            {sec.layout}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A9761C]">
                            {sec.layout}
                          </span>
                          <span className="text-[11px] text-[#6E6A66]">· {sec.tone}</span>
                          {!sec.visible && (
                            <span className="text-[11px] text-[#9E2A2B] font-medium">
                              {isRtl ? '(مخفي)' : '(Hidden)'}
                            </span>
                          )}
                        </div>
                        <h3 className="text-sm font-semibold text-[#0C141C] truncate">
                          {t(sec.headline, locale)}
                        </h3>
                        <p className="text-xs text-[#6E6A66] line-clamp-1">{t(sec.body, locale)}</p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveSection(idx, -1)}
                          aria-label={isRtl ? 'تحريك لأعلى' : 'Move up'}
                          className="w-8 h-8 rounded-lg border border-[#0C141C]/12 inline-flex items-center justify-center disabled:opacity-30 hover:bg-[#FFFFFF]"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === pageSections.length - 1}
                          onClick={() => moveSection(idx, 1)}
                          aria-label={isRtl ? 'تحريك لأسفل' : 'Move down'}
                          className="w-8 h-8 rounded-lg border border-[#0C141C]/12 inline-flex items-center justify-center disabled:opacity-30 hover:bg-[#FFFFFF]"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => upsertSection({ ...sec, visible: !sec.visible })}
                          aria-label={sec.visible ? (isRtl ? 'إخفاء' : 'Hide') : isRtl ? 'إظهار' : 'Show'}
                          className="w-8 h-8 rounded-lg border border-[#0C141C]/12 inline-flex items-center justify-center hover:bg-[#FFFFFF]"
                        >
                          {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingSection(sec)}
                          aria-label={isRtl ? 'تعديل' : 'Edit'}
                          className="h-8 px-3 rounded-lg bg-[#0C141C] text-white text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>{isRtl ? 'تعديل' : 'Edit'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSection(sec.id)}
                          aria-label={isRtl ? 'حذف' : 'Delete'}
                          className="w-8 h-8 rounded-lg text-[#9E2A2B] hover:bg-[#9E2A2B]/10 inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === 'products' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-[#6E6A66]">
                  {isRtl
                    ? `${sortedProducts.length} منتج مسجّل في المنصة`
                    : `${sortedProducts.length} products configured`}
                </p>
                <button
                  type="button"
                  onClick={() => setEditingProduct('new')}
                  className="h-10 px-5 rounded-full bg-[#E0AC3E] text-[#05090D] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isRtl ? 'إضافة منتج جديد' : 'Add Product'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedProducts.map((product) => {
                  const firstVar = product.variants[0];
                  return (
                    <div
                      key={product.id}
                      className="p-4 rounded-2xl bg-white border border-[#0C141C]/[0.08] flex gap-4 items-start"
                    >
                      <div className="w-24 h-24 rounded-xl overflow-hidden bg-[#F2F2F2] shrink-0">
                        {firstVar?.image && (
                          <img src={firstVar.image} alt={t(product.name, locale)} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-1.5">
                        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#A9761C]">
                          <span>{product.category}</span>
                          {!product.visible && <span className="text-[#9E2A2B]">· {isRtl ? 'مخفي' : 'Hidden'}</span>}
                        </div>
                        <h3 className="text-sm font-semibold text-[#0C141C] truncate">
                          {t(product.name, locale)}
                        </h3>
                        <p className="text-xs font-semibold tabular-nums text-[#0C141C]">
                          {firstVar ? formatCurrency(firstVar.priceEgp, locale) : '—'}
                        </p>
                        <div className="flex items-center gap-1.5 pt-0.5">
                          {product.variants.map((v) => (
                            <span
                              key={v.id}
                              title={t(v.colorName, locale)}
                              style={{ backgroundColor: v.colorHex }}
                              className="w-4 h-4 rounded-full ring-1 ring-[#0C141C]/20"
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => setEditingProduct(product)}
                            className="h-8 px-3 rounded-lg bg-[#0C141C] text-white text-xs font-medium inline-flex items-center gap-1"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>{isRtl ? 'تعديل' : 'Edit'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => upsertProduct({ ...product, visible: !product.visible })}
                            className="h-8 px-2.5 rounded-lg border border-[#0C141C]/15 text-xs inline-flex items-center"
                            aria-label={product.visible ? (isRtl ? 'إخفاء' : 'Hide') : isRtl ? 'إظهار' : 'Show'}
                          >
                            {product.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteProduct(product.id)}
                            className="h-8 px-2.5 rounded-lg text-[#9E2A2B] hover:bg-[#9E2A2B]/10 inline-flex items-center"
                            aria-label={isRtl ? 'حذف' : 'Delete'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* CATEGORIES */}
          {tab === 'categories' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-4">
                <p className="text-sm text-[#6E6A66]">
                  {isRtl ? `${sortedCategories.length} فئات رئيسية` : `${sortedCategories.length} storefront categories`}
                </p>
                <button
                  type="button"
                  onClick={() => setEditingCategory('new')}
                  className="h-10 px-5 rounded-full bg-[#E0AC3E] text-[#05090D] text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isRtl ? 'إضافة فئة' : 'Add Category'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {sortedCategories.map((cat) => (
                  <div key={cat.id} className="rounded-2xl overflow-hidden bg-white border border-[#0C141C]/[0.08] flex flex-col">
                    <div className="aspect-[16/9] bg-[#F2F2F2] overflow-hidden">
                      <MediaThumb
                        src={firstImageUrl(mediaListFrom(cat.heroImage, cat.heroMedia), cat.heroImage)}
                        alt={t(cat.name, locale)}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A9761C]">{cat.code}</p>
                        <h3 className="text-base font-semibold text-[#0C141C] mt-0.5">{t(cat.name, locale)}</h3>
                        <p className="text-xs text-[#6E6A66] mt-1 line-clamp-2">{t(cat.description, locale)}</p>
                        <p className="text-[11px] text-[#6E6A66] mt-2">
                          {isRtl ? `${cat.productSlugs.length} منتج مرتبط` : `${cat.productSlugs.length} assigned products`}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 pt-2 border-t border-[#0C141C]/[0.06]">
                        <button
                          type="button"
                          onClick={() => setEditingCategory(cat)}
                          className="flex-1 h-9 rounded-lg bg-[#0C141C] text-white text-xs font-medium"
                        >
                          {isRtl ? 'تعديل الفئة' : 'Edit'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteCategory(cat.id)}
                          aria-label={isRtl ? 'حذف' : 'Delete'}
                          className="w-9 h-9 rounded-lg text-[#9E2A2B] hover:bg-[#9E2A2B]/10 inline-flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BRAND & COPY */}
          {tab === 'brand' && (
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-white border border-[#0C141C]/[0.08] space-y-5">
                <h2 className="text-sm font-semibold text-[#0C141C]">
                  {isRtl ? 'ألوان الهوية البصرية (تُطبَّق فوراً على الموقع بالكامل)' : 'Brand Palette (Live CSS Variables)'}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {THEME_FIELDS.map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <label className="block text-xs font-medium text-[#6E6A66]">
                        {isRtl ? field.labelAr : field.labelEn}
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={themeDraft[field.key]}
                          onChange={(e) => setThemeDraft((p) => ({ ...p, [field.key]: e.target.value }))}
                          className="w-10 h-10 rounded-lg border border-[#0C141C]/15 cursor-pointer"
                        />
                        <input
                          dir="ltr"
                          value={themeDraft[field.key]}
                          onChange={(e) => setThemeDraft((p) => ({ ...p, [field.key]: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await updateTheme(themeDraft);
                    showToast(isRtl ? 'تم حفظ الألوان وتطبيقها فوراً' : 'Theme colors updated');
                  }}
                  className="h-10 px-6 rounded-full bg-[#E0AC3E] text-[#05090D] text-xs font-semibold hover:bg-[#E3B657]"
                >
                  {isRtl ? 'حفظ الألوان' : 'Save Colors'}
                </button>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#0C141C]/[0.08] space-y-5">
                <h2 className="text-sm font-semibold text-[#0C141C]">
                  {isRtl ? 'شريط الإعلان العلوي والنصوص العامة' : 'Announcement Bar & Global Copy'}
                </h2>
                <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={textsDraft.announcementBar.enabled}
                    onChange={(e) =>
                      setTextsDraft((p) => ({
                        ...p,
                        announcementBar: { ...p.announcementBar, enabled: e.target.checked },
                      }))
                    }
                    className="w-4 h-4 accent-[#E0AC3E]"
                  />
                  <span>{isRtl ? 'تفعيل شريط الإعلان أعلى الموقع' : 'Enable Top Announcement Bar'}</span>
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    placeholder={isRtl ? 'نص الإعلان (عربي)' : 'Announcement AR'}
                    value={textsDraft.announcementBar.text.ar}
                    onChange={(e) =>
                      setTextsDraft((p) => ({
                        ...p,
                        announcementBar: { ...p.announcementBar, text: { ...p.announcementBar.text, ar: e.target.value } },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    placeholder="Announcement EN"
                    value={textsDraft.announcementBar.text.en}
                    onChange={(e) =>
                      setTextsDraft((p) => ({
                        ...p,
                        announcementBar: { ...p.announcementBar, text: { ...p.announcementBar.text, en: e.target.value } },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    placeholder={isRtl ? 'شعار البراند (عربي)' : 'Tagline AR'}
                    value={textsDraft.brandTagline.ar}
                    onChange={(e) => setTextsDraft((p) => ({ ...p, brandTagline: { ...p.brandTagline, ar: e.target.value } }))}
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    placeholder="Tagline EN"
                    value={textsDraft.brandTagline.en}
                    onChange={(e) => setTextsDraft((p) => ({ ...p, brandTagline: { ...p.brandTagline, en: e.target.value } }))}
                    className={inputCls}
                  />
                  <input
                    placeholder={isRtl ? 'وصف النشرة البريدية (عربي)' : 'Footer Newsletter AR'}
                    value={textsDraft.footer.newsletterSubtitle.ar}
                    onChange={(e) =>
                      setTextsDraft((p) => ({
                        ...p,
                        footer: { ...p.footer, newsletterSubtitle: { ...p.footer.newsletterSubtitle, ar: e.target.value } },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    placeholder="Footer Newsletter EN"
                    value={textsDraft.footer.newsletterSubtitle.en}
                    onChange={(e) =>
                      setTextsDraft((p) => ({
                        ...p,
                        footer: { ...p.footer, newsletterSubtitle: { ...p.footer.newsletterSubtitle, en: e.target.value } },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    placeholder={isRtl ? 'حقوق الملكية (عربي)' : 'Copyright AR'}
                    value={textsDraft.footer.copyright.ar}
                    onChange={(e) =>
                      setTextsDraft((p) => ({
                        ...p,
                        footer: { ...p.footer, copyright: { ...p.footer.copyright, ar: e.target.value } },
                      }))
                    }
                    className={inputCls}
                  />
                  <input
                    dir="ltr"
                    placeholder="Copyright EN"
                    value={textsDraft.footer.copyright.en}
                    onChange={(e) =>
                      setTextsDraft((p) => ({
                        ...p,
                        footer: { ...p.footer, copyright: { ...p.footer.copyright, en: e.target.value } },
                      }))
                    }
                    className={inputCls}
                  />
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await updateSiteTexts(textsDraft);
                    showToast(isRtl ? 'تم حفظ النصوص العامة' : 'Global texts updated');
                  }}
                  className="h-10 px-6 rounded-full bg-[#0C141C] text-white text-xs font-semibold hover:bg-[#1E2B38]"
                >
                  {isRtl ? 'حفظ النصوص' : 'Save Copy'}
                </button>
              </div>
            </div>
          )}

          {tab === 'copy' && (
            <CopyEditor isRtl={isRtl} overrides={cms.siteTexts.copyOverrides} saving={saving} onSave={async (copyOverrides) => {
              await updateSiteTexts({ ...cms.siteTexts, copyOverrides });
              showToast(isRtl ? 'تم نشر النصوص' : 'Copy published');
            }} />
          )}

          {/* MEDIA */}
          {tab === 'media' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-white border border-[#0C141C]/[0.08] flex flex-col md:flex-row gap-3 items-stretch md:items-center">
                <input
                  placeholder={isRtl ? 'اسم الصورة أو الفيديو' : 'Image or video title'}
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  className={inputCls}
                />
                <input
                  dir="ltr"
                  placeholder="https://... or /uploads/..."
                  value={newMediaUrl}
                  onChange={(e) => setNewMediaUrl(e.target.value)}
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!newMediaUrl.trim()) return;
                    await addMediaItem({
                      id: `media-${Date.now()}`,
                      title: newMediaTitle.trim() || 'Image',
                      url: newMediaUrl.trim(),
                      category: 'uploaded',
                      createdAtIso: new Date().toISOString(),
                    });
                    setNewMediaTitle('');
                    setNewMediaUrl('');
                    showToast(isRtl ? 'تمت إضافة الرابط للمكتبة' : 'Image URL added');
                  }}
                  className="h-10 px-5 rounded-lg border border-[#0C141C]/20 text-xs font-semibold whitespace-nowrap"
                >
                  {isRtl ? 'إضافة رابط' : 'Add URL'}
                </button>
                <button
                  type="button"
                  onClick={() => uploadInputRef.current?.click()}
                  className="h-10 px-5 rounded-lg bg-[#0C141C] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'رفع صور أو فيديوهات' : 'Upload Files'}</span>
                </button>
                <input
                  ref={uploadInputRef}
                  type="file"
                  multiple
                  accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/ogg,.mp4,.webm,.ogg"
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files ?? []);
                    if (files.length === 0) return;
                    const errors: string[] = [];
                    let uploadedCount = 0;
                    try {
                      for (const file of files) {
                        try {
                          await uploadMediaFile(file, newMediaTitle || file.name, 'uploaded');
                          uploadedCount += 1;
                        } catch (err) {
                          errors.push(`${file.name}: ${err instanceof Error ? err.message : 'Upload failed'}`);
                        }
                      }
                      if (uploadedCount > 0) {
                        setNewMediaTitle('');
                        showToast(
                          isRtl ? `تم رفع ${uploadedCount} ملف بنجاح` : `${uploadedCount} file(s) uploaded`
                        );
                      }
                      if (errors.length > 0) showToast(errors.join(' | '));
                    } finally {
                      e.target.value = '';
                    }
                  }}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {cms.media.map((item) => (
                  <div key={item.id} className="rounded-2xl overflow-hidden bg-white border border-[#0C141C]/[0.08] flex flex-col">
                    <div className="relative aspect-[4/3] bg-[#F2F2F2] overflow-hidden">
                      <MediaThumb src={item.url} alt={item.title} className="w-full h-full object-cover" />
                      {isVideoUrl(item.url) && (
                        <span className="absolute bottom-1.5 start-1.5 px-1.5 py-0.5 rounded bg-[#05090D]/75 text-white text-[9px] font-semibold">
                          {isRtl ? 'فيديو' : 'Video'}
                        </span>
                      )}
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#0C141C] truncate">{item.title}</p>
                      <button
                        type="button"
                        onClick={() => deleteMediaItem(item.id)}
                        aria-label={isRtl ? 'حذف' : 'Delete'}
                        className="text-[#9E2A2B] hover:bg-[#9E2A2B]/10 p-1.5 rounded-lg shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* BACKUP & SYNC */}
          {tab === 'backup' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-6 rounded-2xl bg-white border border-[#0C141C]/[0.08] space-y-4">
                <h2 className="text-sm font-semibold text-[#0C141C]">
                  {isRtl ? 'تصدير / استيراد نسخة كاملة (JSON)' : 'Export / Import Full CMS Snapshot'}
                </h2>
                <p className="text-xs text-[#6E6A66] leading-relaxed">
                  {isRtl
                    ? 'يمكنك تصدير كل المنتجات والسيكشنات والألوان والنصوص كملف JSON واستيراده مباشرة إلى لوحة التحكم بعد تشغيل سيرفر SQL Server.'
                    : 'Export all products, sections, colors, categories, and copy as JSON to migrate seamlessly into your SQL Server deployment.'}
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="h-10 px-5 rounded-full bg-[#0C141C] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'تصدير JSON' : 'Export JSON'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="h-10 px-5 rounded-full border border-[#0C141C]/20 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isRtl ? 'استيراد JSON' : 'Import JSON'}</span>
                  </button>
                  <input ref={importInputRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
                  {authMode === 'api' && <LocalPreviewBackup isRtl={isRtl} />}
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-white border border-[#0C141C]/[0.08] space-y-4">
                <h2 className="text-sm font-semibold text-[#0C141C]">
                  {isRtl ? 'استعادة الإعدادات الافتراضية' : 'Reset to Default Content'}
                </h2>
                <p className="text-xs text-[#6E6A66] leading-relaxed">
                  {isRtl
                    ? 'يعيد هذا الخيار كافة الألوان والنصوص والمنتجات والسيكشنات إلى النسخة الأصلية المعتمدة.'
                    : 'Restores the approved baseline iQibla storefront content, categories, products, and theme palette.'}
                </p>
                <button
                  type="button"
                  onClick={async () => {
                    await resetToDefaults();
                    showToast(isRtl ? 'تمت استعادة الإعدادات الأصلية' : 'Defaults restored');
                  }}
                  className="h-10 px-5 rounded-full border border-[#9E2A2B]/35 text-[#9E2A2B] text-xs font-semibold hover:bg-[#9E2A2B]/10 inline-flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isRtl ? 'إعادة ضبط المصنع' : 'Reset Defaults'}</span>
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      {editingProduct && (
        <ProductEditor
          initial={editingProduct === 'new' ? undefined : editingProduct}
          nextSortOrder={cms.products.length}
          isRtl={isRtl}
          onCancel={() => setEditingProduct(null)}
          onSave={async (prod) => {
            await upsertProduct(prod);
            setEditingProduct(null);
            showToast(isRtl ? 'تم حفظ المنتج بنجاح' : 'Product saved');
          }}
        />
      )}

      {editingSection && (
        <SectionEditor
          initial={editingSection === 'new' ? undefined : editingSection}
          defaultPageKey={sectionPageFilter}
          nextSortOrder={pageSections.length}
          isRtl={isRtl}
          onCancel={() => setEditingSection(null)}
          onSave={async (sec) => {
            await upsertSection(sec);
            setEditingSection(null);
            showToast(isRtl ? 'تم حفظ السيكشن بنجاح' : 'Section saved');
          }}
        />
      )}

      {editingCategory && (
        <CategoryEditor
          initial={editingCategory === 'new' ? undefined : editingCategory}
          allProducts={cms.products}
          nextSortOrder={cms.categories.length}
          isRtl={isRtl}
          onCancel={() => setEditingCategory(null)}
          onSave={async (cat) => {
            await upsertCategory(cat);
            setEditingCategory(null);
            showToast(isRtl ? 'تم حفظ الفئة بنجاح' : 'Category saved');
          }}
        />
      )}

      {editingAboutMedia && (
        <AboutMediaEditor
          initial={aboutMedia}
          isRtl={isRtl}
          onCancel={() => setEditingAboutMedia(false)}
          onSave={async (media) => {
            await updateSiteTexts({ ...cms.siteTexts, aboutMedia: media });
            setEditingAboutMedia(false);
            showToast(isRtl ? 'تم حفظ صور صفحة عن iQibla' : 'About page media saved');
          }}
        />
      )}
    </div>
  );
}
