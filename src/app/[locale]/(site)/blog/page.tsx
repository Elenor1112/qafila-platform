import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { BlogList } from "@/components/site/content-views";

export async function generateMetadata({ params }: PageProps<"/[locale]/blog">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/blog", t.nav.insights, t.blog.sub);
}

export default async function BlogPage({ params }: PageProps<"/[locale]/blog">) {
  const t = getDict(await localeOf(params));
  return (
    <>
      <PageHero eyebrow={t.blog.eyebrow} title={t.blog.title} sub={t.blog.sub} compact />
      <BlogList />
    </>
  );
}
