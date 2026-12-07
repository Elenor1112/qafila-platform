"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Search, Ship, Plane, Truck, Package, MapPin, Calendar, Container, CheckCircle2, Circle } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore, useHydrated, ORDER_FLOW } from "@/lib/store";
import { fmtDate, fmtDateTime, tx } from "@/i18n/config";
import type { Order } from "@/lib/types";
import { Badge, Button } from "@/components/ui/primitives";
import { cn } from "@/lib/cn";

const RouteMap = dynamic(() => import("@/components/map/route-map"), { ssr: false, loading: () => <div className="size-full animate-pulse bg-navy-900" /> });

export const MODE_ICON = { sea: Ship, air: Plane, land: Truck, express: Package } as const;

export function orderProgress(o: Order) {
  const i = ORDER_FLOW.indexOf(o.status);
  if (i >= 4) return 1;
  if (i < 3) return 0;
  const shipped = o.shipment.events.find((e) => e.status === "shipped");
  const start = shipped ? +new Date(shipped.date) : Date.now();
  const end = +new Date(o.shipment.eta);
  const f = (Date.now() - start) / Math.max(1, end - start);
  return Math.min(0.92, Math.max(0.08, f));
}

export const statusTone = (s: Order["status"]) => (s === "delivered" ? "success" : s === "customs" ? "warning" : s === "shipped" ? "info" : "gold") as "success" | "warning" | "info" | "gold";

export function ShipmentPanel({ o }: { o: Order }) {
  const { t, locale } = useI18n();
  const idx = ORDER_FLOW.indexOf(o.status);
  const progress = orderProgress(o);
  const Icon = MODE_ICON[o.shipment.mode];
  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="panel overflow-hidden lg:col-span-3">
        <div className="relative h-[300px] sm:h-[420px]">
          <RouteMap lane={o.shipment.lane} progress={progress} className="absolute inset-0" />
        </div>
        <div className="grid grid-cols-2 gap-px bg-ivory/6 sm:grid-cols-4">
          {[
            { icon: MapPin, k: t.track.origin, v: tx(o.shipment.originName, locale) },
            { icon: MapPin, k: t.track.destination, v: tx(o.shipment.destName, locale) },
            { icon: Icon, k: t.track.vessel, v: o.shipment.vessel },
            { icon: Container, k: t.track.container, v: o.shipment.container },
          ].map((x) => (
            <div key={x.k} className="bg-navy-900 p-4">
              <p className="flex items-center gap-1.5 text-[11px] text-slate"><x.icon className="size-3.5 text-gold" />{x.k}</p>
              <p className="mt-1 truncate text-sm font-medium" dir="auto">{x.v}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="panel p-5 sm:p-7 lg:col-span-2">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs text-slate">{t.track.eta}</p>
            <p className="mt-1 font-display text-3xl text-gold-light">{fmtDate(o.shipment.eta, locale, { day: "numeric", month: "long" })}</p>
          </div>
          <Badge tone={statusTone(o.status)}>{t.status.order[o.status]}</Badge>
        </div>
        <div className="mt-6">
          <div className="flex justify-between text-[11px] text-slate">
            <span>{t.track.progress}</span>
            <span className="tabular-nums">{Math.round(((idx + (idx === 3 ? progress : 0)) / 5) * 100)}%</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ivory/8">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-deep via-gold to-gold-light" initial={{ width: 0 }} animate={{ width: `${((idx + (idx === 3 ? progress : 0)) / 5) * 100}%` }} transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }} />
          </div>
        </div>
        <ol className="mt-7 space-y-0">
          {ORDER_FLOW.map((s, i) => {
            const ev = o.shipment.events.find((e) => e.status === s);
            const done = i <= idx;
            return (
              <li key={s} className="relative flex gap-4 pb-5 last:pb-0">
                {i < ORDER_FLOW.length - 1 && <span className={cn("absolute start-[9px] top-6 h-[calc(100%-12px)] w-px", i < idx ? "bg-gold" : "bg-ivory/10")} />}
                {done ? <CheckCircle2 className="relative size-5 shrink-0 text-gold" /> : <Circle className="relative size-5 shrink-0 text-ivory/20" />}
                <div className="-mt-0.5 min-w-0">
                  <p className={cn("text-sm font-semibold", done ? "text-ivory" : "text-slate")}>{t.status.order[s]}</p>
                  {ev && (
                    <p className="mt-0.5 text-xs text-mist">
                      {tx(ev.note, locale)} <span className="text-slate">· {tx(ev.location, locale)} · {fmtDateTime(ev.date, locale)}</span>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

export function TrackView() {
  const { t, locale } = useI18n();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const [q, setQ] = useState(sp.get("n") ?? "");
  const [query, setQuery] = useState(sp.get("n") ?? "");
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setQuery(sp.get("n") ?? ""), [sp]);
  const found = useMemo(() => {
    const n = query.trim().toUpperCase().replace(/\s+/g, "");
    if (!n) return undefined;
    return orders.find((o) => o.shipment.tracking.toUpperCase() === n || o.id.toUpperCase() === n || o.shipment.container.toUpperCase().replace(/[\s-]/g, "") === n.replace(/-/g, "")) ?? null;
  }, [query, orders]);

  const submit = (v: string) => {
    setQ(v);
    router.replace(`${pathname}?n=${encodeURIComponent(v)}`, { scroll: false });
  };

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submit(q);
        }}
        className="panel mx-auto flex max-w-2xl items-center gap-2 p-2"
      >
        <Search className="ms-3 size-5 shrink-0 text-gold" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.track.placeholder} dir="ltr" className="min-h-12 w-full bg-transparent px-2 font-mono tracking-wider text-ivory placeholder:font-sans placeholder:tracking-normal placeholder:text-slate focus:outline-none" aria-label={t.track.placeholder} />
        <Button type="submit" className="shrink-0">{t.track.button}</Button>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-slate">
        {t.track.tryDemo}
        {["QF-SH-48213", "QF-AR-90412", "QF-SH-47120", "QF-SH-48155"].map((n) => (
          <button key={n} onClick={() => submit(n)} className="min-h-9 rounded-full border border-ivory/10 px-3 font-mono text-ivory/80 transition hover:border-gold/50 hover:text-gold-light" dir="ltr">
            {n}
          </button>
        ))}
      </div>
      <div className="mt-12">
        <AnimatePresence mode="wait">
          {hydrated && found && (
            <motion.div key={found.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <span className="font-mono text-lg tracking-wider" dir="ltr">{found.shipment.tracking}</span>
                <span className="text-sm text-mist">· {found.title}</span>
                <span className="ms-auto flex items-center gap-1.5 text-xs text-slate"><Calendar className="size-3.5" />{t.track.lastUpdate}: {fmtDateTime(found.shipment.events.at(-1)!.date, locale)}</span>
              </div>
              <ShipmentPanel o={found} />
            </motion.div>
          )}
          {hydrated && found === null && (
            <motion.p key="nf" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="panel-solid mx-auto max-w-2xl p-6 text-center text-mist">
              {t.track.notFound}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
