import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { FaqView } from "@/components/site/content-views";
import { faqs } from "@/lib/data/content";
import { tx } from "@/i18n/config";
import { ButtonLink } from "@/components/ui/primitives";

export async function generateMetadata({ params }: PageProps<"/[locale]/faq">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/faq", t.nav.faq, t.faq.sub);
}

export default async function FaqPage({ params }: PageProps<"/[locale]/faq">) {
  const l = await localeOf(params);
  const t = getDict(l);
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: tx(f.q, l), acceptedAnswer: { "@type": "Answer", text: tx(f.a, l) } })) };
  return (
    <>
      <PageHero eyebrow={t.faq.eyebrow} title={t.faq.title} sub={t.faq.sub} compact />
      <section className="container-x">
        <FaqView />
        <div className="panel mt-20 flex flex-col items-start justify-between gap-6 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="font-display text-3xl">{t.faq.stillQuestions}</p>
            <p className="mt-2 text-sm text-mist">{t.faq.stillText}</p>
          </div>
          <ButtonLink href={`/${l}/contact`}>{t.faq.contactUs}</ButtonLink>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </>
  );
}
