"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, MapPin, Mail, Phone } from "lucide-react";
import { InstagramIcon, LinkedinIcon, XIcon } from "./social-icons";
import { useI18n } from "@/i18n/provider";
import { Logo } from "./logo";
import { brand } from "@/config/brand";
import { tx } from "@/i18n/config";
import { useStore } from "@/lib/store";
import { toast } from "@/components/ui/overlay";

export function Footer() {
  const { t, href, locale } = useI18n();
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);
  const reset = useStore((s) => s.reset);

  const cols = [
    { title: t.footer.platform, links: [["/catalog", t.nav.catalog], ["/sourcing", t.nav.sourcing], ["/rfq", t.nav.requestQuote], ["/calculator", t.nav.calculator], ["/track", t.nav.track]] },
    { title: t.nav.company, links: [["/about", t.nav.about], ["/services", t.nav.services], ["/blog", t.nav.insights], ["/faq", t.nav.faq], ["/contact", t.nav.contact]] },
  ];

  return (
    <footer className="relative mt-24 overflow-hidden border-t border-gold/10 bg-ink pb-[env(safe-area-inset-bottom)]">
      <div className="radial-glow pointer-events-none absolute inset-0 opacity-60" />
      <div className="container-x relative grid gap-12 py-16 lg:grid-cols-12 lg:py-24">
        <div className="lg:col-span-4">
          <Logo />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-mist">{t.footer.blurb}</p>
          <ul className="mt-8 space-y-3 text-sm text-ivory/80">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" />{tx(brand.address, locale)}</li>
            <li className="flex gap-3"><Mail className="size-4 shrink-0 text-gold" /><a href={`mailto:${brand.email}`} className="hover:text-gold-light">{brand.email}</a></li>
            <li className="flex gap-3"><Phone className="size-4 shrink-0 text-gold" /><a href={`tel:${brand.phone.replace(/\s/g, "")}`} dir="ltr" className="hover:text-gold-light">{brand.phone}</a></li>
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-8 lg:col-span-4">
          {cols.map((c) => (
            <div key={c.title}>
              <p className="eyebrow mb-5">{c.title}</p>
              <ul className="space-y-1">
                {c.links.map(([h, l]) => (
                  <li key={h}>
                    <Link href={href(h)} className="inline-flex min-h-10 items-center text-sm text-ivory/75 transition hover:text-gold-light">
                      {l}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="lg:col-span-4">
          <p className="eyebrow mb-5">{t.footer.newsletter}</p>
          <p className="text-sm text-mist">{t.footer.newsletterText}</p>
          <form
            className="mt-5 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!/^\S+@\S+\.\S+$/.test(email)) return toast(t.common.invalidEmail, "danger");
              setDone(true);
              toast(t.footer.subscribed);
            }}
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t.common.email}
              className="field rounded-full"
              aria-label={t.common.email}
              disabled={done}
            />
            <button className="grid size-12 shrink-0 place-items-center rounded-full bg-gold text-ink transition hover:bg-gold-light disabled:opacity-60" aria-label={t.footer.subscribe} disabled={done}>
              <ArrowRight className="size-5 rtl:-scale-x-100" />
            </button>
          </form>
          <div className="mt-8 flex gap-2">
            {[LinkedinIcon, InstagramIcon, XIcon].map((Icon, i) => (
              <a key={i} href="#" className="grid size-11 place-items-center rounded-full border border-ivory/10 text-mist transition hover:border-gold/50 hover:text-gold-light" aria-label="Social">
                <Icon className="size-4" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="container-x relative">
        <div aria-hidden className="select-none text-center font-display text-[22vw] leading-[0.8] tracking-[0.06em] text-transparent [-webkit-text-stroke:1px_rgba(201,164,92,0.18)] lg:text-[16vw]" style={{ fontFamily: "var(--font-fraunces), serif" }}>
          {brand.name}
        </div>
      </div>

      <div className="container-x relative flex flex-col items-start justify-between gap-4 border-t border-ivory/6 py-6 text-xs text-slate sm:flex-row sm:items-center">
        <p>© {new Date().getFullYear()} {tx(brand.legalName, locale)}. {t.footer.rights}</p>
        <div className="flex flex-wrap items-center gap-5">
          <Link href={href("/faq")} className="hover:text-ivory">{t.footer.privacy}</Link>
          <Link href={href("/faq")} className="hover:text-ivory">{t.footer.terms}</Link>
          <button
            onClick={() => {
              reset();
              toast(t.common.resetDemo);
            }}
            className="hover:text-gold-light"
          >
            {t.common.resetDemo}
          </button>
        </div>
      </div>
    </footer>
  );
}
