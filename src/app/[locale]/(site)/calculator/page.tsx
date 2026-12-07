import { Suspense } from "react";
import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { Calculator } from "@/components/forms/calculator";
import { IMAGES } from "@/lib/data/reference";

export async function generateMetadata({ params }: PageProps<"/[locale]/calculator">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/calculator", t.nav.calculator, t.calc.sub, IMAGES.portGrid);
}

export default async function CalculatorPage({ params }: PageProps<"/[locale]/calculator">) {
  const t = getDict(await localeOf(params));
  return (
    <>
      <PageHero eyebrow={t.calc.eyebrow} title={t.calc.title} sub={t.calc.sub} image={IMAGES.portGrid} compact />
      <section className="container-x pb-10">
        <Suspense fallback={<div className="panel h-[600px]" />}>
          <Calculator />
        </Suspense>
      </section>
    </>
  );
}
