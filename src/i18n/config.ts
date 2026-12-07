export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

/** Bilingual string */
export type L = { en: string; ar: string };
export const tx = (v: L | string | undefined, l: Locale): string =>
  v == null ? "" : typeof v === "string" ? v : v[l] ?? v.en;

const numLocale = (l: Locale) => (l === "ar" ? "ar-SA-u-nu-latn" : "en-US");

export function fmtMoney(n: number, l: Locale, currency = "USD", digits = 0) {
  const out = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(n);
  // Isolate as LTR inside Arabic text so "$512,000" doesn't reorder into "$US 512,000".
  return l === "ar" ? `⁦${out}⁩` : out;
}
export function fmtNum(n: number, l: Locale, digits = 0) {
  return new Intl.NumberFormat(numLocale(l), { maximumFractionDigits: digits }).format(n);
}
export function fmtDate(d: string | number | Date, l: Locale, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Intl.DateTimeFormat(l === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", opts).format(new Date(d));
}
export function fmtDateTime(d: string | number | Date, l: Locale) {
  return fmtDate(d, l, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}
