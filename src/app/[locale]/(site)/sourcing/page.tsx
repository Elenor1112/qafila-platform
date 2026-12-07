import { Suspense } from "react";
import { Check, Clock, ShieldCheck, Sparkles } from "lucide-react";
import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { SourcingForm } from "@/components/forms/sourcing-form";
import { Reveal } from "@/components/ui/motion";
import { IMAGES } from "@/lib/data/reference";

export async function generateMetadata({ params }: PageProps<"/[locale]/sourcing">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/sourcing", t.nav.sourcing, t.sourcing.sub, IMAGES.parcels);
}

export default async function SourcingPage({ params }: PageProps<"/[locale]/sourcing">) {
  const t = getDict(await localeOf(params));
  const icons = [Clock, Sparkles, ShieldCheck];
  return (
    <>
      <PageHero eyebrow={t.sourcing.eyebrow} title={t.sourcing.title} sub={t.sourcing.sub} image={IMAGES.parcels} compact />
      <section className="container-x grid gap-10 pb-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense fallback={<div className="panel h-[600px]" />}>
            <SourcingForm />
          </Suspense>
        </div>
        <aside className="lg:col-span-4">
          <div className="lg:sticky lg:top-28 space-y-4">
            {t.sourcing.benefits.map((b, i) => {
              const I = icons[i];
              return (
                <Reveal key={b} delay={i * 0.08}>
                  <div className="panel-solid flex items-center gap-4 p-5">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/10 text-gold"><I className="size-5" /></span>
                    <span className="text-sm font-medium">{b}</span>
                  </div>
                </Reveal>
              );
            })}
            <Reveal delay={0.25}>
              <div className="panel p-6">
                <p className="eyebrow">{t.home.processEyebrow.split("/")[1]}</p>
                <ol className="mt-5 space-y-4">
                  {t.home.process.map((s, i) => (
                    <li key={s.title} className="flex gap-3">
                      <span className="grid size-6 shrink-0 place-items-center rounded-full border border-gold/40 text-[11px] text-gold">{i + 1}</span>
                      <div>
                        <p className="text-sm font-semibold">{s.title}</p>
                        <p className="text-xs text-mist">{s.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="mt-6 flex items-center gap-2 text-xs text-success"><Check className="size-4" />{t.sourcing.benefits[1]}</p>
              </div>
            </Reveal>
          </div>
        </aside>
      </section>
    </>
  );
}
