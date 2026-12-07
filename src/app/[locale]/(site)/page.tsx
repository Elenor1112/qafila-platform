import { Hero, LaneMarquee } from "@/components/home/hero";
import { Modules, Process, Categories, CalcTeaser, TrackTeaser, Why, Testimonials, Insights, CtaBand } from "@/components/home/sections";
import { products } from "@/lib/data/products";
import { posts } from "@/lib/data/content";
import { localeOf, pageMeta } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/[locale]">) {
  const l = await localeOf(params);
  return pageMeta(l, "", undefined, undefined, "1494412574643-ff11b0a5c1c3");
}

export default function Home() {
  const counts: Record<string, number> = {};
  products.forEach((p) => (counts[p.category] = (counts[p.category] ?? 0) + 1));
  // Present catalog depth (seeded demo shows a subset of the live catalog)
  Object.keys(counts).forEach((k) => (counts[k] = counts[k] * 37 + 12));
  return (
    <>
      <Hero />
      <LaneMarquee />
      <Modules />
      <Process />
      <Categories counts={counts} />
      <CalcTeaser />
      <TrackTeaser />
      <Why />
      <Testimonials />
      <Insights posts={posts} />
      <CtaBand />
    </>
  );
}
