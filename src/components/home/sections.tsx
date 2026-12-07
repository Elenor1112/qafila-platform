"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "motion/react";
import { ArrowRight, ArrowUpRight, Check, ShieldCheck, ScanSearch, Wallet, Landmark, Quote, Plane, Ship, Package } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { ButtonLink, Rich, SectionHead } from "@/components/ui/primitives";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/motion";
import { categories, IMAGES, origins, destinations, originMap, destMap } from "@/lib/data/reference";
import { fmtMoney, tx } from "@/i18n/config";
import { calcLanded } from "@/lib/cost";
import type { DestKey, Mode, OriginKey } from "@/lib/types";
import { cn } from "@/lib/cn";
import type { Post } from "@/lib/types";

export function Modules() {
  const { t, href } = useI18n();
  const cards = [
    { tag: t.home.b2bTag, title: t.home.b2bTitle, text: t.home.b2bText, points: t.home.b2bPoints, img: IMAGES.portGrid, cta: href("/rfq") },
    { tag: t.home.b2cTag, title: t.home.b2cTitle, text: t.home.b2cText, points: t.home.b2cPoints, img: IMAGES.parcelHand, cta: href("/sourcing?tab=link") },
  ];
  return (
    <section id="modules" className="container-x py-24 lg:py-36">
      <Reveal>
        <SectionHead eyebrow={t.home.modulesEyebrow} title={t.home.modulesTitle} />
      </Reveal>
      <div className="mt-14 grid gap-6 lg:mt-20 lg:grid-cols-2">
        {cards.map((c, i) => (
          <Reveal key={c.tag} delay={i * 0.12}>
            <Link href={c.cta} className="group panel relative flex h-full flex-col overflow-hidden transition-[border-color] duration-500 hover:border-gold/35">
              <div className="relative aspect-[16/9] overflow-hidden">
                <Image src={c.img} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/30 to-transparent" />
                <span className="absolute start-5 top-5 rounded-full border border-gold/40 bg-ink/60 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-gold-light">{c.tag}</span>
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-9">
                <h3 className="font-display text-3xl sm:text-4xl">{c.title}</h3>
                <p className="mt-4 text-mist">{c.text}</p>
                <ul className="mt-7 grid gap-3 sm:grid-cols-2">
                  {c.points.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-sm text-ivory/85">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-gold/15 text-gold">
                        <Check className="size-3" />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
                <span className="mt-9 inline-flex items-center gap-2 text-sm font-semibold text-gold-light">
                  {t.common.learnMore}
                  <ArrowRight className="size-4 transition-transform duration-500 group-hover:translate-x-1.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-1.5" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function Process() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const icons = [ScanSearch, Landmark, Ship, Package];
  return (
    <section className="relative overflow-hidden border-y border-gold/10 bg-navy-950/50 py-24 lg:py-36">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow={t.home.processEyebrow} title={t.home.processTitle} />
        </Reveal>
        <div ref={ref} className="relative mt-16 lg:mt-24">
          <div className="absolute start-[22px] top-0 h-full w-px bg-ivory/8 lg:start-0 lg:top-[22px] lg:h-px lg:w-full" />
          <motion.div style={{ scaleY: scale }} className="absolute start-[22px] top-0 h-full w-px origin-top bg-gradient-to-b from-gold to-gold-light lg:hidden" />
          <motion.div style={{ scaleX: scale }} className="absolute top-[22px] hidden h-px w-full origin-left bg-gradient-to-r from-gold to-gold-light lg:block rtl:origin-right" />
          <ol className="grid gap-12 lg:grid-cols-4 lg:gap-10">
            {t.home.process.map((s, i) => {
              const Icon = icons[i];
              return (
                <Reveal as="li" key={s.title} delay={i * 0.12} className="relative ps-16 lg:ps-0 lg:pt-16">
                  <span className="absolute start-0 top-0 grid size-11 place-items-center rounded-full border border-gold/40 bg-midnight text-gold">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-display text-6xl leading-none text-transparent [-webkit-text-stroke:1px_rgba(201,164,92,0.45)]">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-4 font-display text-2xl">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-mist">{s.text}</p>
                </Reveal>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Categories({ counts }: { counts: Record<string, number> }) {
  const { t, href, locale } = useI18n();
  return (
    <section className="container-x py-24 lg:py-36">
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <Reveal>
          <SectionHead eyebrow={t.home.categoriesEyebrow} title={t.home.categoriesTitle} sub={t.home.categoriesSub} />
        </Reveal>
        <Reveal delay={0.1}>
          <ButtonLink href={href("/catalog")} variant="outline">
            {t.common.viewAll}
            <ArrowRight className="size-4 rtl:-scale-x-100" />
          </ButtonLink>
        </Reveal>
      </div>
      <Stagger className="mt-14 grid grid-cols-2 gap-3 sm:gap-5 lg:mt-20 lg:grid-cols-4">
        {categories.map((c, i) => (
          <StaggerItem key={c.key} className={cn(i === 0 && "col-span-2 row-span-2 lg:col-span-2", i === categories.length - 1 && "col-span-2")}>
            <Link href={href(`/catalog/${c.key}`)} className="group relative block h-full min-h-[210px] overflow-hidden rounded-2xl border border-ivory/8 sm:min-h-[280px]">
              <Image src={c.image} alt="" fill sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.08]" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/5" />
              <div className="absolute inset-0 rounded-2xl ring-1 ring-inset ring-gold/0 transition duration-500 group-hover:ring-gold/40" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold/90">
                    {counts[c.key] ?? 0} {t.home.products}
                  </p>
                  <h3 className={cn("mt-1.5 font-display leading-tight", i === 0 ? "text-3xl sm:text-4xl" : "text-lg sm:text-2xl")}>{tx(c.name, locale)}</h3>
                  {i === 0 && <p className="mt-2 hidden max-w-sm text-sm text-mist sm:block">{tx(c.desc, locale)}</p>}
                </div>
                <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ivory/20 text-ivory transition duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                  <ArrowUpRight className="size-4 rtl:-scale-x-100" />
                </span>
              </div>
            </Link>
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

export const LINE_COLORS: Record<string, string> = {
  // validated categorical palette (dataviz validator, dark mode on #0e1730: all checks pass)
  product: "#d28e05",
  freight: "#338ced",
  insurance: "#e76624",
  duty: "#00a888",
  vat: "#9887ef",
  handling: "#e24d8b",
  service: "#0aac23",
};

export function CostBar({ lines, total }: { lines: { key: string; amount: number }[]; total: number }) {
  return (
    <div className="flex h-3 w-full gap-[2px] overflow-hidden rounded-full bg-ivory/5">
      {lines.map((l) =>
        l.amount > 0 ? (
          <motion.div
            key={l.key}
            className="h-full"
            style={{ background: LINE_COLORS[l.key] }}
            initial={false}
            animate={{ width: `${(l.amount / total) * 100}%` }}
            transition={{ type: "spring", stiffness: 120, damping: 22 }}
          />
        ) : null,
      )}
    </div>
  );
}

export function AnimatedMoney({ value }: { value: number }) {
  const { locale } = useI18n();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={Math.round(value)}
        className="inline-block tabular-nums"
        initial={{ y: 12, opacity: 0, filter: "blur(4px)" }}
        animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
        exit={{ y: -12, opacity: 0, filter: "blur(4px)" }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        {fmtMoney(value, locale)}
      </motion.span>
    </AnimatePresence>
  );
}

export function CalcTeaser() {
  const { t, href, locale } = useI18n();
  const [goods, setGoods] = useState(40000);
  const [mode, setMode] = useState<Mode>("sea");
  const [origin, setOrigin] = useState<OriginKey>("CN");
  const [dest, setDest] = useState<DestKey>("SA");
  const res = useMemo(
    () => calcLanded({ goods, weightKg: goods / 14, cbm: goods / 4000, origin, destination: dest, mode, category: "electronics", insurance: true, account: "corporate" }),
    [goods, mode, origin, dest],
  );
  const modes: { k: Mode; icon: typeof Ship; label: string }[] = [
    { k: "sea", icon: Ship, label: t.common.sea },
    { k: "air", icon: Plane, label: t.common.air },
    { k: "express", icon: Package, label: t.common.express },
  ];
  return (
    <section className="container-x grid items-center gap-14 py-24 lg:grid-cols-2 lg:gap-20 lg:py-36">
      <Reveal>
        <SectionHead eyebrow={t.home.calcEyebrow} title={t.home.calcTitle} sub={t.home.calcSub} />
        <ButtonLink href={href("/calculator")} variant="outline" className="mt-10">
          {t.home.calcCta}
          <ArrowRight className="size-4 rtl:-scale-x-100" />
        </ButtonLink>
      </Reveal>
      <Reveal delay={0.15}>
        <div className="panel relative overflow-hidden p-5 sm:p-8">
          <div className="radial-glow pointer-events-none absolute inset-0 opacity-70" />
          <div className="relative">
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-2 text-xs text-mist">
                {t.calc.origin}
                <select className="field" value={origin} onChange={(e) => setOrigin(e.target.value as OriginKey)}>
                  {origins.map((o) => (
                    <option key={o.key} value={o.key}>{tx(o.name, locale)}</option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-2 text-xs text-mist">
                {t.calc.destination}
                <select className="field" value={dest} onChange={(e) => setDest(e.target.value as DestKey)}>
                  {destinations.map((d) => (
                    <option key={d.key} value={d.key}>{tx(d.name, locale)}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-6">
              <div className="flex items-baseline justify-between text-xs text-mist">
                <span>{t.calc.goodsValue}</span>
                <span className="font-display text-xl text-ivory tabular-nums">{fmtMoney(goods, locale)}</span>
              </div>
              <input
                type="range"
                min={2000}
                max={250000}
                step={1000}
                value={goods}
                onChange={(e) => setGoods(+e.target.value)}
                className="mt-3 w-full accent-[#c9a45c]"
                style={{ touchAction: "pan-y" }}
                aria-label={t.calc.goodsValue}
              />
            </div>
            <div className="mt-6 grid grid-cols-3 gap-1 rounded-full border border-ivory/10 p-1">
              {modes.map((m) => (
                <button
                  key={m.k}
                  onClick={() => setMode(m.k)}
                  className={cn(
                    "relative flex min-h-11 items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors",
                    mode === m.k ? "text-ink" : "text-mist hover:text-ivory",
                  )}
                >
                  {mode === m.k && <motion.span layoutId="calc-mode" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                  <m.icon className="relative size-3.5" />
                  <span className="relative">{m.label}</span>
                </button>
              ))}
            </div>
            <div className="gold-rule my-7" />
            <p className="text-xs uppercase tracking-[0.2em] text-mist">{t.calc.landed}</p>
            <p className="mt-2 font-display text-5xl text-gold-light sm:text-6xl">
              <AnimatedMoney value={res.total} />
            </p>
            <p className="mt-2 text-xs text-slate">
              {tx(originMap[origin].port, locale)} → {tx(destMap[dest].port, locale)} · {res.transit ? `${res.transit[0]}–${res.transit[1]} ${t.common.days}` : "—"}
            </p>
            <div className="mt-6">
              <CostBar lines={res.lines} total={res.total} />
              <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
                {res.lines.map((l) => (
                  <li key={l.key} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-mist">
                      <span className="size-2 rounded-full" style={{ background: LINE_COLORS[l.key] }} />
                      {t.calc.lines[l.key]}
                    </span>
                    <span className="tabular-nums text-ivory/90">{fmtMoney(l.amount, locale)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function TrackTeaser() {
  const { t, href, locale } = useI18n();
  const steps = ["confirmed", "sourcing", "quality_check", "shipped", "customs", "delivered"] as const;
  const active = 3;
  return (
    <section className="relative overflow-hidden py-24 lg:py-36">
      <div className="absolute inset-0">
        <Image src={IMAGES.ship} alt="" fill sizes="100vw" className="object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-b from-midnight via-midnight/80 to-midnight" />
      </div>
      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <Reveal className="lg:order-2">
          <SectionHead eyebrow={t.home.trackEyebrow} title={t.home.trackTitle} sub={t.home.trackSub} />
          <ButtonLink href={href("/track?n=QF-SH-48213")} className="mt-10">
            {t.home.trackCta}
            <ArrowRight className="size-4 rtl:-scale-x-100" />
          </ButtonLink>
        </Reveal>
        <Reveal delay={0.15} className="lg:order-1">
          <div className="panel glass p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs text-mist">{t.track.container}</p>
                <p className="font-mono text-sm tracking-wider text-ivory" dir="ltr">QF-SH-48213 · MSCU 482137-6</p>
              </div>
              <span className="rounded-full border border-info/30 bg-info/10 px-3 py-1 text-xs font-semibold text-info">{t.status.order.shipped}</span>
            </div>
            <svg viewBox="0 0 400 140" className="mt-6 w-full" aria-hidden>
              <path id="lane" d="M20 110 C 110 20, 260 20, 380 70" fill="none" stroke="rgba(201,164,92,0.25)" strokeWidth="1.5" strokeDasharray="4 6" />
              <motion.path
                d="M20 110 C 110 20, 260 20, 380 70"
                fill="none"
                stroke="url(#lg)"
                strokeWidth="2.5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 0.62 }}
                viewport={{ once: true }}
                transition={{ duration: 2.4, ease: [0.16, 1, 0.3, 1] }}
              />
              <defs>
                <linearGradient id="lg" x1="0" x2="1">
                  <stop offset="0" stopColor="#9c7a3c" />
                  <stop offset="1" stopColor="#f5e3b5" />
                </linearGradient>
              </defs>
              <circle cx="20" cy="110" r="5" fill="#c9a45c" />
              <circle cx="380" cy="70" r="5" fill="none" stroke="#c9a45c" strokeWidth="1.5" />
              <circle r="6" fill="#f5e3b5">
                <animateMotion dur="6s" repeatCount="indefinite" keyPoints="0;0.62;0.62" keyTimes="0;0.5;1" calcMode="linear" path="M20 110 C 110 20, 260 20, 380 70" />
              </circle>
            </svg>
            <div className="mt-2 flex justify-between text-xs text-mist">
              <span>{locale === "ar" ? "مومباي" : "Mumbai"}</span>
              <span>{locale === "ar" ? "الرياض" : "Riyadh"}</span>
            </div>
            <ol className="mt-7 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {steps.map((s, i) => (
                <li key={s} className="flex flex-col gap-2">
                  <span className={cn("h-1 rounded-full", i <= active ? "bg-gold" : "bg-ivory/10")} />
                  <span className={cn("text-[11px] leading-tight", i <= active ? "text-ivory" : "text-slate")}>{t.status.order[s]}</span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export function Why() {
  const { t } = useI18n();
  const icons = [ShieldCheck, ScanSearch, Wallet, Landmark];
  return (
    <section className="container-x py-24 lg:py-36">
      <Reveal>
        <SectionHead eyebrow={t.home.whyEyebrow} title={t.home.whyTitle} align="center" />
      </Reveal>
      <Stagger className="mt-16 grid overflow-hidden rounded-3xl border border-gold/12 sm:grid-cols-2 lg:grid-cols-4">
        {t.home.why.map((w, i) => {
          const Icon = icons[i];
          return (
            <StaggerItem key={w.title} className={cn("group relative p-7 transition-colors duration-500 hover:bg-gold/[0.04] sm:p-9", i > 0 && "border-t border-gold/12 sm:border-t-0", i % 2 === 1 && "sm:border-s sm:border-gold/12", i > 1 && "sm:border-t lg:border-t-0", i === 2 && "lg:border-s lg:border-gold/12")}>
              <Icon className="size-7 text-gold transition-transform duration-500 group-hover:-translate-y-1" strokeWidth={1.4} />
              <h3 className="mt-8 font-display text-2xl">{w.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mist">{w.text}</p>
            </StaggerItem>
          );
        })}
      </Stagger>
    </section>
  );
}

export function Testimonials() {
  const { t } = useI18n();
  return (
    <section className="border-y border-gold/10 bg-navy-950/50 py-24 lg:py-36">
      <div className="container-x">
        <Reveal>
          <SectionHead eyebrow={t.home.testimonialsEyebrow} title={t.home.testimonialsTitle} />
        </Reveal>
        <div className="no-scrollbar -mx-5 mt-14 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0">
          {t.home.testimonials.map((q, i) => (
            <Reveal key={q.name} delay={i * 0.1} className="w-[85%] shrink-0 snap-center sm:w-[60%] lg:w-auto">
              <figure className="panel flex h-full flex-col p-7 sm:p-9">
                <Quote className="size-8 text-gold/60 rtl:-scale-x-100" />
                <blockquote className="mt-6 flex-1 font-display text-xl leading-snug text-ivory/95">{q.quote}</blockquote>
                <figcaption className="mt-8 flex items-center gap-3 border-t border-ivory/8 pt-6">
                  <span className="grid size-11 place-items-center rounded-full bg-gradient-to-br from-gold-light to-gold-deep font-semibold text-ink">{q.name.charAt(0)}</span>
                  <span>
                    <span className="block text-sm font-semibold">{q.name}</span>
                    <span className="text-xs text-mist">{q.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PostCard({ post, priority }: { post: Post; priority?: boolean }) {
  const { t, href, locale } = useI18n();
  return (
    <Link href={href(`/blog/${post.slug}`)} className="group flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-ivory/8">
        <Image src={post.image} alt="" fill priority={priority} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.06]" />
        <span className="absolute start-4 top-4 rounded-full bg-ink/70 px-3 py-1 text-[11px] font-semibold text-gold-light">{tx(post.category, locale)}</span>
      </div>
      <div className="mt-5 flex items-center gap-3 text-xs text-slate">
        <span>{new Intl.DateTimeFormat(locale === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(post.date))}</span>
        <span className="size-1 rounded-full bg-slate" />
        <span>
          {post.readMin} {t.common.minRead}
        </span>
      </div>
      <h3 className="mt-3 font-display text-2xl leading-snug transition-colors group-hover:text-gold-light">{tx(post.title, locale)}</h3>
      <p className="mt-3 line-clamp-2 text-sm text-mist">{tx(post.excerpt, locale)}</p>
    </Link>
  );
}

export function Insights({ posts }: { posts: Post[] }) {
  const { t, href } = useI18n();
  return (
    <section className="container-x py-24 lg:py-36">
      <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <Reveal>
          <SectionHead eyebrow={t.home.insightsEyebrow} title={t.home.insightsTitle} />
        </Reveal>
        <Reveal delay={0.1}>
          <ButtonLink href={href("/blog")} variant="outline">
            {t.common.viewAll}
            <ArrowRight className="size-4 rtl:-scale-x-100" />
          </ButtonLink>
        </Reveal>
      </div>
      <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {posts.slice(0, 3).map((p, i) => (
          <Reveal key={p.slug} delay={i * 0.1} className={cn(i === 2 && "sm:hidden lg:block")}>
            <PostCard post={p} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function CtaBand() {
  const { t, href } = useI18n();
  return (
    <section className="container-x">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-gold/20">
          <Image src={IMAGES.portAerial} alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/40 rtl:bg-gradient-to-l" />
          <div className="relative max-w-2xl px-6 py-16 sm:px-14 sm:py-24">
            <h2 className="display text-4xl sm:text-6xl">
              <Rich text={t.home.ctaTitle} />
            </h2>
            <p className="mt-6 text-mist sm:text-lg">{t.home.ctaSub}</p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={href("/rfq")} size="lg">
                {t.home.ctaPrimary}
                <ArrowRight className="size-4 rtl:-scale-x-100" />
              </ButtonLink>
              <ButtonLink href={href("/contact")} variant="outline" size="lg">
                {t.home.ctaSecondary}
              </ButtonLink>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
