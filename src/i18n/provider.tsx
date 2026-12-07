"use client";
import { createContext, useContext, useMemo } from "react";
import type { Dict } from "./en";
import { type Locale, dirOf } from "./config";

type Ctx = { t: Dict; locale: Locale; dir: "ltr" | "rtl"; href: (path: string) => string };
const I18nCtx = createContext<Ctx | null>(null);

export function I18nProvider({ dict, locale, children }: { dict: Dict; locale: Locale; children: React.ReactNode }) {
  const value = useMemo<Ctx>(
    () => ({ t: dict, locale, dir: dirOf(locale), href: (p: string) => `/${locale}${p === "/" ? "" : p}` }),
    [dict, locale],
  );
  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n() {
  const v = useContext(I18nCtx);
  if (!v) throw new Error("useI18n outside provider");
  return v;
}
