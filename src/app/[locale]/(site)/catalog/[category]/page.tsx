import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getDict } from "@/i18n";
import { PageHero } from "@/components/site/page-hero";
import { CatalogView } from "@/components/catalog/catalog";
import { localeOf, pageMeta } from "@/lib/seo";
import { categories, categoryMap } from "@/lib/data/reference";
import { tx } from "@/i18n/config";
import type { CategoryKey } from "@/lib/types";

export const dynamicParams = false;
export function generateStaticParams() {
  return categories.map((c) => ({ category: c.key }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/catalog/[category]">) {
  const l = await localeOf(params);
  const { category } = await params;
  const c = categoryMap[category as CategoryKey];
  if (!c) return {};
  return pageMeta(l, `/catalog/${category}`, tx(c.name, l), tx(c.desc, l), c.image);
}

export default async function CategoryPage({ params }: PageProps<"/[locale]/catalog/[category]">) {
  const l = await localeOf(params);
  const { category } = await params;
  const c = categoryMap[category as CategoryKey];
  if (!c) notFound();
  const t = getDict(l);
  return (
    <>
      <PageHero eyebrow={t.catalog.eyebrow} title={tx(c.name, l)} sub={tx(c.desc, l)} image={c.image} compact />
      <Suspense fallback={<div className="container-x h-96" />}>
        <CatalogView fixedCategory={c.key} />
      </Suspense>
    </>
  );
}
