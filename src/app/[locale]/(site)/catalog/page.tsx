import { Suspense } from "react";
import { getDict } from "@/i18n";
import { PageHero } from "@/components/site/page-hero";
import { CatalogView } from "@/components/catalog/catalog";
import { localeOf, pageMeta } from "@/lib/seo";
import { IMAGES } from "@/lib/data/reference";

export async function generateMetadata({ params }: PageProps<"/[locale]/catalog">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/catalog", t.nav.catalog, t.catalog.sub, IMAGES.warehouse);
}

export default async function CatalogPage({ params }: PageProps<"/[locale]/catalog">) {
  const t = getDict(await localeOf(params));
  return (
    <>
      <PageHero eyebrow={t.catalog.eyebrow} title={t.catalog.title} sub={t.catalog.sub} image={IMAGES.warehouse} compact />
      <Suspense fallback={<div className="container-x h-96" />}>
        <CatalogView />
      </Suspense>
    </>
  );
}
