import Image from "next/image";
import { Check, ScanSearch, ShieldCheck, Ship, Landmark, Warehouse, ShoppingBag, Factory, Wallet } from "lucide-react";
import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/primitives";
import { CtaBand } from "@/components/home/sections";
import { IMAGES } from "@/lib/data/reference";

const ICONS = { sourcing: ScanSearch, qc: ShieldCheck, freight: Ship, customs: Landmark, warehouse: Warehouse, personal: ShoppingBag, oem: Factory, finance: Wallet } as const;

export async function generateMetadata({ params }: PageProps<"/[locale]/services">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/services", t.nav.services, t.services.sub, IMAGES.ship);
}

export default async function Services({ params }: PageProps<"/[locale]/services">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return (
    <>
      <PageHero eyebrow={t.services.eyebrow} title={t.services.title} sub={t.services.sub} image={IMAGES.ship} />
      <section className="container-x py-16 lg:py-24">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {t.services.items.map((s, i) => {
            const Icon = ICONS[s.key as keyof typeof ICONS];
            return (
              <Reveal key={s.key} delay={(i % 4) * 0.08}>
                <article id={s.key} className="group panel flex h-full flex-col p-7 transition-colors duration-500 hover:border-gold/35">
                  <div className="flex items-center justify-between">
                    <span className="grid size-12 place-items-center rounded-2xl bg-gold/10 text-gold transition-transform duration-500 group-hover:-translate-y-1">
                      <Icon className="size-6" strokeWidth={1.5} />
                    </span>
                    <span className="font-display text-3xl text-transparent [-webkit-text-stroke:1px_rgba(201,164,92,0.35)]">{String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h2 className="mt-8 font-display text-2xl">{s.title}</h2>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-mist">{s.text}</p>
                  <ul className="mt-6 space-y-2 border-t border-ivory/8 pt-5">
                    {s.points.map((p) => (
                      <li key={p} className="flex items-center gap-2.5 text-[13px] text-ivory/85">
                        <Check className="size-3.5 text-gold" />
                        {p}
                      </li>
                    ))}
                  </ul>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="container-x grid gap-6 pb-24 lg:grid-cols-2">
        {[
          { title: t.services.b2bTitle, tag: "B2B", img: IMAGES.forklift, points: t.home.b2bPoints, href: `/${l}/rfq`, cta: t.nav.requestQuote },
          { title: t.services.b2cTitle, tag: "B2C", img: IMAGES.shopping, points: t.home.b2cPoints, href: `/${l}/sourcing?tab=link`, cta: t.sourcing.tabLink },
        ].map((c, i) => (
          <Reveal key={c.tag} delay={i * 0.1}>
            <div className="relative overflow-hidden rounded-3xl border border-gold/15">
              <Image src={c.img} alt="" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover opacity-35" />
              <div className="absolute inset-0 bg-gradient-to-t from-midnight via-midnight/85 to-midnight/50" />
              <div className="relative p-8 sm:p-12">
                <span className="rounded-full border border-gold/40 px-3 py-1 text-[11px] font-bold tracking-[0.2em] text-gold-light">{c.tag}</span>
                <h2 className="mt-6 font-display text-4xl">{c.title}</h2>
                <ul className="mt-8 space-y-3">
                  {c.points.map((p) => (
                    <li key={p} className="flex items-center gap-3 text-sm">
                      <span className="grid size-5 place-items-center rounded-full bg-gold/15 text-gold"><Check className="size-3" /></span>
                      {p}
                    </li>
                  ))}
                </ul>
                <ButtonLink href={c.href} className="mt-10">{c.cta}</ButtonLink>
              </div>
            </div>
          </Reveal>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
