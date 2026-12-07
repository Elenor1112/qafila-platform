import Link from "next/link";
import { notFound } from "next/navigation";
import { BadgeCheck, Clock, Globe, Package2, ShieldCheck, Factory, Ship, Plane, Truck } from "lucide-react";
import { getDict } from "@/i18n";
import { fmtMoney, fmtNum, tx } from "@/i18n/config";
import { localeOf, pageMeta } from "@/lib/seo";
import { products, productBySlug, supplierMap } from "@/lib/data/products";
import { categoryMap, originMap } from "@/lib/data/reference";
import { Gallery, ProductActions, EstimateLink } from "@/components/catalog/product-client";
import { ProductCard } from "@/components/catalog/catalog";
import { Badge, Stars } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/motion";
import { brand } from "@/config/brand";

export const dynamicParams = false;
export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/product/[slug]">) {
  const l = await localeOf(params);
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) return {};
  return pageMeta(l, `/product/${slug}`, tx(p.name, l), tx(p.short, l), p.images[0]);
}

export default async function ProductPage({ params }: PageProps<"/[locale]/product/[slug]">) {
  const l = await localeOf(params);
  const { slug } = await params;
  const p = productBySlug(slug);
  if (!p) notFound();
  const t = getDict(l);
  const s = supplierMap[p.supplierId];
  const cat = categoryMap[p.category];
  const similar = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 3);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name.en,
    sku: p.sku,
    description: p.short.en,
    image: `https://images.unsplash.com/photo-${p.images[0]}?w=1200`,
    brand: { "@type": "Brand", name: brand.name },
    countryOfOrigin: originMap[p.origin].name.en,
    offers: { "@type": "AggregateOffer", priceCurrency: "USD", lowPrice: p.tiers[2].price, highPrice: p.price, availability: "https://schema.org/InStock" },
    aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: 24 },
  };
  const shipIcons = { sea: Ship, air: Plane, land: Truck };
  return (
    <div className="pt-[calc(72px+env(safe-area-inset-top))]">
      <div className="container-x pt-8 lg:pt-12">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-slate" aria-label="Breadcrumb">
          <Link href={`/${l}`} className="hover:text-ivory">{t.nav.home}</Link>/
          <Link href={`/${l}/catalog`} className="hover:text-ivory">{t.nav.catalog}</Link>/
          <Link href={`/${l}/catalog/${p.category}`} className="hover:text-ivory">{tx(cat.name, l)}</Link>
        </nav>
        <div className="mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <Gallery images={p.images} alt={tx(p.name, l)} />
          </Reveal>
          <Reveal delay={0.1}>
            <div className="flex flex-wrap items-center gap-2">
              <Badge>{tx(cat.name, l)}</Badge>
              {s?.verified && (
                <Badge tone="success">
                  <BadgeCheck className="size-3.5" />
                  {t.catalog.verified}
                </Badge>
              )}
              <span className="font-mono text-xs text-slate">{p.sku}</span>
            </div>
            <h1 className="display mt-5 text-4xl sm:text-5xl">{tx(p.name, l)}</h1>
            <p className="mt-5 text-lg leading-relaxed text-mist">{tx(p.short, l)}</p>

            <div className="mt-8 flex items-end gap-3">
              <span className="text-sm text-slate">{t.common.from}</span>
              <span className="font-display text-5xl text-gold-light">{fmtMoney(p.price, l, "USD", p.price < 10 ? 2 : 0)}</span>
              <span className="pb-1.5 text-sm text-mist">/ {tx(p.unit, l)}</span>
            </div>
            <p className="mt-2 text-xs text-slate">{t.product.indicative}</p>

            <div className="mt-6 overflow-hidden rounded-2xl border border-ivory/8">
              <p className="border-b border-ivory/8 bg-navy-900/70 px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">{t.product.priceTiers}</p>
              <div className="grid grid-cols-3 divide-x divide-ivory/8 rtl:divide-x-reverse">
                {p.tiers.map((tier) => (
                  <div key={tier.min} className="px-4 py-4">
                    <p className="text-xs text-mist">≥ {fmtNum(tier.min, l)}</p>
                    <p className="mt-1 font-display text-xl tabular-nums">{fmtMoney(tier.price, l, "USD", tier.price < 10 ? 2 : 0)}</p>
                  </div>
                ))}
              </div>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-3">
              {[
                { icon: Package2, k: t.product.moq, v: `${fmtNum(p.moq, l)} ${tx(p.unit, l)}` },
                { icon: Clock, k: t.product.leadTime, v: `${p.leadDays} ${t.common.days}` },
                { icon: Globe, k: t.product.origin, v: tx(originMap[p.origin].name, l) },
                { icon: ShieldCheck, k: t.product.hsCode, v: p.hs },
              ].map((x) => (
                <div key={x.k} className="panel-solid flex items-start gap-3 p-4">
                  <x.icon className="mt-0.5 size-4 shrink-0 text-gold" />
                  <div>
                    <dt className="text-xs text-slate">{x.k}</dt>
                    <dd className="mt-0.5 text-sm font-semibold">{x.v}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              <ProductActions p={p} />
              <div className="mt-3">
                <EstimateLink p={p} />
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-20 grid gap-10 lg:grid-cols-3">
          <Reveal className="lg:col-span-2">
            <h2 className="font-display text-3xl">{t.product.specs}</h2>
            <div className="mt-6 overflow-hidden rounded-2xl border border-ivory/8">
              <table className="w-full text-sm">
                <tbody>
                  {p.specs.map((sp, i) => (
                    <tr key={i} className="border-b border-ivory/6 last:border-0 odd:bg-navy-900/50">
                      <th className="w-2/5 px-5 py-4 text-start font-medium text-mist">{tx(sp.k, l)}</th>
                      <td className="px-5 py-4 text-ivory" dir="auto">{sp.v}</td>
                    </tr>
                  ))}
                  <tr className="odd:bg-navy-900/50">
                    <th className="px-5 py-4 text-start font-medium text-mist">{t.product.certifications}</th>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-2">
                        {p.certs.map((c) => (
                          <Badge key={c} tone="muted">{c}</Badge>
                        ))}
                      </div>
                    </td>
                  </tr>
                  <tr className="odd:bg-navy-900/50">
                    <th className="px-5 py-4 text-start font-medium text-mist">{t.product.shipping}</th>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap gap-3 text-mist">
                        {(["sea", "air", ...(p.origin === "TR" ? ["land"] : [])] as ("sea" | "air" | "land")[]).map((m) => {
                          const I = shipIcons[m];
                          return (
                            <span key={m} className="inline-flex items-center gap-1.5">
                              <I className="size-4 text-gold" />
                              {t.common[m]}
                            </span>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Reveal>
          {s && (
            <Reveal delay={0.1}>
              <h2 className="font-display text-3xl">{t.product.supplier}</h2>
              <div className="panel mt-6 p-6">
                <div className="flex items-start gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold">
                    <Factory className="size-6" />
                  </span>
                  <div>
                    <p className="font-semibold">{s.name}</p>
                    <p className="text-sm text-mist">{tx(s.city, l)}, {tx(originMap[s.country].name, l)}</p>
                  </div>
                </div>
                <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-ivory/8 pt-5 text-center">
                  <div>
                    <dt className="text-[11px] text-slate">{t.product.rating}</dt>
                    <dd className="mt-1"><Stars value={s.rating} /></dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate">{l === "ar" ? "الالتزام" : "On-time"}</dt>
                    <dd className="mt-1 text-sm font-semibold">{s.onTime}%</dd>
                  </div>
                  <div>
                    <dt className="text-[11px] text-slate">{l === "ar" ? "منذ" : "Since"}</dt>
                    <dd className="mt-1 text-sm font-semibold">{s.since}</dd>
                  </div>
                </dl>
                <p className="mt-5 flex items-center gap-2 text-xs text-success">
                  <BadgeCheck className="size-4" />
                  {t.product.sample}
                </p>
              </div>
            </Reveal>
          )}
        </div>

        {similar.length > 0 && (
          <section className="mt-24">
            <h2 className="font-display text-3xl">{t.product.similar}</h2>
            <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3">
              {similar.map((x) => (
                <ProductCard key={x.id} p={x} />
              ))}
            </div>
          </section>
        )}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    </div>
  );
}
