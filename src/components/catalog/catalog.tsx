"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useMemo, useState, useEffect, useDeferredValue } from "react";
import { AnimatePresence, motion } from "motion/react";
import { LayoutGrid, List, Search, SlidersHorizontal, Plus, Check, Clock, Package2, X, ArrowRight } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { categories, categoryMap, originMap, origins } from "@/lib/data/reference";
import { fmtMoney, fmtNum, tx } from "@/i18n/config";
import { useStore } from "@/lib/store";
import type { CategoryKey, OriginKey, Product } from "@/lib/types";
import { Badge, ButtonLink, Stars } from "@/components/ui/primitives";
import { Drawer, toast } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";

export function ProductCard({ p, view = "grid" }: { p: Product; view?: "grid" | "list" }) {
  const { t, href, locale } = useI18n();
  const add = useStore((s) => s.addToCart);
  const inCart = useStore((s) => s.rfqCart.some((c) => c.productId === p.id));
  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    add(p.id, p.moq);
    toast(`${t.product.addedToRfq} · ${tx(p.name, locale)}`);
  };
  return (
    <Link
      href={href(`/product/${p.slug}`)}
      className={cn(
        "group relative flex overflow-hidden rounded-2xl border border-ivory/8 bg-navy-900/60 transition-[border-color,transform] duration-500 hover:border-gold/35",
        view === "grid" ? "flex-col" : "flex-row",
      )}
    >
      <div className={cn("relative shrink-0 overflow-hidden bg-navy-800", view === "grid" ? "aspect-[4/3] w-full" : "w-32 sm:w-56")}>
        <Image src={p.images[0]} alt={tx(p.name, locale)} fill sizes={view === "grid" ? "(min-width:1280px) 25vw, (min-width:640px) 33vw, 50vw" : "224px"} className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.07]" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/60 to-transparent" />
        {view === "grid" && (
          <span className="absolute start-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-gold-light">{tx(categoryMap[p.category].name, locale)}</span>
        )}
        <button
          onClick={onAdd}
          aria-label={t.product.addToRfq}
          className={cn(
            "absolute bottom-3 end-3 grid size-10 place-items-center rounded-full border transition-all duration-300",
            inCart ? "border-gold bg-gold text-ink" : "border-ivory/25 bg-ink/60 text-ivory hover:border-gold hover:bg-gold hover:text-ink",
          )}
        >
          {inCart ? <Check className="size-4" /> : <Plus className="size-4" />}
        </button>
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 text-[11px] text-slate">
          <span className="font-mono">{p.sku}</span>
          <Stars value={p.rating} />
        </div>
        <h3 className="mt-2 line-clamp-2 font-display text-[1.05rem] leading-snug text-ivory sm:text-lg">{tx(p.name, locale)}</h3>
        {view === "list" && <p className="mt-2 line-clamp-2 hidden text-sm text-mist sm:block">{tx(p.short, locale)}</p>}
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-mist">
          <span className="inline-flex items-center gap-1.5"><span className="font-semibold text-ivory/80">{p.origin}</span>{tx(originMap[p.origin].name, locale)}</span>
          <span className="inline-flex items-center gap-1.5"><Package2 className="size-3.5 text-gold/70" />{fmtNum(p.moq, locale)}</span>
          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5 text-gold/70" />{p.leadDays} {t.common.days}</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <p className="text-[11px] text-slate">
            {t.common.from}
            <span className="ms-1.5 font-display text-xl text-gold-light">{fmtMoney(p.price, locale, "USD", p.price < 10 ? 2 : 0)}</span>
            <span className="ms-1">{t.common.perUnit.replace("unit", tx(p.unit, locale))}</span>
          </p>
        </div>
      </div>
    </Link>
  );
}

type SortKey = "featured" | "priceAsc" | "priceDesc" | "leadTime" | "rating";

export function CatalogView({ fixedCategory }: { fixedCategory?: CategoryKey }) {
  const { t, locale, href } = useI18n();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const all = useStore((s) => s.products);
  const [q, setQ] = useState(sp.get("q") ?? "");
  const dq = useDeferredValue(q);
  const cat = (fixedCategory ?? sp.get("cat") ?? "") as CategoryKey | "";
  const origin = (sp.get("origin") ?? "") as OriginKey | "";
  const maxMoq = +(sp.get("moq") ?? 0);
  const maxPrice = +(sp.get("price") ?? 0);
  const sort = (sp.get("sort") ?? "featured") as SortKey;
  const [view, setView] = useState<"grid" | "list">("grid");
  const [drawer, setDrawer] = useState(false);

  const setParam = (k: string, v: string) => {
    const next = new URLSearchParams(sp.toString());
    if (v) next.set(k, v);
    else next.delete(k);
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
  };
  useEffect(() => {
    const id = setTimeout(() => {
      if ((sp.get("q") ?? "") !== dq) setParam("q", dq);
    }, 300);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq]);

  const list = useMemo(() => {
    const needle = dq.trim().toLowerCase();
    const r = all.filter((p) => {
      if (cat && p.category !== cat) return false;
      if (origin && p.origin !== origin) return false;
      if (maxMoq && p.moq > maxMoq) return false;
      if (maxPrice && p.price > maxPrice) return false;
      if (needle) {
        const hay = `${p.name.en} ${p.name.ar} ${p.short.en} ${p.short.ar} ${p.sku} ${p.specs.map((s) => s.v).join(" ")} ${p.certs.join(" ")}`.toLowerCase();
        if (!needle.split(/\s+/).every((w) => hay.includes(w))) return false;
      }
      return true;
    });
    const sorters: Record<SortKey, (a: Product, b: Product) => number> = {
      featured: (a, b) => Number(!!b.featured) - Number(!!a.featured),
      priceAsc: (a, b) => a.price - b.price,
      priceDesc: (a, b) => b.price - a.price,
      leadTime: (a, b) => a.leadDays - b.leadDays,
      rating: (a, b) => b.rating - a.rating,
    };
    return [...r].sort(sorters[sort]);
  }, [all, cat, origin, maxMoq, maxPrice, dq, sort]);

  const activeCount = [origin, maxMoq, maxPrice].filter(Boolean).length + (cat && !fixedCategory ? 1 : 0);

  const Filters = (
    <div className="flex flex-col gap-7">
      {!fixedCategory && (
        <div>
          <p className="eyebrow mb-3">{t.catalog.category}</p>
          <div className="flex flex-col">
            {[{ key: "", label: t.catalog.allCategories }, ...categories.map((c) => ({ key: c.key, label: tx(c.name, locale) }))].map((c) => (
              <button
                key={c.key}
                onClick={() => setParam("cat", c.key)}
                className={cn("flex min-h-10 items-center justify-between rounded-lg px-3 text-start text-sm transition", cat === c.key ? "bg-gold/10 text-gold-light" : "text-ivory/75 hover:bg-ivory/5")}
              >
                {c.label}
                <span className="text-xs text-slate">{c.key ? all.filter((p) => p.category === c.key).length : all.length}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <label className="flex flex-col gap-2">
        <span className="eyebrow">{t.catalog.origin}</span>
        <select className="field" value={origin} onChange={(e) => setParam("origin", e.target.value)}>
          <option value="">{t.catalog.any}</option>
          {origins.map((o) => (
            <option key={o.key} value={o.key}>{tx(o.name, locale)}</option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-2">
        <span className="eyebrow">{t.catalog.moq}</span>
        <select className="field" value={maxMoq || ""} onChange={(e) => setParam("moq", e.target.value)}>
          <option value="">{t.catalog.any}</option>
          {[10, 100, 500, 1000, 5000].map((m) => (
            <option key={m} value={m}>{t.catalog.upTo} {fmtNum(m, locale)}</option>
          ))}
        </select>
      </label>
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <span className="eyebrow">{t.catalog.price}</span>
          <span className="text-sm tabular-nums text-ivory">{maxPrice ? `≤ ${fmtMoney(maxPrice, locale)}` : t.catalog.any}</span>
        </div>
        <input type="range" min={0} max={2500} step={25} value={maxPrice} onChange={(e) => setParam("price", e.target.value === "0" ? "" : e.target.value)} className="w-full accent-[#c9a45c]" aria-label={t.catalog.price} />
      </div>
      {activeCount > 0 && (
        <button onClick={() => router.replace(fixedCategory ? pathname : pathname, { scroll: false })} className="self-start text-sm text-gold-light underline-offset-4 hover:underline">
          {t.common.clear}
        </button>
      )}
    </div>
  );

  return (
    <div className="container-x pb-10">
      {/* toolbar */}
      <div className="sticky top-[calc(72px+env(safe-area-inset-top))] z-30 -mx-5 border-b border-ivory/6 bg-midnight/90 px-5 py-3 sm:-mx-10 sm:px-10 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-slate" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.catalog.searchPlaceholder} className="field rounded-full ps-11" aria-label={t.common.search} type="search" />
          </div>
          <button onClick={() => setDrawer(true)} className="relative grid size-12 shrink-0 place-items-center rounded-full border border-ivory/12 lg:hidden" aria-label={t.common.filters}>
            <SlidersHorizontal className="size-4" />
            {activeCount > 0 && <span className="absolute -end-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-gold text-[10px] font-bold text-ink">{activeCount}</span>}
          </button>
        </div>
        {!fixedCategory && (
          <div className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 lg:hidden">
            {[{ key: "", label: t.catalog.allCategories }, ...categories.map((c) => ({ key: c.key, label: tx(c.name, locale) }))].map((c) => (
              <button key={c.key} onClick={() => setParam("cat", c.key)} className={cn("min-h-10 shrink-0 rounded-full border px-4 text-[13px] transition", cat === c.key ? "border-gold bg-gold text-ink" : "border-ivory/12 text-ivory/80")}>
                {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-10 lg:mt-10 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-28">{Filters}</div>
        </aside>
        <div>
          <div className="mb-6 flex items-center justify-between gap-3">
            <p className="text-sm text-mist">
              <span className="font-semibold text-ivory">{list.length}</span> {t.catalog.results}
            </p>
            <div className="flex items-center gap-2">
              <select className="field min-h-10 w-auto rounded-full py-1.5 text-sm" value={sort} onChange={(e) => setParam("sort", e.target.value === "featured" ? "" : e.target.value)} aria-label={t.catalog.sort}>
                {(Object.keys(t.catalog.sortOptions) as SortKey[]).map((k) => (
                  <option key={k} value={k}>{t.catalog.sortOptions[k]}</option>
                ))}
              </select>
              <div className="hidden rounded-full border border-ivory/12 p-1 sm:flex">
                {(["grid", "list"] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)} className={cn("grid size-9 place-items-center rounded-full transition", view === v ? "bg-gold text-ink" : "text-mist hover:text-ivory")} aria-label={v}>
                    {v === "grid" ? <LayoutGrid className="size-4" /> : <List className="size-4" />}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {list.length === 0 ? (
            <div className="panel-solid flex flex-col items-center gap-5 px-6 py-16 text-center">
              <p className="text-mist">{t.catalog.noResults}</p>
              <ButtonLink href={href("/sourcing")}>{t.catalog.noResultsCta}</ButtonLink>
            </div>
          ) : (
            <motion.div layout className={cn("grid gap-3 sm:gap-5", view === "grid" ? "grid-cols-2 xl:grid-cols-3" : "grid-cols-1")}>
              <AnimatePresence mode="popLayout">
                {list.map((p) => (
                  <motion.div key={p.id} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}>
                    <ProductCard p={p} view={view} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          <div className="panel mt-12 flex flex-col items-start justify-between gap-6 p-7 sm:flex-row sm:items-center sm:p-9">
            <div>
              <p className="font-display text-2xl">{t.catalog.cantFind}</p>
              <p className="mt-2 max-w-lg text-sm text-mist">{t.catalog.cantFindText}</p>
            </div>
            <ButtonLink href={href("/sourcing")}>
              {t.nav.sourcing}
              <ArrowRight className="size-4 rtl:-scale-x-100" />
            </ButtonLink>
          </div>
        </div>
      </div>

      <Drawer open={drawer} onClose={() => setDrawer(false)} side="end">
        <div className="flex items-center justify-between border-b border-ivory/8 p-5">
          <p className="font-display text-xl">{t.common.filters}</p>
          <button onClick={() => setDrawer(false)} className="grid size-11 place-items-center rounded-full hover:bg-ivory/5" aria-label={t.nav.close}>
            <X className="size-5" />
          </button>
        </div>
        <div className="p-5">{Filters}</div>
        <div className="sticky bottom-0 border-t border-ivory/8 bg-navy-950 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <button onClick={() => setDrawer(false)} className="min-h-12 w-full rounded-full bg-gold font-semibold text-ink">
            {t.catalog.showResults} ({list.length})
          </button>
        </div>
      </Drawer>
      {activeCount > 0 && <Badge className="sr-only">{activeCount}</Badge>}
    </div>
  );
}
