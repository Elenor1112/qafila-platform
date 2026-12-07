import type { MetadataRoute } from "next";
import { brand } from "@/config/brand";
import { locales } from "@/i18n/config";
import { categories } from "@/lib/data/reference";
import { products } from "@/lib/data/products";
import { posts } from "@/lib/data/content";

const STATIC = ["", "/about", "/services", "/catalog", "/sourcing", "/rfq", "/calculator", "/track", "/blog", "/faq", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...STATIC.map((p) => ({ p, priority: p === "" ? 1 : 0.8 })),
    ...categories.map((c) => ({ p: `/catalog/${c.key}`, priority: 0.7 })),
    ...products.map((x) => ({ p: `/product/${x.slug}`, priority: 0.6 })),
    ...posts.map((x) => ({ p: `/blog/${x.slug}`, priority: 0.5 })),
  ];
  return paths.flatMap(({ p, priority }) =>
    locales.map((l) => ({
      url: `${brand.url}/${l}${p}`,
      lastModified: new Date("2026-12-01"),
      priority,
      alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${brand.url}/${x}${p}`])) },
    })),
  );
}
