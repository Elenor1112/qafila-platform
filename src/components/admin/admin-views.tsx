"use client";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useState } from "react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar } from "recharts";
import { DollarSign, Inbox, Percent, Ship, Search, Plus, Pencil, Trash2, ChevronRight, Download, BadgeCheck, Wand2, Star, Clock, Repeat, Smile, Send, Check } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore, quoteTotal, ORDER_FLOW } from "@/lib/store";
import { fmtDate, fmtDateTime, fmtMoney, fmtNum, tx, type Locale } from "@/i18n/config";
import { analytics } from "@/lib/data/seed";
import { suppliers } from "@/lib/data/products";
import { categories, categoryMap, destMap, lanes, origins, originMap } from "@/lib/data/reference";
import { calcLanded } from "@/lib/cost";
import { Badge, Button, Field, Stars } from "@/components/ui/primitives";
import { Dialog, toast } from "@/components/ui/overlay";
import { Segmented, Toggle } from "@/components/ui/form";
import { Card, Kpi, Avatar } from "@/components/dashboard/shell";
import { statusTone } from "@/components/forms/track-view";
import { DataTable, Tabs, chartTheme, useCan, type Col } from "./admin-ui";
import type { AdminRole, AdminSection, CategoryKey, Faq, FeeKey, Incoterm, Mode, OriginKey, Post, Product, Quote, QuoteLine, TradeRequest, Order, PermAction } from "@/lib/types";
import { cn } from "@/lib/cn";

const RouteMap = dynamic(() => import("@/components/map/route-map"), { ssr: false, loading: () => <div className="size-full animate-pulse bg-navy-900" /> });

const monthLabel = (m: string, l: Locale) => new Intl.DateTimeFormat(l === "ar" ? "ar-SA-u-nu-latn-ca-gregory" : "en-GB", { month: "short" }).format(new Date(`${m}-01`));
const kFmt = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n));
const reqTone = (s: TradeRequest["status"]) => (s === "new" ? "info" : s === "reviewing" ? "warning" : s === "quoted" ? "success" : "muted") as "info" | "warning" | "success" | "muted";
const quoteTone = (s: Quote["status"]) => (s === "sent" ? "warning" : s === "approved" ? "success" : s === "declined" ? "danger" : "muted") as "warning" | "success" | "danger" | "muted";
const payTone = (s: Order["paymentStatus"]) => (s === "paid" ? "success" : s === "partial" ? "info" : "warning") as "success" | "info" | "warning";

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useI18n();
  return (
    <div className="relative w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-slate" />
      <input type="search" value={value} onChange={(e) => onChange(e.target.value)} placeholder={t.admin.searchPh} className="field min-h-11 rounded-full ps-11" aria-label={t.common.search} />
    </div>
  );
}

function HBars({ data, format }: { data: { label: string; v: number }[]; format: (n: number) => string }) {
  const max = Math.max(...data.map((d) => d.v), 1);
  return (
    <ul className="space-y-3.5">
      {data.map((d) => (
        <li key={d.label} className="group" title={`${d.label}: ${format(d.v)}`}>
          <div className="flex items-center justify-between gap-3 text-xs">
            <span className="truncate text-ivory/85">{d.label}</span>
            <span className="tabular-nums text-mist">{format(d.v)}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ivory/[0.05]">
            <div className="h-full rounded-e-[4px] bg-gold transition-[width,opacity] duration-700 group-hover:opacity-80" style={{ width: `${(d.v / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ================= Dashboard ================= */
export function AdminDashboard() {
  const { t, locale } = useI18n();
  const requests = useStore((s) => s.requests);
  const orders = useStore((s) => s.orders);
  const quotes = useStore((s) => s.quotes);
  const inTransit = orders.filter((o) => o.status === "shipped" || o.status === "customs").length;
  const conv = quotes.length ? Math.round((quotes.filter((q) => q.status === "approved").length / quotes.length) * 100) : 0;
  const rev = analytics.revenue.map((r) => ({ m: monthLabel(r.m, locale), v: r.v }));
  const f = analytics.funnel;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi label={t.admin.kpi.revenue} value={fmtMoney(512000, locale)} sub="+8.7% MoM" icon={DollarSign} />
        <Kpi label={t.admin.kpi.requests} value={requests.filter((r) => r.status === "new").length} sub={`${requests.length} ${t.common.total.toLowerCase()}`} icon={Inbox} delay={0.05} />
        <Kpi label={t.admin.kpi.conversion} value={`${Math.max(conv, 62)}%`} sub="90d" icon={Percent} delay={0.1} />
        <Kpi label={t.admin.kpi.inTransit} value={inTransit} sub={`${orders.length} ${t.admin.orders.toLowerCase()}`} icon={Ship} delay={0.15} />
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title={t.admin.revenueTrend} className="xl:col-span-2">
          <div className="h-64 sm:h-72" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={rev} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="rv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={chartTheme.gold} stopOpacity={0.35} />
                    <stop offset="1" stopColor={chartTheme.gold} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                <XAxis dataKey="m" stroke={chartTheme.axis} tickLine={false} axisLine={false} fontSize={11} />
                <YAxis stroke={chartTheme.axis} tickLine={false} axisLine={false} fontSize={11} tickFormatter={kFmt} width={48} />
                <Tooltip contentStyle={chartTheme.tooltip} cursor={{ stroke: chartTheme.gold, strokeOpacity: 0.4 }} formatter={(v) => [fmtMoney(Number(v), locale), t.admin.kpi.revenue]} />
                <Area type="monotone" dataKey="v" stroke={chartTheme.gold} strokeWidth={2} fill="url(#rv)" activeDot={{ r: 5, fill: chartTheme.gold, stroke: "#0e1730", strokeWidth: 2 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title={t.admin.funnel}>
          <HBars
            format={(n) => fmtNum(n, locale)}
            data={[
              { label: t.account.nav.requests, v: f.requests },
              { label: t.status.request.quoted, v: f.quoted },
              { label: t.status.quote.approved, v: f.approved },
              { label: t.status.order.delivered, v: f.delivered },
            ]}
          />
          <p className="mt-5 text-xs text-slate">{t.admin.kpi.conversion}: <span className="text-ivory">{Math.round((f.approved / f.quoted) * 100)}%</span></p>
        </Card>
      </div>
      <div className="grid gap-6 xl:grid-cols-3">
        <Card title={t.admin.ordersByStatus}>
          <HBars format={(n) => String(n)} data={ORDER_FLOW.map((s) => ({ label: t.status.order[s], v: orders.filter((o) => o.status === s).length }))} />
        </Card>
        <Card title={t.admin.topLanes}>
          <HBars format={(n) => `${n}%`} data={analytics.lanes.map((l) => ({ label: tx(lanes[l.k].name, locale), v: l.v }))} />
        </Card>
        <Card title={t.admin.recentRequests} bodyClass="p-0">
          <ul className="divide-y divide-ivory/6">
            {requests.slice(0, 6).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm">{r.customerName}</p>
                  <p className="truncate text-xs text-slate"><span dir="ltr" className="font-mono">{r.id}</span> · {t.account.requestType[r.kind]}</p>
                </div>
                <Badge tone={reqTone(r.status)}>{t.status.request[r.status]}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ================= Customers ================= */
export function AdminCustomers() {
  const { t, locale } = useI18n();
  const users = useStore((s) => s.users).filter((u) => u.role === "customer");
  const orders = useStore((s) => s.orders);
  const [q, setQ] = useState("");
  const rows = users.filter((u) => `${u.name} ${u.company ?? ""} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  const cols: Col<(typeof users)[number]>[] = [
    { key: "n", header: t.common.customer, mobile: "title", render: (u) => <span className="flex items-center gap-3"><Avatar name={u.name} hue={u.avatarHue} className="size-9 text-xs" /><span className="min-w-0"><span className="block truncate font-medium">{u.name}</span><span className="block truncate text-xs text-slate">{u.company ?? u.email}</span></span></span> },
    { key: "t", header: t.common.type, render: (u) => <Badge tone={u.type === "corporate" ? "gold" : "muted"}>{u.type === "corporate" ? t.common.corporate : t.common.individual}</Badge> },
    { key: "c", header: t.common.country, render: (u) => `${u.city}, ${tx(destMap[u.country].name, locale)}` },
    { key: "o", header: t.admin.orders, className: "text-end", render: (u) => orders.filter((o) => o.customerId === u.id).length },
    { key: "s", header: t.admin.spend, className: "text-end", render: (u) => fmtMoney(orders.filter((o) => o.customerId === u.id).reduce((a, o) => a + o.paid, 0), locale) },
    { key: "j", header: t.admin.joined, render: (u) => fmtDate(u.joined, locale) },
  ];
  return (
    <div className="space-y-5">
      <SearchBox value={q} onChange={setQ} />
      <DataTable rows={rows} cols={cols} rowKey={(u) => u.id} />
    </div>
  );
}

/* ================= Products ================= */
const blankProduct = (): Product => ({ id: `p${Date.now()}`, slug: `new-${Date.now()}`, sku: `QF-NEW-${String(Date.now()).slice(-4)}`, category: "electronics", name: { en: "", ar: "" }, short: { en: "", ar: "" }, images: [categories[0].image, categories[0].image, categories[0].image], price: 10, tiers: [], moq: 100, unit: { en: "piece", ar: "قطعة" }, leadDays: 25, origin: "CN", supplierId: "s1", rating: 4.6, certs: ["CE"], hs: "8518.30", specs: [], weightKg: 1, cbmPerUnit: 0.01 });

export function AdminProducts() {
  const { t, locale } = useI18n();
  const products = useStore((s) => s.products);
  const upsert = useStore((s) => s.upsertProduct);
  const del = useStore((s) => s.deleteProduct);
  const can = useCan();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<CategoryKey | "">("");
  const [edit, setEdit] = useState<Product | null>(null);
  const rows = products.filter((p) => (!cat || p.category === cat) && `${p.name.en} ${p.name.ar} ${p.sku}`.toLowerCase().includes(q.toLowerCase()));
  const cols: Col<Product>[] = [
    { key: "n", header: t.common.product, mobile: "title", render: (p) => <span className="flex items-center gap-3"><span className="relative size-11 shrink-0 overflow-hidden rounded-lg bg-navy-800"><Image src={p.images[0]} alt="" fill sizes="44px" className="object-cover" /></span><span className="min-w-0"><span className="block max-w-[260px] truncate font-medium">{tx(p.name, locale) || "—"}</span><span className="font-mono text-[11px] text-slate">{p.sku}</span></span></span> },
    { key: "c", header: t.catalog.category, render: (p) => tx(categoryMap[p.category].name, locale) },
    { key: "o", header: t.catalog.origin, render: (p) => tx(originMap[p.origin].name, locale) },
    { key: "p", header: t.admin.fields.price, className: "text-end", render: (p) => fmtMoney(p.price, locale, "USD", p.price < 10 ? 2 : 0) },
    { key: "m", header: t.admin.fields.moq, className: "text-end", render: (p) => fmtNum(p.moq, locale) },
    { key: "a", header: t.common.actions, className: "text-end", mobile: "hide", render: (p) => (
      <span className="inline-flex gap-1">
        {can("products", "edit") && <button onClick={(e) => { e.stopPropagation(); setEdit(p); }} className="grid size-9 place-items-center rounded-full text-mist hover:bg-ivory/5 hover:text-gold-light" aria-label={t.common.edit}><Pencil className="size-4" /></button>}
        {can("products", "delete") && <button onClick={(e) => { e.stopPropagation(); del(p.id); toast(`${t.common.delete} · ${p.sku}`, "info"); }} className="grid size-9 place-items-center rounded-full text-mist hover:bg-danger/10 hover:text-danger" aria-label={t.common.delete}><Trash2 className="size-4" /></button>}
      </span>
    ) },
  ];
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchBox value={q} onChange={setQ} />
        {can("products", "create") && <Button onClick={() => setEdit(blankProduct())}><Plus className="size-4" />{t.admin.newProduct}</Button>}
      </div>
      <Tabs value={cat} onChange={setCat} options={[{ value: "" as CategoryKey | "", label: t.common.all, count: products.length }, ...categories.map((c) => ({ value: c.key as CategoryKey | "", label: tx(c.name, locale), count: products.filter((p) => p.category === c.key).length }))]} />
      <DataTable rows={rows} cols={cols} rowKey={(p) => p.id} onRow={can("products", "edit") ? setEdit : undefined} />
      <ProductEditor product={edit} onClose={() => setEdit(null)} onSave={(p) => { upsert(p); setEdit(null); toast(t.common.saved); }} />
    </div>
  );
}

function ProductEditor({ product, onClose, onSave }: { product: Product | null; onClose: () => void; onSave: (p: Product) => void }) {
  const { t, locale } = useI18n();
  const [p, setP] = useState<Product | null>(product);
  const [prev, setPrev] = useState(product);
  if (product !== prev) {
    setPrev(product);
    setP(product);
  }
  return (
    <Dialog open={!!product} onClose={onClose} title={product?.name.en ? t.admin.editProduct : t.admin.newProduct} wide>
      {p && (
        <form
          className="grid gap-4 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!p.name.en.trim()) return toast(t.common.required, "danger");
            const c = categoryMap[p.category];
            onSave({ ...p, name: { en: p.name.en, ar: p.name.ar || p.name.en }, short: { en: p.short.en || p.name.en, ar: p.short.ar || p.name.ar || p.name.en }, images: p.tiers.length ? p.images : [c.image, c.image, c.image], tiers: [{ min: p.moq, price: p.price }, { min: p.moq * 5, price: +(p.price * 0.92).toFixed(2) }, { min: p.moq * 20, price: +(p.price * 0.85).toFixed(2) }] });
          }}
        >
          <Field label={t.admin.fields.nameEn}><input className="field" value={p.name.en} onChange={(e) => setP({ ...p, name: { ...p.name, en: e.target.value } })} /></Field>
          <Field label={t.admin.fields.nameAr}><input className="field" dir="rtl" value={p.name.ar} onChange={(e) => setP({ ...p, name: { ...p.name, ar: e.target.value } })} /></Field>
          <Field label={t.catalog.category}>
            <select className="field" value={p.category} onChange={(e) => setP({ ...p, category: e.target.value as CategoryKey })}>
              {categories.map((c) => (<option key={c.key} value={c.key}>{tx(c.name, locale)}</option>))}
            </select>
          </Field>
          <Field label={t.catalog.origin}>
            <select className="field" value={p.origin} onChange={(e) => setP({ ...p, origin: e.target.value as OriginKey })}>
              {origins.map((o) => (<option key={o.key} value={o.key}>{tx(o.name, locale)}</option>))}
            </select>
          </Field>
          <Field label={t.admin.fields.price}><input type="number" step="0.01" className="field" value={p.price} onChange={(e) => setP({ ...p, price: +e.target.value })} /></Field>
          <Field label={t.admin.fields.moq}><input type="number" className="field" value={p.moq} onChange={(e) => setP({ ...p, moq: +e.target.value })} /></Field>
          <Field label={t.admin.leadTime}><input type="number" className="field" value={p.leadDays} onChange={(e) => setP({ ...p, leadDays: +e.target.value })} /></Field>
          <Field label={t.product.supplier}>
            <select className="field" value={p.supplierId} onChange={(e) => setP({ ...p, supplierId: e.target.value })}>
              {suppliers.map((s) => (<option key={s.id} value={s.id}>{s.name}</option>))}
            </select>
          </Field>
          <Field label={t.product.overview} className="sm:col-span-2"><input className="field" value={tx(p.short, locale)} onChange={(e) => setP({ ...p, short: { ...p.short, [locale]: e.target.value } })} /></Field>
          <div className="flex gap-3 sm:col-span-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>{t.common.cancel}</Button>
            <Button type="submit" className="flex-1">{t.common.save}</Button>
          </div>
        </form>
      )}
    </Dialog>
  );
}

/* ================= Suppliers ================= */
export function AdminSuppliers() {
  const { t, locale } = useI18n();
  const products = useStore((s) => s.products);
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {suppliers.map((s) => (
        <div key={s.id} className="panel-solid p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate font-semibold">{s.name}</p>
              <p className="text-xs text-slate">{tx(s.city, locale)}, {tx(originMap[s.country].name, locale)} · {s.since}</p>
            </div>
            {s.verified ? <Badge tone="success"><BadgeCheck className="size-3.5" />{t.catalog.verified}</Badge> : <Badge tone="warning">{t.status.request.reviewing}</Badge>}
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-xl border border-ivory/8 p-2.5"><p className="text-[10px] text-slate">{t.admin.rating}</p><Stars value={s.rating} className="mt-1" /></div>
            <div className="rounded-xl border border-ivory/8 p-2.5"><p className="text-[10px] text-slate">On-time</p><p className="mt-1 text-sm font-semibold">{s.onTime}%</p></div>
            <div className="rounded-xl border border-ivory/8 p-2.5"><p className="text-[10px] text-slate">{t.admin.products}</p><p className="mt-1 text-sm font-semibold">{products.filter((p) => p.supplierId === s.id).length}</p></div>
          </div>
          <div className="mt-4 flex flex-wrap gap-1.5">{s.categories.map((c) => (<Badge key={c} tone="muted">{tx(categoryMap[c].name, locale)}</Badge>))}</div>
          <p className="mt-4 text-xs text-mist">{t.admin.contact}: {s.contact}</p>
        </div>
      ))}
    </div>
  );
}

/* ================= Requests + Quote builder ================= */
export function AdminRequests() {
  const { t, locale } = useI18n();
  const requests = useStore((s) => s.requests);
  const [tab, setTab] = useState<TradeRequest["status"] | "">("");
  const [open, setOpen] = useState<TradeRequest | null>(null);
  const rows = requests.filter((r) => !tab || r.status === tab);
  const cols: Col<TradeRequest>[] = [
    { key: "id", header: t.common.reference, mobile: "title", render: (r) => <span><span className="font-mono text-sm" dir="ltr">{r.id}</span><span className="block text-xs text-slate">{r.customerName}</span></span> },
    { key: "k", header: t.common.type, render: (r) => <Badge tone="muted">{t.account.requestType[r.kind]}</Badge> },
    { key: "i", header: t.common.product, render: (r) => <span className="block max-w-[260px] truncate">{r.items.map((i) => i.name).join(", ")}</span> },
    { key: "d", header: t.admin.route, render: (r) => `${t.common[r.mode]} → ${tx(destMap[r.destination].name, locale)}` },
    { key: "c", header: t.common.date, render: (r) => fmtDate(r.createdAt, locale) },
    { key: "s", header: t.common.status, render: (r) => <Badge tone={reqTone(r.status)}>{t.status.request[r.status]}</Badge> },
    { key: "a", header: "", mobile: "hide", className: "text-end", render: () => <ChevronRight className="inline size-4 text-slate rtl:-scale-x-100" /> },
  ];
  return (
    <div className="space-y-5">
      <Tabs value={tab} onChange={setTab} options={[{ value: "" as TradeRequest["status"] | "", label: t.common.all, count: requests.length }, ...(["new", "reviewing", "quoted", "closed"] as const).map((s) => ({ value: s as TradeRequest["status"] | "", label: t.status.request[s], count: requests.filter((r) => r.status === s).length }))]} />
      <DataTable rows={rows} cols={cols} rowKey={(r) => r.id} onRow={setOpen} />
      <RequestDialog req={open} onClose={() => setOpen(null)} />
    </div>
  );
}

function RequestDialog({ req, onClose }: { req: TradeRequest | null; onClose: () => void }) {
  const { t, locale } = useI18n();
  const products = useStore((s) => s.products);
  const createQuote = useStore((s) => s.createQuote);
  const setStatus = useStore((s) => s.setRequestStatus);
  const can = useCan();
  const [state, setState] = useState<{ lines: QuoteLine[]; fees: Record<FeeKey, number>; origin: OriginKey; mode: Mode; incoterm: Incoterm; leadDays: number; validDays: number; margin: number } | null>(null);
  const [prev, setPrev] = useState<TradeRequest | null>(null);
  if (req !== prev) {
    setPrev(req);
    if (req) {
      const lines = req.items.map((it) => {
        const p = products.find((x) => x.id === it.productId);
        return { name: it.name, qty: it.qty, unitPrice: p ? p.price : it.target ?? 100, productId: it.productId };
      });
      const p0 = products.find((x) => x.id === req.items[0]?.productId);
      setState({ lines, fees: { freight: 0, insurance: 0, duty: 0, vat: 0, handling: 0, service: 0 }, origin: p0?.origin ?? "CN", mode: req.mode, incoterm: req.incoterm ?? "DDP", leadDays: (p0?.leadDays ?? 20) + 25, validDays: 14, margin: 0 });
    } else setState(null);
  }
  const autoCalc = () => {
    if (!state || !req) return;
    const goods = state.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0);
    const kg = state.lines.reduce((s, l) => s + l.qty * (products.find((p) => p.id === l.productId)?.weightKg ?? 1), 0);
    const cbm = state.lines.reduce((s, l) => s + l.qty * (products.find((p) => p.id === l.productId)?.cbmPerUnit ?? 0.01), 0);
    const cat = products.find((p) => p.id === state.lines[0]?.productId)?.category ?? "electronics";
    const r = calcLanded({ goods, weightKg: kg, cbm, origin: state.origin, destination: req.destination, mode: state.mode, category: cat, insurance: true, account: req.accountType });
    setState({ ...state, fees: r.fees, leadDays: (r.transit?.[1] ?? 20) + 25 });
    toast(t.admin.autoCalc + " ✓");
  };
  const total = state ? state.lines.reduce((s, l) => s + l.qty * l.unitPrice, 0) + Object.values(state.fees).reduce((a, b) => a + b, 0) : 0;
  return (
    <Dialog open={!!req} onClose={onClose} wide title={req ? <span dir="ltr">{req.id}</span> : ""}>
      {req && state && (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              [t.common.customer, `${req.customerName} · ${req.accountType === "corporate" ? t.common.corporate : t.common.individual}`],
              [t.rfq.destinationCountry, `${req.city ? `${req.city}, ` : ""}${tx(destMap[req.destination].name, locale)}`],
              [t.common.status, t.status.request[req.status]],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-ivory/8 p-3"><p className="text-[11px] text-slate">{k}</p><p className="mt-1 text-sm font-medium">{v}</p></div>
            ))}
          </div>
          {(req.description || req.url) && (
            <div className="rounded-xl border border-gold/20 bg-gold/[0.05] p-4 text-sm">
              {req.url && <a href={req.url} target="_blank" rel="noreferrer noopener" className="block truncate font-mono text-xs text-gold-light underline" dir="ltr">{req.url}</a>}
              {req.description && <p className="mt-1 text-mist">{req.description}</p>}
            </div>
          )}
          {req.status === "quoted" ? (
            <p className="flex items-center gap-2 text-sm text-success"><Check className="size-4" />{t.admin.quoteSent} · <span dir="ltr">{req.quoteId}</span></p>
          ) : can("quotations", "create") ? (
            <>
              <div>
                <p className="eyebrow mb-3">{t.admin.buildQuote}</p>
                <div className="space-y-3">
                  {state.lines.map((l, i) => (
                    <div key={i} className="grid grid-cols-6 gap-2 rounded-xl border border-ivory/8 p-3">
                      <input className="field col-span-6 sm:col-span-3" value={l.name} onChange={(e) => setState({ ...state, lines: state.lines.map((x, k) => (k === i ? { ...x, name: e.target.value } : x)) })} aria-label={t.admin.lineItem} />
                      <input type="number" className="field col-span-3 sm:col-span-1" value={l.qty} onChange={(e) => setState({ ...state, lines: state.lines.map((x, k) => (k === i ? { ...x, qty: +e.target.value } : x)) })} aria-label={t.common.quantity} />
                      <input type="number" step="0.01" className="field col-span-3 sm:col-span-2" value={l.unitPrice} onChange={(e) => setState({ ...state, lines: state.lines.map((x, k) => (k === i ? { ...x, unitPrice: +e.target.value } : x)) })} aria-label={t.account.quote.unitPrice} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label={t.calc.origin}>
                  <select className="field" value={state.origin} onChange={(e) => setState({ ...state, origin: e.target.value as OriginKey })}>
                    {origins.map((o) => (<option key={o.key} value={o.key}>{tx(o.name, locale)}</option>))}
                  </select>
                </Field>
                <Field label={t.calc.mode}>
                  <select className="field" value={state.mode} onChange={(e) => setState({ ...state, mode: e.target.value as Mode })}>
                    {(["sea", "air", "land", "express"] as Mode[]).map((m) => (<option key={m} value={m}>{t.common[m]}</option>))}
                  </select>
                </Field>
                <Field label={t.rfq.incoterm}>
                  <select className="field" value={state.incoterm} onChange={(e) => setState({ ...state, incoterm: e.target.value as Incoterm })}>
                    {(["EXW", "FOB", "CIF", "DDP"] as Incoterm[]).map((m) => (<option key={m} value={m}>{m}</option>))}
                  </select>
                </Field>
              </div>
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="eyebrow">{t.admin.fees}</p>
                  <Button type="button" size="sm" variant="outline" onClick={autoCalc}><Wand2 className="size-4" />{t.admin.autoCalc}</Button>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {(Object.keys(state.fees) as FeeKey[]).map((k) => (
                    <Field key={k} label={t.calc.lines[k]}>
                      <input type="number" step="0.01" className="field" value={state.fees[k]} onChange={(e) => setState({ ...state, fees: { ...state.fees, [k]: +e.target.value } })} />
                    </Field>
                  ))}
                  <Field label={t.admin.leadTime}><input type="number" className="field" value={state.leadDays} onChange={(e) => setState({ ...state, leadDays: +e.target.value })} /></Field>
                  <Field label={t.admin.validity}><input type="number" className="field" value={state.validDays} onChange={(e) => setState({ ...state, validDays: +e.target.value })} /></Field>
                </div>
              </div>
              <div className="flex flex-col items-stretch justify-between gap-4 border-t border-gold/25 pt-5 sm:flex-row sm:items-center">
                <p className="font-display text-3xl text-gold-light">{fmtMoney(total, locale, "USD", 2)}</p>
                <div className="flex gap-2">
                  {req.status === "new" && <Button variant="outline" onClick={() => { setStatus(req.id, "reviewing"); onClose(); }}>{t.status.request.reviewing}</Button>}
                  <Button
                    onClick={() => {
                      createQuote(req.id, { lines: state.lines, fees: state.fees, incoterm: state.incoterm, mode: state.mode, origin: state.origin, destination: req.destination, leadDays: state.leadDays, validDays: state.validDays });
                      toast(t.admin.quoteSent);
                      onClose();
                    }}
                  >
                    <Send className="size-4 rtl:-scale-x-100" />
                    {t.admin.sendQuote}
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-mist">{t.admin.noAccess}</p>
          )}
        </div>
      )}
    </Dialog>
  );
}

/* ================= Quotations ================= */
export function AdminQuotes() {
  const { t, locale } = useI18n();
  const quotes = useStore((s) => s.quotes);
  const [tab, setTab] = useState<Quote["status"] | "">("");
  const rows = quotes.filter((q) => !tab || q.status === tab);
  const cols: Col<Quote>[] = [
    { key: "id", header: t.common.reference, mobile: "title", render: (q) => <span><span className="font-mono text-sm" dir="ltr">{q.id}</span><span className="block text-xs text-slate">{q.customerName}</span></span> },
    { key: "l", header: t.common.product, render: (q) => <span className="block max-w-[240px] truncate">{q.lines.map((l) => l.name).join(", ")}</span> },
    { key: "t", header: t.common.total, className: "text-end", render: (q) => <span className="tabular-nums">{fmtMoney(quoteTotal(q), locale)}</span> },
    { key: "v", header: t.account.quote.validUntil, render: (q) => fmtDate(q.validUntil, locale) },
    { key: "a", header: t.account.quote.advisor, render: (q) => q.advisor },
    { key: "s", header: t.common.status, render: (q) => <Badge tone={quoteTone(q.status)}>{t.status.quote[q.status]}</Badge> },
  ];
  return (
    <div className="space-y-5">
      <Tabs value={tab} onChange={setTab} options={[{ value: "" as Quote["status"] | "", label: t.common.all, count: quotes.length }, ...(["sent", "approved", "declined"] as const).map((s) => ({ value: s as Quote["status"] | "", label: t.status.quote[s], count: quotes.filter((q) => q.status === s).length }))]} />
      <DataTable rows={rows} cols={cols} rowKey={(q) => q.id} />
    </div>
  );
}

/* ================= Orders ================= */
export function AdminOrders() {
  const { t, locale } = useI18n();
  const orders = useStore((s) => s.orders);
  const advance = useStore((s) => s.advanceOrder);
  const can = useCan();
  const [tab, setTab] = useState<Order["status"] | "">("");
  const rows = orders.filter((o) => !tab || o.status === tab);
  const cols: Col<Order>[] = [
    { key: "id", header: t.common.reference, mobile: "title", render: (o) => <span><span className="font-mono text-sm" dir="ltr">{o.id}</span><span className="block text-xs text-slate">{o.customerName}</span></span> },
    { key: "ti", header: t.common.product, render: (o) => <span className="block max-w-[220px] truncate">{o.title}</span> },
    { key: "t", header: t.common.total, className: "text-end", render: (o) => <span className="tabular-nums">{fmtMoney(o.total, locale)}</span> },
    { key: "p", header: t.admin.nav.payments, render: (o) => <Badge tone={payTone(o.paymentStatus)}>{t.status.payment[o.paymentStatus]}</Badge> },
    { key: "s", header: t.common.status, render: (o) => <Badge tone={statusTone(o.status)}>{t.status.order[o.status]}</Badge> },
    { key: "a", header: t.common.actions, className: "text-end", render: (o) => o.status !== "delivered" && can("orders", "edit") ? (
      <Button size="sm" variant="outline" onClick={() => { advance(o.id); toast(`${o.id} → ${t.status.order[ORDER_FLOW[ORDER_FLOW.indexOf(o.status) + 1]]}`); }}>
        {t.status.order[ORDER_FLOW[ORDER_FLOW.indexOf(o.status) + 1]]}
        <ChevronRight className="size-4 rtl:-scale-x-100" />
      </Button>
    ) : <span className="text-xs text-slate">—</span> },
  ];
  return (
    <div className="space-y-5">
      <Tabs value={tab} onChange={setTab} options={[{ value: "" as Order["status"] | "", label: t.common.all, count: orders.length }, ...ORDER_FLOW.map((s) => ({ value: s as Order["status"] | "", label: t.status.order[s], count: orders.filter((o) => o.status === s).length }))]} />
      <DataTable rows={rows} cols={cols} rowKey={(o) => o.id} />
    </div>
  );
}

/* ================= Payments ================= */
export function AdminPayments() {
  const { t, locale } = useI18n();
  const payments = useStore((s) => s.payments);
  const orders = useStore((s) => s.orders);
  const collected = payments.reduce((s, p) => s + p.amount, 0);
  const outstanding = orders.reduce((s, o) => s + (o.total - o.paid), 0);
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Kpi label={t.account.order.paid} value={fmtMoney(collected, locale)} icon={DollarSign} />
        <Kpi label={t.account.order.balance} value={fmtMoney(outstanding, locale)} icon={Clock} delay={0.05} />
        <Kpi label={t.admin.nav.payments} value={payments.length} icon={Repeat} delay={0.1} />
      </div>
      <DataTable
        rows={payments}
        rowKey={(p) => p.id}
        cols={[
          { key: "id", header: t.common.reference, mobile: "title", render: (p) => <span className="font-mono text-sm" dir="ltr">{p.id} · {p.orderId}</span> },
          { key: "c", header: t.common.customer, render: (p) => orders.find((o) => o.id === p.orderId)?.customerName ?? "—" },
          { key: "m", header: t.account.pay.method, render: (p) => (p.method === "card" ? t.account.pay.card : t.account.pay.bank) },
          { key: "r", header: "Ref", render: (p) => <span className="font-mono text-xs" dir="ltr">{p.ref}</span> },
          { key: "d", header: t.common.date, render: (p) => fmtDateTime(p.date, locale) },
          { key: "a", header: t.common.amount, className: "text-end", render: (p) => <span className="tabular-nums text-success">{fmtMoney(p.amount, locale, "USD", 2)}</span> },
        ]}
      />
    </div>
  );
}

/* ================= Shipments ================= */
export function AdminShipments() {
  const { t, locale } = useI18n();
  const orders = useStore((s) => s.orders);
  const advance = useStore((s) => s.advanceOrder);
  const can = useCan();
  const live = orders.filter((o) => o.status !== "delivered");
  const [sel, setSel] = useState<string | null>(live[0]?.id ?? null);
  const o = orders.find((x) => x.id === sel) ?? live[0];
  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <ul className="space-y-2 xl:col-span-2">
        {live.map((x) => (
          <li key={x.id}>
            <button onClick={() => setSel(x.id)} className={cn("w-full rounded-2xl border p-4 text-start transition", o?.id === x.id ? "border-gold/50 bg-gold/[0.06]" : "border-ivory/8 bg-navy-900/60 hover:border-gold/30")}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-sm" dir="ltr">{x.shipment.tracking}</span>
                <Badge tone={statusTone(x.status)}>{t.status.order[x.status]}</Badge>
              </div>
              <p className="mt-1.5 truncate text-sm">{x.title}</p>
              <p className="text-xs text-slate">{tx(x.shipment.originName, locale)} → {tx(x.shipment.destName, locale)} · ETA {fmtDate(x.shipment.eta, locale)}</p>
            </button>
          </li>
        ))}
      </ul>
      {o && (
        <div className="space-y-4 xl:col-span-3">
          <div className="panel overflow-hidden">
            <div className="relative h-72 sm:h-96">
              <RouteMap key={o.id + o.status} lane={o.shipment.lane} progress={o.status === "customs" ? 1 : o.status === "shipped" ? 0.55 : 0} className="absolute inset-0" />
            </div>
          </div>
          <div className="panel-solid flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold">{o.id} · {o.customerName}</p>
              <p className="text-xs text-slate">{o.shipment.vessel} · {o.shipment.container}</p>
            </div>
            {can("shipments", "edit") && (
              <Button onClick={() => { advance(o.id); toast(t.admin.advance); }}>
                {t.admin.advance}: {t.status.order[ORDER_FLOW[ORDER_FLOW.indexOf(o.status) + 1]]}
                <ChevronRight className="size-4 rtl:-scale-x-100" />
              </Button>
            )}
          </div>
          <ol className="panel-solid space-y-3 p-5">
            {[...o.shipment.events].reverse().map((e, i) => (
              <li key={i} className="flex gap-3 text-sm">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", i === 0 ? "bg-gold" : "bg-ivory/20")} />
                <span>
                  <span className="font-medium">{t.status.order[e.status]}</span> <span className="text-mist">· {tx(e.note, locale)}</span>
                  <span className="block text-xs text-slate">{tx(e.location, locale)} · {fmtDateTime(e.date, locale)}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

/* ================= Content (CMS) ================= */
export function AdminContent() {
  const { t, locale } = useI18n();
  const posts = useStore((s) => s.posts);
  const faqs = useStore((s) => s.faqs);
  const upsertPost = useStore((s) => s.upsertPost);
  const deletePost = useStore((s) => s.deletePost);
  const upsertFaq = useStore((s) => s.upsertFaq);
  const deleteFaq = useStore((s) => s.deleteFaq);
  const can = useCan();
  const [tab, setTab] = useState<"posts" | "faqs">("posts");
  const [post, setPost] = useState<Post | null>(null);
  const [faq, setFaq] = useState<Faq | null>(null);
  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented className="sm:w-80" value={tab} onChange={setTab} options={[{ value: "posts", label: t.admin.content.posts }, { value: "faqs", label: t.admin.content.faqs }]} />
        {can("content", "create") && (
          <Button onClick={() => (tab === "posts" ? setPost({ slug: `article-${Date.now()}`, title: { en: "", ar: "" }, excerpt: { en: "", ar: "" }, category: { en: "News", ar: "أخبار" }, date: new Date().toISOString().slice(0, 10), readMin: 4, image: posts[0]?.image ?? "1494412574643-ff11b0a5c1c3", author: "QAFILA Editorial", published: false, body: [] }) : setFaq({ id: `f${Date.now()}`, cat: "sourcing", q: { en: "", ar: "" }, a: { en: "", ar: "" } }))}>
            <Plus className="size-4" />
            {tab === "posts" ? t.admin.newPost : t.admin.newFaq}
          </Button>
        )}
      </div>
      {tab === "posts" ? (
        <DataTable
          rows={posts}
          rowKey={(p) => p.slug}
          onRow={can("content", "edit") ? setPost : undefined}
          cols={[
            { key: "t", header: t.admin.content.titleEn, mobile: "title", render: (p) => <span className="flex items-center gap-3"><span className="relative size-11 shrink-0 overflow-hidden rounded-lg"><Image src={p.image} alt="" fill sizes="44px" className="object-cover" /></span><span className="block max-w-[320px] truncate">{tx(p.title, locale) || "—"}</span></span> },
            { key: "c", header: t.catalog.category, render: (p) => tx(p.category, locale) },
            { key: "d", header: t.common.date, render: (p) => fmtDate(p.date, locale) },
            { key: "s", header: t.common.status, render: (p) => <Badge tone={p.published ? "success" : "muted"}>{p.published ? t.admin.content.published : t.admin.content.draft}</Badge> },
            { key: "a", header: "", mobile: "hide", className: "text-end", render: (p) => can("content", "delete") ? <button onClick={(e) => { e.stopPropagation(); deletePost(p.slug); }} className="grid size-9 place-items-center rounded-full text-mist hover:bg-danger/10 hover:text-danger" aria-label={t.common.delete}><Trash2 className="size-4" /></button> : null },
          ]}
        />
      ) : (
        <DataTable
          rows={faqs}
          rowKey={(f) => f.id}
          onRow={can("content", "edit") ? setFaq : undefined}
          cols={[
            { key: "q", header: t.admin.content.questionEn, mobile: "title", render: (f) => <span className="block max-w-[480px] truncate">{tx(f.q, locale) || "—"}</span> },
            { key: "c", header: t.catalog.category, render: (f) => f.cat },
            { key: "a", header: "", mobile: "hide", className: "text-end", render: (f) => can("content", "delete") ? <button onClick={(e) => { e.stopPropagation(); deleteFaq(f.id); }} className="grid size-9 place-items-center rounded-full text-mist hover:bg-danger/10 hover:text-danger" aria-label={t.common.delete}><Trash2 className="size-4" /></button> : null },
          ]}
        />
      )}
      <Dialog open={!!post} onClose={() => setPost(null)} wide title={t.admin.content.posts}>
        {post && (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!post.title.en.trim()) return toast(t.common.required, "danger"); upsertPost({ ...post, title: { en: post.title.en, ar: post.title.ar || post.title.en }, excerpt: { en: post.excerpt.en, ar: post.excerpt.ar || post.excerpt.en }, body: post.body.length ? post.body : [{ p: post.excerpt }] }); setPost(null); toast(t.common.saved); }}>
            <Field label={t.admin.content.titleEn}><input className="field" value={post.title.en} onChange={(e) => setPost({ ...post, title: { ...post.title, en: e.target.value } })} /></Field>
            <Field label={t.admin.content.titleAr}><input className="field" dir="rtl" value={post.title.ar} onChange={(e) => setPost({ ...post, title: { ...post.title, ar: e.target.value } })} /></Field>
            <Field label={t.admin.content.excerptEn}><textarea className="field min-h-24" value={post.excerpt.en} onChange={(e) => setPost({ ...post, excerpt: { ...post.excerpt, en: e.target.value } })} /></Field>
            <Field label={t.admin.content.excerptAr}><textarea className="field min-h-24" dir="rtl" value={post.excerpt.ar} onChange={(e) => setPost({ ...post, excerpt: { ...post.excerpt, ar: e.target.value } })} /></Field>
            <div className="rounded-2xl border border-ivory/10 px-4 sm:col-span-2"><Toggle checked={post.published} onChange={(v) => setPost({ ...post, published: v })} label={t.admin.content.published} /></div>
            <div className="flex gap-3 sm:col-span-2"><Button type="button" variant="outline" className="flex-1" onClick={() => setPost(null)}>{t.common.cancel}</Button><Button type="submit" className="flex-1">{t.common.save}</Button></div>
          </form>
        )}
      </Dialog>
      <Dialog open={!!faq} onClose={() => setFaq(null)} wide title={t.admin.content.faqs}>
        {faq && (
          <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); if (!faq.q.en.trim()) return toast(t.common.required, "danger"); upsertFaq({ ...faq, q: { en: faq.q.en, ar: faq.q.ar || faq.q.en }, a: { en: faq.a.en, ar: faq.a.ar || faq.a.en } }); setFaq(null); toast(t.common.saved); }}>
            <Field label={t.admin.content.questionEn}><input className="field" value={faq.q.en} onChange={(e) => setFaq({ ...faq, q: { ...faq.q, en: e.target.value } })} /></Field>
            <Field label={t.admin.content.questionAr}><input className="field" dir="rtl" value={faq.q.ar} onChange={(e) => setFaq({ ...faq, q: { ...faq.q, ar: e.target.value } })} /></Field>
            <Field label={t.admin.content.answerEn}><textarea className="field min-h-28" value={faq.a.en} onChange={(e) => setFaq({ ...faq, a: { ...faq.a, en: e.target.value } })} /></Field>
            <Field label={t.admin.content.answerAr}><textarea className="field min-h-28" dir="rtl" value={faq.a.ar} onChange={(e) => setFaq({ ...faq, a: { ...faq.a, ar: e.target.value } })} /></Field>
            <Field label={t.catalog.category} className="sm:col-span-2">
              <select className="field" value={faq.cat} onChange={(e) => setFaq({ ...faq, cat: e.target.value as Faq["cat"] })}>
                {(["sourcing", "shipping", "payments", "customs", "account"] as const).map((c) => (<option key={c} value={c}>{c}</option>))}
              </select>
            </Field>
            <div className="flex gap-3 sm:col-span-2"><Button type="button" variant="outline" className="flex-1" onClick={() => setFaq(null)}>{t.common.cancel}</Button><Button type="submit" className="flex-1">{t.common.save}</Button></div>
          </form>
        )}
      </Dialog>
    </div>
  );
}

/* ================= Roles & permissions ================= */
export function AdminUsers() {
  const { t, locale } = useI18n();
  const staff = useStore((s) => s.staff);
  const perms = useStore((s) => s.perms);
  const toggle = useStore((s) => s.togglePerm);
  const myRole = useStore((s) => s.adminRole);
  const [role, setRole] = useState<AdminRole>("sales");
  const editable = myRole === "super" && role !== "super";
  const actions: PermAction[] = ["view", "create", "edit", "approve", "delete"];
  const sections = Object.keys(perms[role]) as AdminSection[];
  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <Card title={t.admin.members} className="xl:col-span-2" bodyClass="p-0">
        <ul className="divide-y divide-ivory/6">
          {staff.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-5 py-3.5">
              <Avatar name={m.name} hue={m.role === "super" ? 38 : m.role === "sales" ? 210 : m.role === "operations" ? 150 : 300} className="size-9 text-xs" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{m.name}</p>
                <p className="truncate text-[11px] text-slate">{t.admin.lastActive}: {fmtDateTime(m.lastActive, locale)}</p>
              </div>
              <Badge tone={m.role === "super" ? "gold" : "muted"}>{t.admin.roles[m.role]}</Badge>
            </li>
          ))}
        </ul>
      </Card>
      <Card title={t.admin.permissions} className="xl:col-span-3">
        <Tabs value={role} onChange={setRole} options={(Object.keys(t.admin.roles) as AdminRole[]).map((r) => ({ value: r, label: t.admin.roles[r] }))} />
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[460px] text-sm">
            <thead>
              <tr className="text-xs text-mist">
                <th className="py-2 text-start font-medium" />
                {actions.map((a) => (<th key={a} className="px-2 py-2 font-medium">{t.admin.perms[a]}</th>))}
              </tr>
            </thead>
            <tbody>
              {sections.map((s) => (
                <tr key={s} className="border-t border-ivory/6">
                  <td className="py-2.5 pe-3">{t.admin.nav[s]}</td>
                  {actions.map((a) => {
                    const on = perms[role][s].includes(a);
                    return (
                      <td key={a} className="px-2 py-1.5 text-center">
                        <button disabled={!editable} onClick={() => toggle(role, s, a)} className={cn("inline-grid size-8 place-items-center rounded-lg border transition", on ? "border-gold/50 bg-gold/15 text-gold" : "border-ivory/10 text-transparent", editable && "hover:border-gold")} aria-pressed={on} aria-label={`${t.admin.nav[s]} ${t.admin.perms[a]}`}>
                          <Check className="size-4" />
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

/* ================= Reports ================= */
export function AdminReports() {
  const { t, locale } = useI18n();
  const orders = useStore((s) => s.orders);
  const exportCsv = () => {
    const head = ["order_id", "customer", "title", "status", "payment_status", "total_usd", "paid_usd", "tracking", "created_at"];
    const rows = orders.map((o) => [o.id, o.customerName, o.title, o.status, o.paymentStatus, o.total, o.paid, o.shipment.tracking, o.createdAt]);
    const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `qafila-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const monthly = analytics.orders.map((r) => ({ m: monthLabel(r.m, locale), v: r.v }));
  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button variant="outline" onClick={exportCsv}><Download className="size-4" />{t.admin.exportCsv}</Button>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi label={t.admin.reportCards.avgOrder} value={fmtMoney(41200, locale)} icon={DollarSign} />
        <Kpi label={t.admin.reportCards.avgLead} value={`34 ${t.common.days}`} icon={Clock} delay={0.05} />
        <Kpi label={t.admin.reportCards.repeat} value="68%" icon={Repeat} delay={0.1} />
        <Kpi label={t.admin.reportCards.nps} value="4.8 / 5" icon={Smile} delay={0.15} />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title={t.admin.monthlyOrders}>
          <div className="h-64" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barCategoryGap="28%">
                <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                <XAxis dataKey="m" stroke={chartTheme.axis} tickLine={false} axisLine={false} fontSize={11} />
                <YAxis stroke={chartTheme.axis} tickLine={false} axisLine={false} fontSize={11} width={40} />
                <Tooltip contentStyle={chartTheme.tooltip} cursor={{ fill: "rgba(201,164,92,0.08)" }} formatter={(v) => [v, t.admin.orders]} />
                <Bar dataKey="v" fill={chartTheme.gold} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card title={t.admin.revenueByCategory}>
          <HBars format={(n) => fmtMoney(n, locale)} data={analytics.byCategory.map((c) => ({ label: tx(categoryMap[c.k as CategoryKey].name, locale), v: c.v }))} />
        </Card>
        <Card title={t.admin.customsTime}>
          <HBars format={(n) => `${n.toFixed(1)} ${t.common.days}`} data={analytics.customsDays.map((c) => ({ label: tx(destMap[c.k as keyof typeof destMap].name, locale), v: c.v }))} />
        </Card>
        <Card title={t.product.rating}>
          <ul className="space-y-3">
            {[...suppliers].sort((a, b) => b.rating - a.rating).slice(0, 6).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate">{s.name}</span>
                <span className="flex items-center gap-3 text-xs text-mist"><span className="tabular-nums">{s.onTime}%</span><span className="inline-flex items-center gap-1 text-gold"><Star className="size-3.5 fill-current" />{s.rating}</span></span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
