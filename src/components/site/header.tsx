"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, UserRound, X } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { Logo } from "./logo";
import { ButtonLink } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";
import { useHydrated, useSession } from "@/lib/store";
import { brand } from "@/config/brand";

export function useSwitchHref() {
  const pathname = usePathname();
  const { locale } = useI18n();
  const other = locale === "en" ? "ar" : "en";
  const rest = pathname.replace(/^\/(en|ar)(?=\/|$)/, "");
  return `/${other}${rest}`;
}

export function LangSwitch({ className }: { className?: string }) {
  const { t } = useI18n();
  const href = useSwitchHref();
  return (
    <Link
      href={href}
      className={cn("grid min-h-11 min-w-11 place-items-center rounded-full border border-ivory/12 px-3 text-[13px] font-semibold text-ivory/90 transition hover:border-gold/50 hover:text-gold-light", className)}
      aria-label={t.nav.switchLang}
      lang={t.nav.switchLang === "English" ? "en" : "ar"}
    >
      <span className="hidden sm:inline">{t.nav.switchLang}</span>
      <span className="sm:hidden">{t.nav.switchLangShort}</span>
    </Link>
  );
}

export function Header() {
  const { t, href } = useI18n();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const hydrated = useHydrated();
  const user = useSession();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  // close menu on navigation
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
  }, [open]);

  const links = [
    { href: "/catalog", label: t.nav.catalog },
    { href: "/services", label: t.nav.services },
    { href: "/sourcing", label: t.nav.sourcing },
    { href: "/calculator", label: t.nav.calculator },
    { href: "/track", label: t.nav.track },
    { href: "/about", label: t.nav.about },
    { href: "/blog", label: t.nav.insights },
  ];
  const isActive = (h: string) => pathname.startsWith(href(h));
  const accountHref = user ? (user.role === "admin" ? href("/admin") : href("/account")) : href("/login");

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,padding] duration-500",
          scrolled || open ? "border-b border-gold/10 bg-midnight/85 lg:bg-midnight/70 glass" : "border-b border-transparent",
        )}
        style={{ paddingTop: "env(safe-area-inset-top)" }}
      >
        <div className="container-x flex h-[72px] items-center justify-between gap-4">
          <Link href={href("/")} className="relative z-10 shrink-0" aria-label={brand.name}>
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 xl:flex" aria-label="Main">
            {links.map((l) => (
              <Link
                key={l.href}
                href={href(l.href)}
                className={cn(
                  "group relative px-3 py-2 text-[13.5px] font-medium text-ivory/75 transition-colors hover:text-ivory",
                  isActive(l.href) && "text-ivory",
                )}
              >
                {l.label}
                <span
                  className={cn(
                    "absolute inset-x-3 -bottom-0.5 h-px origin-left scale-x-0 bg-gold transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-x-100 rtl:origin-right",
                    isActive(l.href) && "scale-x-100",
                  )}
                />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <LangSwitch />
            <Link
              href={accountHref}
              className="hidden min-h-11 items-center gap-2 rounded-full border border-ivory/12 px-4 text-[13px] font-semibold text-ivory/90 transition hover:border-gold/50 hover:text-gold-light md:inline-flex"
            >
              <UserRound className="size-4" />
              {hydrated && user ? (user.role === "admin" ? t.nav.admin : t.nav.dashboard) : t.nav.login}
            </Link>
            <span className="hidden sm:block">
              <ButtonLink href={href("/rfq")} size="sm" className="min-h-11">
                {t.nav.requestQuote}
              </ButtonLink>
            </span>
            <button
              onClick={() => setOpen((o) => !o)}
              className="grid size-11 place-items-center rounded-full border border-ivory/12 text-ivory xl:hidden"
              aria-label={open ? t.nav.close : t.nav.menu}
              aria-expanded={open}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col overflow-y-auto bg-midnight xl:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="radial-glow pointer-events-none absolute inset-0" />
            <nav className="container-x relative flex flex-1 flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-[calc(96px+env(safe-area-inset-top))]" aria-label="Mobile">
              <ul className="flex flex-col">
                {[{ href: "/", label: t.nav.home }, ...links, { href: "/faq", label: t.nav.faq }, { href: "/contact", label: t.nav.contact }].map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15 + i * 0.045, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="border-b border-ivory/6"
                  >
                    <Link href={href(l.href)} className="flex min-h-14 items-center justify-between py-3 font-display text-[1.7rem] text-ivory">
                      <span className="flex items-baseline gap-4">
                        <span className="font-sans text-[11px] font-semibold text-gold/70 tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                        {l.label}
                      </span>
                      <ArrowUpRight className="size-5 text-gold/60 rtl:-scale-x-100" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <motion.div
                className="mt-8 grid grid-cols-2 gap-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.7 }}
              >
                <ButtonLink href={accountHref} variant="outline">
                  <UserRound className="size-4" />
                  {hydrated && user ? t.nav.dashboard : t.nav.login}
                </ButtonLink>
                <ButtonLink href={href("/rfq")}>{t.nav.requestQuote}</ButtonLink>
              </motion.div>
              <p className="mt-auto pt-10 text-sm text-slate">
                {brand.email} · <span dir="ltr">{brand.phone}</span>
              </p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
