import { localeOf, pageMeta } from "@/lib/seo";
import { posts } from "@/lib/data/content";
import { tx } from "@/i18n/config";
import { PostBody } from "@/components/site/content-views";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const l = await localeOf(params);
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  if (!p) return {};
  const meta = pageMeta(l, `/blog/${slug}`, tx(p.title, l), tx(p.excerpt, l), p.image);
  return { ...meta, openGraph: { ...meta.openGraph, type: "article", publishedTime: p.date, authors: [p.author] } };
}

export default async function PostPage({ params }: PageProps<"/[locale]/blog/[slug]">) {
  const { slug } = await params;
  const p = posts.find((x) => x.slug === slug);
  const ld = p && { "@context": "https://schema.org", "@type": "Article", headline: p.title.en, datePublished: p.date, author: { "@type": "Person", name: p.author }, image: `https://images.unsplash.com/photo-${p.image}?w=1200` };
  return (
    <>
      <PostBody slug={slug} />
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
    </>
  );
}
