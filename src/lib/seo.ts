import type { Metadata } from "next";
import { brand } from "@/config/brand";
import { getDict } from "@/i18n";
import { isLocale, locales, type Locale } from "@/i18n/config";

export async function localeOf(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : "en";
}

export function pageMeta(locale: Locale, path: string, title?: string, description?: string, image?: string): Metadata {
  const t = getDict(locale);
  const clean = (s: string) => s.replace(/\*/g, "");
  const desc = description ?? t.meta.description;
  const languages = Object.fromEntries(locales.map((l) => [l, `/${l}${path}`]));
  return {
    title: title ? clean(title) : undefined,
    description: desc,
    alternates: { canonical: `/${locale}${path}`, languages: { ...languages, "x-default": `/en${path}` } },
    openGraph: {
      title: title ? `${clean(title)} — ${brand.name}` : t.meta.title,
      description: desc,
      url: `/${locale}${path}`,
      siteName: brand.name,
      locale: locale === "ar" ? "ar_SA" : "en_US",
      type: "website",
      ...(image ? { images: [{ url: `https://images.unsplash.com/photo-${image}?auto=format&fit=crop&w=1200&h=630&q=70`, width: 1200, height: 630 }] } : {}),
    },
    twitter: { card: "summary_large_image" },
  };
}
