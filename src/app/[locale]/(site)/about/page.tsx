import Image from "next/image";
import { Award, MapPin } from "lucide-react";
import { getDict } from "@/i18n";
import { tx } from "@/i18n/config";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { Reveal } from "@/components/ui/motion";
import { SectionHead } from "@/components/ui/primitives";
import { CtaBand } from "@/components/home/sections";
import { IMAGES } from "@/lib/data/reference";
import { brand } from "@/config/brand";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/about", t.nav.about, t.about.intro, IMAGES.dubai);
}

export default async function About({ params }: PageProps<"/[locale]/about">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return (
    <>
      <PageHero eyebrow={t.about.eyebrow} title={t.about.title} sub={t.about.intro} image={IMAGES.dubai} />

      <section className="container-x grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-32">
        <Reveal>
          <div className="relative aspect-[4/5] overflow-hidden rounded-3xl border border-ivory/8">
            <Image src={IMAGES.meeting} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
            <div className="absolute bottom-6 start-6 end-6">
              <p className="font-display text-6xl text-gold-light">{new Date().getFullYear() - brand.founded}+</p>
              <p className="mt-1 text-sm text-ivory/80">{l === "ar" ? "عامًا من الخبرة في التجارة الدولية" : "years in international trade"}</p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="eyebrow">{t.about.storyTitle}</p>
          {t.about.story.map((p, i) => (
            <p key={i} className={i === 0 ? "mt-6 font-display text-2xl leading-snug sm:text-3xl" : "mt-6 leading-relaxed text-mist"}>
              {p}
            </p>
          ))}
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {[
              { k: t.about.missionTitle, v: t.about.mission },
              { k: t.about.visionTitle, v: t.about.vision },
            ].map((x) => (
              <div key={x.k} className="panel p-6">
                <p className="eyebrow">{x.k}</p>
                <p className="mt-3 text-sm leading-relaxed text-ivory/85">{x.v}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="border-y border-gold/10 bg-navy-950/50 py-20 lg:py-32">
        <div className="container-x">
          <Reveal>
            <SectionHead title={t.about.valuesTitle} />
          </Reveal>
          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-gold/12 bg-gold/12 sm:grid-cols-2 lg:grid-cols-4">
            {t.about.values.map((v, i) => (
              <Reveal key={v.title} delay={i * 0.08} className="bg-midnight p-8">
                <span className="font-display text-5xl text-transparent [-webkit-text-stroke:1px_rgba(201,164,92,0.5)]">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 font-display text-2xl">{v.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-mist">{v.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="container-x py-20 lg:py-32">
        <Reveal>
          <SectionHead title={t.about.timelineTitle} />
        </Reveal>
        <ol className="relative mt-14 grid gap-10 border-s border-gold/20 ps-8 lg:grid-cols-6 lg:gap-6 lg:border-s-0 lg:border-t lg:ps-0 lg:pt-10">
          {t.about.timeline.map((m, i) => (
            <Reveal as="li" key={m.year} delay={i * 0.08} className="relative">
              <span className="absolute -start-[37px] top-1.5 size-3 rounded-full border-2 border-gold bg-midnight lg:-top-[47px] lg:start-0" />
              <p className="font-display text-4xl text-gold-light">{m.year}</p>
              <p className="mt-3 text-sm leading-relaxed text-mist">{m.text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="container-x pb-20 lg:pb-32">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <Reveal>
              <SectionHead title={t.about.officesTitle} />
            </Reveal>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {brand.offices.map((o, i) => (
                <Reveal key={o.city.en} delay={i * 0.08}>
                  <div className="panel p-6">
                    <MapPin className="size-5 text-gold" />
                    <p className="mt-4 font-display text-2xl">{tx(o.city, l)}</p>
                    <p className="text-sm text-mist">{tx(o.role, l)}</p>
                    <p className="mt-4 font-mono text-[11px] text-slate" dir="ltr">{o.coords[0].toFixed(2)}°N, {o.coords[1].toFixed(2)}°E</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
          <div>
            <Reveal>
              <SectionHead title={t.about.certTitle} />
            </Reveal>
            <ul className="mt-10 space-y-3">
              {t.about.certs.map((c, i) => (
                <Reveal as="li" key={c} delay={i * 0.08}>
                  <div className="panel-solid flex items-center gap-4 p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold/30 text-gold">
                      <Award className="size-5" />
                    </span>
                    <span className="text-sm font-medium">{c}</span>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
