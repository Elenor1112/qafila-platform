"use client";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { ArrowRight, ArrowDown } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { ButtonLink } from "@/components/ui/primitives";
import { Counter, Magnetic, SplitHeadline } from "@/components/ui/motion";
import { origins, destinations } from "@/lib/data/reference";
import { tx } from "@/i18n/config";

const Globe = dynamic(() => import("@/components/globe/globe").then((m) => m.Globe), {
  ssr: false,
  loading: () => <div className="aspect-square w-full rounded-full bg-[radial-gradient(circle_at_50%_40%,rgba(31,44,82,0.6),transparent_65%)]" />,
});

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const { t, href, locale } = useI18n();
  return (
    <section className="relative overflow-hidden pt-[calc(72px+env(safe-area-inset-top))]">
      {/* backdrop */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(70%_60%_at_75%_35%,rgba(31,44,82,0.55),transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(40%_35%_at_20%_15%,rgba(201,164,92,0.10),transparent_70%)]" />
        <svg className="absolute inset-0 size-full opacity-[0.07] [mask-image:radial-gradient(70%_60%_at_50%_30%,#000,transparent)]">
          <defs>
            <pattern id="grid" width="56" height="56" patternUnits="userSpaceOnUse">
              <path d="M56 0H0V56" fill="none" stroke="#c9a45c" strokeWidth="0.6" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="container-x relative grid items-center gap-6 pb-10 pt-10 lg:min-h-[calc(100svh-72px)] lg:grid-cols-12 lg:pb-16 lg:pt-6">
        <div className="relative z-10 lg:col-span-7">
          <motion.p
            className="eyebrow flex items-center gap-3"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
          >
            <span className="h-px w-10 bg-gold/60" />
            {t.home.heroEyebrow}
          </motion.p>
          <h1 className="display mt-6 text-[2.75rem] leading-[1.02] sm:text-7xl lg:text-[5.4rem] xl:text-[6rem]">
            <SplitHeadline text={t.home.heroTitle} delay={0.2} />
          </h1>
          <motion.p
            className="mt-7 max-w-xl text-[1.02rem] leading-relaxed text-mist sm:text-lg"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.75 }}
          >
            {t.home.heroSub}
          </motion.p>
          <motion.div
            className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 0.9 }}
          >
            <Magnetic>
              <ButtonLink href={href("/rfq")} size="lg" className="w-full sm:w-auto">
                {t.home.heroPrimary}
                <ArrowRight className="size-4 transition-transform group-hover/btn:translate-x-1 rtl:-scale-x-100 rtl:group-hover/btn:-translate-x-1" />
              </ButtonLink>
            </Magnetic>
            <ButtonLink href={href("/catalog")} variant="outline" size="lg">
              {t.home.heroSecondary}
            </ButtonLink>
          </motion.div>
        </div>

        <motion.div
          className="relative -mx-[12%] mt-4 lg:col-span-5 lg:mx-0 lg:-me-[18%] lg:mt-0"
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.6, ease: EASE, delay: 0.3 }}
        >
          <Globe className="mx-auto max-w-[760px]" />
          <motion.div
            className="panel absolute bottom-[12%] start-[14%] hidden items-center gap-3 px-4 py-3 sm:flex lg:start-[-4%]"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: EASE, delay: 1.4 }}
          >
            <span className="relative flex size-2.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex size-2.5 rounded-full bg-success" />
            </span>
            <span className="text-xs">
              <span className="block font-semibold text-ivory">{t.home.heroLive}</span>
              <span className="text-mist">
                {tx(origins[0].port, locale)} → {tx(destinations[0].port, locale)} · 24–30 {t.common.days}
              </span>
            </span>
          </motion.div>
        </motion.div>
      </div>

      {/* stats */}
      <div className="container-x relative">
        <motion.dl
          className="grid grid-cols-2 border-t border-gold/12 lg:grid-cols-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 1.1 }}
        >
          {t.home.stats.map((s, i) => (
            <div key={i} className={`py-7 lg:py-9 ${i % 2 === 1 ? "border-s border-gold/12 ps-5 sm:ps-8" : ""} ${i > 1 ? "border-t border-gold/12 lg:border-t-0" : ""} ${i >= 1 ? "lg:border-s lg:ps-8" : ""}`}>
              <dt className="order-2 mt-2 text-[13px] text-mist">{s.label}</dt>
              <dd className="font-display text-[2.1rem] leading-none text-ivory sm:text-5xl">
                <Counter value={s.value} decimals={s.decimals} prefix={s.prefix} suffix={s.suffix} locale={locale} />
              </dd>
            </div>
          ))}
        </motion.dl>
        <a href="#modules" className="absolute -top-14 end-5 hidden items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-mist hover:text-gold-light lg:flex">
          {t.home.heroScroll}
          <ArrowDown className="size-3.5 animate-float" />
        </a>
      </div>
    </section>
  );
}

export function LaneMarquee() {
  const { locale, dir } = useI18n();
  const lanes: [number, number][] = [[0, 0], [1, 0], [2, 1], [4, 0], [6, 1], [3, 0], [5, 1], [7, 0], [8, 2], [9, 1]];
  const items = lanes.map(([o, d]) => `${tx(origins[o].port, locale)}  →  ${tx(destinations[d].port, locale)}`);
  return (
    <div className="relative overflow-hidden border-y border-gold/10 bg-navy-950/60 py-5 mask-fade-x" aria-hidden>
      <div className={`flex w-max gap-12 ${dir === "rtl" ? "animate-marquee-rtl" : "animate-marquee"}`}>
        {[...items, ...items].map((s, i) => (
          <span key={i} className="flex items-center gap-12 whitespace-nowrap font-display text-lg text-ivory/60 sm:text-xl">
            {s}
            <svg viewBox="0 0 10 10" className="size-2 fill-gold/70"><path d="M5 0l1.2 3.8L10 5 6.2 6.2 5 10 3.8 6.2 0 5l3.8-1.2z" /></svg>
          </span>
        ))}
      </div>
    </div>
  );
}
