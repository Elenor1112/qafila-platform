import { Suspense } from "react";
import { FileCheck2, ShieldCheck, Timer } from "lucide-react";
import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { RfqWizard } from "@/components/forms/rfq-wizard";
import { IMAGES } from "@/lib/data/reference";

export async function generateMetadata({ params }: PageProps<"/[locale]/rfq">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/rfq", t.rfq.eyebrow, t.rfq.sub, IMAGES.docs);
}

export default async function RfqPage({ params }: PageProps<"/[locale]/rfq">) {
  const t = getDict(await localeOf(params));
  return (
    <>
      <PageHero eyebrow={t.rfq.eyebrow} title={t.rfq.title} sub={t.rfq.sub} image={IMAGES.docs} compact />
      <section className="container-x grid gap-10 pb-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <Suspense fallback={<div className="panel h-[600px]" />}>
            <RfqWizard />
          </Suspense>
        </div>
        <aside className="space-y-4 lg:col-span-4">
          {[
            { I: Timer, k: t.sourcing.benefits[0] },
            { I: FileCheck2, k: t.account.quote.breakdown },
            { I: ShieldCheck, k: t.sourcing.benefits[2] },
          ].map(({ I, k }) => (
            <div key={k} className="panel-solid flex items-center gap-4 p-5">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gold/10 text-gold"><I className="size-5" /></span>
              <span className="text-sm font-medium">{k}</span>
            </div>
          ))}
          <div className="panel p-6">
            <p className="eyebrow">{t.rfq.incoterm}</p>
            <ul className="mt-4 space-y-3 text-sm">
              {Object.entries(t.rfq.incoterms).map(([k, v]) => (
                <li key={k} className="flex gap-3"><span className="w-10 shrink-0 font-display text-gold-light">{k}</span><span className="text-mist">{v.split("—")[1]}</span></li>
              ))}
            </ul>
          </div>
        </aside>
      </section>
    </>
  );
}
