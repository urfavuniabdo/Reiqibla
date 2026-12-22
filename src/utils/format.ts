import type { Locale } from '../types/store';

export function formatCurrency(amountEgp: number, locale: Locale): string {
  const formatted = new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
    maximumFractionDigits: 0,
  }).format(amountEgp);
  return locale === 'ar' ? `${formatted} ج.م` : `${formatted} EGP`;
}

export function formatDate(iso: string, locale: Locale): string {
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function t(text: { ar: string; en: string }, locale: Locale): string {
  return text[locale];
}
