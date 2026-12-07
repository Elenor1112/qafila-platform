import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fraunces, manrope, kufi, plexAr } from "@/lib/fonts";
import { dirOf, isLocale, locales } from "@/i18n/config";
import { getDict } from "@/i18n";
import { I18nProvider } from "@/i18n/provider";
import { brand } from "@/config/brand";
import { StoreBoot } from "@/components/site/store-boot";
import { Toaster } from "@/components/ui/overlay";

export const dynamicParams = false;
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  themeColor: "#070b16",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "dark",
};

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = getDict(isLocale(locale) ? locale : "en");
  return {
    metadataBase: new URL(brand.url),
    title: { default: t.meta.title, template: `%s — ${brand.name}` },
    description: t.meta.description,
    applicationName: brand.name,
    alternates: { canonical: `/${locale}`, languages: { en: "/en", ar: "/ar", "x-default": "/en" } },
    openGraph: { siteName: brand.name, type: "website", locale: locale === "ar" ? "ar_SA" : "en_US", title: t.meta.title, description: t.meta.description },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description },
    formatDetection: { telephone: false },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dict = getDict(locale);
  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brand.legalName.en,
    alternateName: [brand.name, brand.nameAr],
    url: brand.url,
    email: brand.email,
    telephone: brand.phone,
    foundingDate: String(brand.founded),
    address: { "@type": "PostalAddress", streetAddress: brand.address.en, addressCountry: "SA" },
  };
  return (
    <html lang={locale} dir={dirOf(locale)} className={`${fraunces.variable} ${manrope.variable} ${kufi.variable} ${plexAr.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-ink">
          {dict.nav.skip}
        </a>
        <I18nProvider dict={dict} locale={locale}>
          <StoreBoot />
          {children}
          <Toaster />
        </I18nProvider>
        <div className="grain" aria-hidden />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} />
      </body>
    </html>
  );
}
