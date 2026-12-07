"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { ArrowRight, Calculator, ClipboardList, FileSearch, FileText, Download, Eye, Inbox, Package, Receipt, ScanSearch, Truck, Wallet, CheckCheck, Bell, Printer } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useSession, useStore, quoteSubtotal, quoteTotal } from "@/lib/store";
import { fmtDate, fmtDateTime, fmtMoney, fmtNum, tx } from "@/i18n/config";
import { Badge, Button, ButtonLink, Empty, Field } from "@/components/ui/primitives";
import { Card, Kpi, Avatar } from "./shell";
import { PaymentDialog } from "./payment";
import { ShipmentPanel, statusTone, MODE_ICON, orderProgress } from "@/components/forms/track-view";
import { LINE_COLORS, CostBar } from "@/components/home/sections";
import { Dialog, toast } from "@/components/ui/overlay";
import { Toggle } from "@/components/ui/form";
import { destinations, destMap } from "@/lib/data/reference";
import { brand } from "@/config/brand";
import type { FeeKey, Order, Quote, TradeRequest, DestKey } from "@/lib/types";
import { cn } from "@/lib/cn";

const reqTone = (s: TradeRequest["status"]) => (s === "new" ? "info" : s === "reviewing" ? "warning" : s === "quoted" ? "success" : "muted") as "info" | "warning" | "success" | "muted";
const quoteTone = (s: Quote["status"]) => (s === "sent" ? "warning" : s === "approved" ? "success" : s === "declined" ? "danger" : "muted") as "warning" | "success" | "danger" | "muted";
const payTone = (s: Order["paymentStatus"]) => (s === "paid" ? "success" : s === "partial" ? "info" : s === "refunded" ? "muted" : "warning") as "success" | "info" | "muted" | "warning";

function useMine() {
  const me = useSession();
  const requests = useStore((s) => s.requests);
  const quotes = useStore((s) => s.quotes);
  const orders = useStore((s) => s.orders);
  const notifications = useStore((s) => s.notifications);
  return useMemo(
    () => ({
      me,
      requests: requests.filter((r) => r.customerId === me?.id),
      quotes: quotes.filter((q) => q.customerId === me?.id),
      orders: orders.filter((o) => o.customerId === me?.id),
      notifications: notifications.filter((n) => n.userId === me?.id),
    }),
    [me, requests, quotes, orders, notifications],
  );
}

/* ---------------- Overview ---------------- */
export function AccountOverview() {
  const { t, href, locale } = useI18n();
  const { me, requests, quotes, orders, notifications } = useMine();
  if (!me) return null;
  const open = requests.filter((r) => r.status === "new" || r.status === "reviewing").length;
  const pending = quotes.filter((q) => q.status === "sent");
  const active = orders.filter((o) => o.status !== "delivered");
  const spend = orders.reduce((s, o) => s + o.paid, 0);
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-mist">{t.account.hello}</p>
          <p className="font-display text-4xl sm:text-5xl">{me.name.split(" ")[0]}</p>
          <p className="mt-2 text-sm text-slate">{t.account.overviewSub}</p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:flex">
          {[
            { h: "/rfq", l: t.account.newRfq, I: ClipboardList },
            { h: "/sourcing", l: t.account.newSourcing, I: ScanSearch },
            { h: "/calculator", l: t.account.calculator, I: Calculator },
          ].map((a) => (
            <Link key={a.h} href={href(a.h)} className="flex min-h-12 flex-col items-center justify-center gap-1 rounded-2xl border border-ivory/10 px-3 py-2 text-[11px] font-semibold transition hover:border-gold/50 hover:text-gold-light sm:flex-row sm:gap-2 sm:rounded-full sm:px-4 sm:text-[13px]">
              <a.I className="size-4 text-gold" />
              {a.l}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Kpi label={t.account.kpi.openRequests} value={open} icon={Inbox} />
        <Kpi label={t.account.kpi.pendingQuotes} value={pending.length} icon={FileSearch} delay={0.05} />
        <Kpi label={t.account.kpi.activeOrders} value={active.length} icon={Package} delay={0.1} />
        <Kpi label={t.account.kpi.totalSpend} value={fmtMoney(spend, locale)} icon={Wallet} delay={0.15} />
      </div>

      {pending.map((q) => (
        <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative overflow-hidden rounded-2xl border border-gold/40 bg-gradient-to-r from-gold/15 via-gold/5 to-transparent p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <Badge tone="warning">{t.status.quote.sent}</Badge>
              <p className="mt-3 font-display text-2xl">{q.id} · {fmtMoney(quoteTotal(q), locale)}</p>
              <p className="text-sm text-mist">{q.lines.map((l) => l.name).join(" · ")}</p>
            </div>
            <ButtonLink href={href(`/account/quotations/${q.id}`)}>
              {t.common.details}
              <ArrowRight className="size-4 rtl:-scale-x-100" />
            </ButtonLink>
          </div>
        </motion.div>
      ))}

      <div className="grid gap-6 xl:grid-cols-5">
        <Card title={t.account.activeShipments} className="xl:col-span-3" action={<Link href={href("/account/orders")} className="text-xs text-gold-light hover:underline">{t.common.viewAll}</Link>}>
          {active.length === 0 ? (
            <p className="py-6 text-center text-sm text-mist">{t.account.noOrders}</p>
          ) : (
            <ul className="space-y-3">
              {active.map((o) => {
                const I = MODE_ICON[o.shipment.mode];
                const pct = Math.round(((["confirmed", "sourcing", "quality_check", "shipped", "customs", "delivered"].indexOf(o.status) + (o.status === "shipped" ? orderProgress(o) : 0)) / 5) * 100);
                return (
                  <li key={o.id}>
                    <Link href={href(`/account/orders/${o.id}`)} className="block rounded-xl border border-ivory/8 bg-navy-950/50 p-4 transition hover:border-gold/40">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/10 text-gold"><I className="size-4" /></span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{o.title}</p>
                            <p className="truncate text-xs text-slate"><span dir="ltr">{o.shipment.tracking}</span> · {tx(o.shipment.originName, locale).split(",")[0]} → {tx(o.shipment.destName, locale).split(",")[0]}</p>
                          </div>
                        </div>
                        <Badge tone={statusTone(o.status)}>{t.status.order[o.status]}</Badge>
                      </div>
                      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ivory/8">
                        <motion.div className="h-full rounded-full bg-gradient-to-r from-gold-deep to-gold-light" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
                      </div>
                      <div className="mt-2 flex justify-between text-[11px] text-slate">
                        <span>{pct}%</span>
                        <span>{t.track.eta}: {fmtDate(o.shipment.eta, locale)}</span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card title={t.account.recent} className="xl:col-span-2" action={<Link href={href("/account/notifications")} className="text-xs text-gold-light hover:underline">{t.common.viewAll}</Link>}>
          <ul className="space-y-4">
            {notifications.slice(0, 5).map((n) => (
              <li key={n.id} className="flex gap-3">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-ivory/15" : "bg-gold")} />
                <div className="min-w-0">
                  <p className="text-sm font-medium">{tx(n.title, locale)}</p>
                  <p className="text-xs text-mist">{tx(n.body, locale)}</p>
                  <p className="mt-1 text-[11px] text-slate">{fmtDateTime(n.date, locale)}</p>
                </div>
              </li>
            ))}
            {notifications.length === 0 && <p className="text-sm text-mist">{t.account.noNotifications}</p>}
          </ul>
        </Card>
      </div>
    </div>
  );
}

/* ---------------- Requests ---------------- */
export function AccountRequests() {
  const { t, href, locale } = useI18n();
  const { requests } = useMine();
  if (!requests.length) return <Empty text={t.account.noRequests} action={<ButtonLink href={href("/rfq")}>{t.account.newRfq}</ButtonLink>} />;
  return (
    <div className="grid gap-3">
      {requests.map((r, i) => (
        <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="panel-solid flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm" dir="ltr">{r.id}</span>
              <Badge tone="muted">{t.account.requestType[r.kind]}</Badge>
              <Badge tone={reqTone(r.status)}>{t.status.request[r.status]}</Badge>
            </div>
            <p className="mt-2 truncate font-medium">{r.items.map((it) => `${it.name} ×${fmtNum(it.qty, locale)}`).join(" · ")}</p>
            <p className="mt-1 text-xs text-slate">{fmtDate(r.createdAt, locale)} · {t.common[r.mode]} → {tx(destMap[r.destination].name, locale)}{r.url && <> · <span dir="ltr" className="font-mono">{new URL(r.url).hostname}</span></>}</p>
          </div>
          {r.quoteId ? (
            <ButtonLink href={href(`/account/quotations/${r.quoteId}`)} variant="outline" size="sm">{t.account.nav.quotations}<ArrowRight className="size-4 rtl:-scale-x-100" /></ButtonLink>
          ) : (
            <span className="text-xs text-slate">{t.status.request.reviewing}…</span>
          )}
        </motion.div>
      ))}
    </div>
  );
}

/* ---------------- Quotations ---------------- */
export function AccountQuotes() {
  const { t, href, locale } = useI18n();
  const { quotes } = useMine();
  if (!quotes.length) return <Empty text={t.account.noQuotes} action={<ButtonLink href={href("/rfq")}>{t.account.newRfq}</ButtonLink>} />;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {quotes.map((q) => (
        <Link key={q.id} href={href(`/account/quotations/${q.id}`)} className="panel-solid group block p-5 transition hover:border-gold/40">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-sm" dir="ltr">{q.id}</span>
            <Badge tone={quoteTone(q.status)}>{t.status.quote[q.status]}</Badge>
          </div>
          <p className="mt-4 font-display text-3xl text-gold-light">{fmtMoney(quoteTotal(q), locale)}</p>
          <p className="mt-2 line-clamp-1 text-sm text-mist">{q.lines.map((l) => l.name).join(" · ")}</p>
          <div className="mt-4 flex items-center justify-between border-t border-ivory/6 pt-4 text-xs text-slate">
            <span>{t.account.quote.validUntil}: {fmtDate(q.validUntil, locale)}</span>
            <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export function QuoteBreakdown({ q }: { q: Quote }) {
  const { t, locale } = useI18n();
  const sub = quoteSubtotal(q);
  const total = quoteTotal(q);
  const lines = [{ key: "product", amount: sub }, ...(Object.keys(q.fees) as FeeKey[]).map((k) => ({ key: k, amount: q.fees[k] }))];
  return (
    <div>
      <CostBar lines={lines} total={total} />
      <ul className="mt-5 divide-y divide-ivory/6">
        {lines.map((l) => (
          <li key={l.key} className="flex items-center justify-between py-3 text-sm">
            <span className="flex items-center gap-2.5 text-ivory/85">
              <span className="size-2.5 rounded-full" style={{ background: LINE_COLORS[l.key] }} />
              {t.calc.lines[l.key as keyof typeof t.calc.lines]}
            </span>
            <span className="tabular-nums">{fmtMoney(l.amount, locale, "USD", 2)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-end justify-between border-t border-gold/30 pt-4">
        <span className="text-sm font-semibold">{t.common.total}</span>
        <span className="font-display text-3xl text-gold-light tabular-nums">{fmtMoney(total, locale, "USD", 2)}</span>
      </div>
    </div>
  );
}

export function AccountQuoteDetail({ id }: { id: string }) {
  const { t, href, locale } = useI18n();
  const router = useRouter();
  const { quotes } = useMine();
  const approve = useStore((s) => s.approveQuote);
  const decline = useStore((s) => s.declineQuote);
  const [confirmDecline, setConfirmDecline] = useState(false);
  const q = quotes.find((x) => x.id === id);
  if (!q) return <Empty text="404" />;
  const expired = q.status === "sent" && new Date(q.validUntil) < new Date();
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <div className="panel p-5 sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-sm text-slate" dir="ltr">{q.id} · {q.requestId}</p>
              <p className="mt-2 font-display text-4xl text-gold-light">{fmtMoney(quoteTotal(q), locale, "USD", 2)}</p>
            </div>
            <Badge tone={expired ? "muted" : quoteTone(q.status)}>{expired ? t.status.quote.expired : t.status.quote[q.status]}</Badge>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              [t.account.quote.incoterm, q.incoterm],
              [t.account.quote.mode, t.common[q.mode]],
              [t.account.quote.leadTime, `${q.leadDays} ${t.common.days}`],
              [t.account.quote.validUntil, fmtDate(q.validUntil, locale)],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-ivory/8 p-3">
                <dt className="text-[11px] text-slate">{k}</dt>
                <dd className="mt-1 text-sm font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <Card title={t.account.quote.lineItems} bodyClass="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead className="text-xs text-mist">
                <tr className="border-b border-ivory/6">
                  <th className="px-5 py-3 text-start font-medium">{t.common.product}</th>
                  <th className="px-5 py-3 text-end font-medium">{t.common.quantity}</th>
                  <th className="px-5 py-3 text-end font-medium">{t.account.quote.unitPrice}</th>
                  <th className="px-5 py-3 text-end font-medium">{t.account.quote.lineTotal}</th>
                </tr>
              </thead>
              <tbody>
                {q.lines.map((l, i) => (
                  <tr key={i} className="border-b border-ivory/6 last:border-0">
                    <td className="px-5 py-4">{l.name}</td>
                    <td className="px-5 py-4 text-end tabular-nums">{fmtNum(l.qty, locale)}</td>
                    <td className="px-5 py-4 text-end tabular-nums">{fmtMoney(l.unitPrice, locale, "USD", 2)}</td>
                    <td className="px-5 py-4 text-end tabular-nums">{fmtMoney(l.qty * l.unitPrice, locale, "USD", 2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title={t.account.quote.terms}>
          <p className="text-sm leading-relaxed text-mist">{t.account.quote.termsText}</p>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title={t.account.quote.breakdown}>
          <QuoteBreakdown q={q} />
          {q.status === "sent" && !expired && (
            <div className="mt-6 grid gap-3">
              <Button
                size="lg"
                onClick={() => {
                  const o = approve(q.id);
                  if (o) {
                    toast(t.account.quote.approvedNote);
                    router.push(href(`/account/orders/${o.id}?pay=1`));
                  }
                }}
              >
                {t.account.quote.approve}
              </Button>
              <Button variant="danger" onClick={() => setConfirmDecline(true)}>{t.account.quote.decline}</Button>
            </div>
          )}
          {q.status === "approved" && q.orderId && (
            <div className="mt-6 space-y-3">
              <p className="text-sm text-success">{t.account.quote.approvedNote}</p>
              <ButtonLink href={href(`/account/orders/${q.orderId}`)} className="w-full">{t.account.quote.viewOrder}</ButtonLink>
            </div>
          )}
          {q.status === "declined" && <p className="mt-6 text-sm text-danger">{t.account.quote.declinedNote}</p>}
        </Card>
        <Card title={t.account.quote.advisor}>
          <div className="flex items-center gap-3">
            <Avatar name={q.advisor} hue={210} />
            <div>
              <p className="text-sm font-semibold">{q.advisor}</p>
              <p className="text-xs text-slate">{brand.email}</p>
            </div>
          </div>
        </Card>
      </div>
      <Dialog open={confirmDecline} onClose={() => setConfirmDecline(false)} title={t.account.quote.declineConfirm}>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => setConfirmDecline(false)}>{t.common.cancel}</Button>
          <Button variant="danger" className="flex-1" onClick={() => { decline(q.id); setConfirmDecline(false); }}>{t.account.quote.decline}</Button>
        </div>
      </Dialog>
    </div>
  );
}

/* ---------------- Orders ---------------- */
export function AccountOrders() {
  const { t, href, locale } = useI18n();
  const { orders } = useMine();
  if (!orders.length) return <Empty text={t.account.noOrders} />;
  return (
    <div className="grid gap-3">
      {orders.map((o) => {
        const I = MODE_ICON[o.shipment.mode];
        return (
          <Link key={o.id} href={href(`/account/orders/${o.id}`)} className="panel-solid group grid gap-4 p-5 transition hover:border-gold/40 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="flex min-w-0 items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-gold/10 text-gold"><I className="size-5" /></span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm" dir="ltr">{o.id}</span>
                  <Badge tone={statusTone(o.status)}>{t.status.order[o.status]}</Badge>
                  <Badge tone={payTone(o.paymentStatus)}>{t.status.payment[o.paymentStatus]}</Badge>
                </div>
                <p className="mt-1.5 truncate font-medium">{o.title}</p>
                <p className="text-xs text-slate">{fmtDate(o.createdAt, locale)} · <span dir="ltr">{o.shipment.tracking}</span></p>
              </div>
            </div>
            <div className="flex items-center justify-between gap-6 sm:justify-end">
              <span className="font-display text-2xl tabular-nums">{fmtMoney(o.total, locale)}</span>
              <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}

type Doc = { id: string; type: keyof ReturnType<typeof useI18n>["t"]["account"]["docs"]["types"]; orderId: string; date: string; size: string };
export function docsFor(o: Order, quoteId?: string): Doc[] {
  const idx = ["confirmed", "sourcing", "quality_check", "shipped", "customs", "delivered"].indexOf(o.status);
  const ev = (s: string) => o.shipment.events.find((e) => e.status === s)?.date ?? o.createdAt;
  const d: Doc[] = [
    { id: `${o.id}-QT`, type: "quotation", orderId: o.id, date: o.createdAt, size: "184 KB" },
    { id: `${o.id}-SC`, type: "contract", orderId: o.id, date: o.createdAt, size: "312 KB" },
    { id: `${o.id}-INV`, type: "invoice", orderId: o.id, date: o.createdAt, size: "96 KB" },
  ];
  if (idx >= 3) d.push({ id: `${o.id}-INSP`, type: "inspection", orderId: o.id, date: ev("quality_check"), size: "4.2 MB" }, { id: `${o.id}-PL`, type: "packing", orderId: o.id, date: ev("shipped"), size: "88 KB" }, { id: `${o.id}-BL`, type: "bol", orderId: o.id, date: ev("shipped"), size: "140 KB" }, { id: `${o.id}-CO`, type: "origin", orderId: o.id, date: ev("shipped"), size: "120 KB" });
  if (idx >= 4) d.push({ id: `${o.id}-CD`, type: "customs", orderId: o.id, date: ev("customs"), size: "210 KB" });
  void quoteId;
  return d;
}

export function DocPreview({ doc, order, onClose }: { doc: Doc | null; order?: Order; onClose: () => void }) {
  const { t, locale } = useI18n();
  const quotes = useStore((s) => s.quotes);
  const me = useSession();
  const q = order ? quotes.find((x) => x.id === order.quoteId) : undefined;
  return (
    <Dialog open={!!doc} onClose={onClose} wide title={doc ? t.account.docs.types[doc.type] : ""}>
      {doc && order && (
        <div>
          <div className="rounded-2xl bg-ivory p-6 text-ink sm:p-10" id="doc-print">
            <div className="flex items-start justify-between gap-6 border-b border-ink/10 pb-6">
              <div>
                <p className="font-display text-3xl tracking-[0.2em]" style={{ fontFamily: "var(--font-fraunces), serif" }}>{brand.name}</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.25em] text-ink/50">{brand.legalName.en}</p>
                <p className="mt-3 max-w-xs text-xs text-ink/60">{brand.address.en}</p>
              </div>
              <div className="text-end">
                <p className="text-xs uppercase tracking-widest text-gold-deep">{t.account.docs.types[doc.type]}</p>
                <p className="mt-1 font-mono text-sm" dir="ltr">{doc.id}</p>
                <p className="mt-1 text-xs text-ink/60">{fmtDate(doc.date, locale)}</p>
              </div>
            </div>
            <div className="mt-6 grid gap-6 text-sm sm:grid-cols-2">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-ink/50">{t.common.customer}</p>
                <p className="mt-1 font-semibold">{me?.company ?? me?.name}</p>
                <p className="text-ink/60">{me?.name} · {me?.city}</p>
                {me?.vat && <p className="text-ink/60" dir="ltr">VAT {me.vat}</p>}
              </div>
              <div className="sm:text-end">
                <p className="text-[11px] uppercase tracking-widest text-ink/50">{t.account.nav.orders}</p>
                <p className="mt-1 font-mono" dir="ltr">{order.id} · {order.shipment.tracking}</p>
                <p className="text-ink/60">{tx(order.shipment.originName, locale)} → {tx(order.shipment.destName, locale)}</p>
              </div>
            </div>
            {q && (
              <table className="mt-8 w-full text-sm">
                <thead>
                  <tr className="border-b border-ink/15 text-[11px] uppercase tracking-wider text-ink/50">
                    <th className="py-2 text-start font-medium">{t.common.product}</th>
                    <th className="py-2 text-end font-medium">{t.common.quantity}</th>
                    <th className="py-2 text-end font-medium">{t.account.quote.lineTotal}</th>
                  </tr>
                </thead>
                <tbody>
                  {q.lines.map((l, i) => (
                    <tr key={i} className="border-b border-ink/8">
                      <td className="py-3">{l.name}</td>
                      <td className="py-3 text-end tabular-nums">{fmtNum(l.qty, locale)}</td>
                      <td className="py-3 text-end tabular-nums">{fmtMoney(l.qty * l.unitPrice, locale, "USD", 2)}</td>
                    </tr>
                  ))}
                  {(Object.keys(q.fees) as FeeKey[]).map((k) => (
                    <tr key={k} className="text-ink/70">
                      <td className="py-1.5" colSpan={2}>{t.calc.lines[k]}</td>
                      <td className="py-1.5 text-end tabular-nums">{fmtMoney(q.fees[k], locale, "USD", 2)}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-ink/20 font-semibold">
                    <td className="py-3" colSpan={2}>{t.common.total}</td>
                    <td className="py-3 text-end text-lg tabular-nums">{fmtMoney(quoteTotal(q), locale, "USD", 2)}</td>
                  </tr>
                </tbody>
              </table>
            )}
            <div className="mt-10 flex items-end justify-between gap-6 text-[11px] text-ink/50">
              <p>{brand.email} · {brand.phone}</p>
              <div className="grid size-16 place-items-center rounded-full border-2 border-gold-deep/60 text-center text-[8px] font-bold uppercase leading-tight tracking-wider text-gold-deep">
                {brand.name}
                <br />
                {locale === "ar" ? "معتمد" : "Verified"}
              </div>
            </div>
          </div>
          <div className="mt-5 flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => window.print()}><Printer className="size-4" />{locale === "ar" ? "طباعة" : "Print"}</Button>
            <Button className="flex-1" onClick={() => toast(`${t.common.download} · ${doc.id}.pdf`)}><Download className="size-4" />{t.common.download}</Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}

function DocRow({ d, onOpen }: { d: Doc; onOpen: () => void }) {
  const { t, locale } = useI18n();
  return (
    <li className="flex items-center gap-4 rounded-xl border border-ivory/8 bg-navy-950/40 p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold/10 text-gold"><FileText className="size-5" /></span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{t.account.docs.types[d.type]}</p>
        <p className="truncate text-xs text-slate"><span dir="ltr" className="font-mono">{d.id}</span> · {fmtDate(d.date, locale)} · {d.size}</p>
      </div>
      <button onClick={onOpen} className="grid size-11 place-items-center rounded-full border border-ivory/10 text-mist transition hover:border-gold/50 hover:text-gold-light" aria-label={t.common.preview}><Eye className="size-4" /></button>
    </li>
  );
}

export function AccountOrderDetail({ id, autoPay }: { id: string; autoPay?: boolean }) {
  const { t, locale } = useI18n();
  const { orders } = useMine();
  const payments = useStore((s) => s.payments);
  const o = orders.find((x) => x.id === id);
  const [payOpen, setPayOpen] = useState(!!autoPay);
  const [doc, setDoc] = useState<Doc | null>(null);
  if (!o) return <Empty text="404" />;
  const mine = payments.filter((p) => p.orderId === o.id);
  const balance = +(o.total - o.paid).toFixed(2);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-lg" dir="ltr">{o.id}</span>
        <Badge tone={statusTone(o.status)}>{t.status.order[o.status]}</Badge>
        <Badge tone={payTone(o.paymentStatus)}>{t.status.payment[o.paymentStatus]}</Badge>
        <span className="text-sm text-mist">· {o.title}</span>
      </div>
      <ShipmentPanel o={o} />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title={t.account.order.payments}>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              [t.common.total, o.total],
              [t.account.order.paid, o.paid],
              [t.account.order.balance, balance],
            ].map(([k, v]) => (
              <div key={k as string} className="rounded-xl border border-ivory/8 p-3">
                <p className="text-[11px] text-slate">{k}</p>
                <p className="mt-1 font-display text-lg tabular-nums sm:text-xl">{fmtMoney(v as number, locale)}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-ivory/8">
            <motion.div className="h-full bg-gradient-to-r from-success/70 to-success" initial={{ width: 0 }} animate={{ width: `${(o.paid / o.total) * 100}%` }} transition={{ duration: 1 }} />
          </div>
          {balance > 0.01 ? (
            <Button size="lg" className="mt-5 w-full" onClick={() => setPayOpen(true)}>
              <Receipt className="size-4" />
              {o.paid === 0 ? t.account.order.payDeposit : t.account.order.payBalance} · {fmtMoney(o.paid === 0 ? o.total / 2 : balance, locale)}
            </Button>
          ) : (
            <p className="mt-5 flex items-center gap-2 text-sm text-success"><CheckCheck className="size-4" />{t.account.order.fullyPaid}</p>
          )}
          {mine.length > 0 && (
            <ul className="mt-5 divide-y divide-ivory/6 border-t border-ivory/6">
              {mine.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                  <span>
                    <span className="block">{p.method === "card" ? t.account.pay.card : t.account.pay.bank}</span>
                    <span className="font-mono text-[11px] text-slate" dir="ltr">{p.ref} · {fmtDate(p.date, locale)}</span>
                  </span>
                  <span className="tabular-nums text-success">+{fmtMoney(p.amount, locale, "USD", 2)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title={t.account.order.documents}>
          <ul className="space-y-2">
            {docsFor(o).map((d) => (
              <DocRow key={d.id} d={d} onOpen={() => setDoc(d)} />
            ))}
          </ul>
        </Card>
      </div>
      <PaymentDialog order={o} open={payOpen} onClose={() => setPayOpen(false)} />
      <DocPreview doc={doc} order={o} onClose={() => setDoc(null)} />
    </div>
  );
}

/* ---------------- Documents ---------------- */
export function AccountDocuments() {
  const { t } = useI18n();
  const { orders } = useMine();
  const [doc, setDoc] = useState<Doc | null>(null);
  const all = orders.flatMap((o) => docsFor(o)).sort((a, b) => +new Date(b.date) - +new Date(a.date));
  if (!all.length) return <Empty text={t.account.noDocs} />;
  return (
    <>
      <ul className="grid gap-2 md:grid-cols-2">
        {all.map((d) => (
          <DocRow key={d.id} d={d} onOpen={() => setDoc(d)} />
        ))}
      </ul>
      <DocPreview doc={doc} order={orders.find((o) => o.id === doc?.orderId)} onClose={() => setDoc(null)} />
    </>
  );
}

/* ---------------- Notifications ---------------- */
export function AccountNotifications() {
  const { t, href, locale } = useI18n();
  const { notifications } = useMine();
  const markRead = useStore((s) => s.markRead);
  if (!notifications.length) return <Empty text={t.account.noNotifications} />;
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Button variant="outline" size="sm" onClick={() => markRead()}><CheckCheck className="size-4" />{t.account.markAllRead}</Button>
      </div>
      <ul className="space-y-2">
        {notifications.map((n) => (
          <li key={n.id}>
            <Link href={n.href ? href(n.href) : "#"} onClick={() => markRead(n.id)} className={cn("flex gap-4 rounded-2xl border p-4 transition hover:border-gold/40", n.read ? "border-ivory/8 bg-navy-950/40" : "border-gold/25 bg-gold/[0.05]")}>
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", n.read ? "bg-ivory/5 text-mist" : "bg-gold/15 text-gold")}><Bell className="size-4" /></span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">{tx(n.title, locale)}</p>
                <p className="text-sm text-mist">{tx(n.body, locale)}</p>
                <p className="mt-1 text-[11px] text-slate">{fmtDateTime(n.date, locale)}</p>
              </div>
              {!n.read && <span className="mt-2 size-2 shrink-0 rounded-full bg-gold" />}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------------- Profile ---------------- */
export function AccountProfile() {
  const { t, locale } = useI18n();
  const me = useSession();
  const update = useStore((s) => s.updateProfile);
  const [f, setF] = useState(() => ({ name: me?.name ?? "", email: me?.email ?? "", phone: me?.phone ?? "", company: me?.company ?? "", cr: me?.cr ?? "", vat: me?.vat ?? "", country: (me?.country ?? "SA") as DestKey, city: me?.city ?? "", street: me?.street ?? "" }));
  const [twoFA, setTwoFA] = useState(!!me?.twoFactor);
  const [emails, setEmails] = useState(true);
  if (!me) return null;
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));
  const save = () => {
    update({ ...f, company: f.company || undefined, cr: f.cr || undefined, vat: f.vat || undefined, twoFactor: twoFA });
    toast(t.common.saved);
  };
  return (
    <div className="grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <Card title={t.account.profile.personal}>
          <div className="mb-6 flex items-center gap-4">
            <Avatar name={me.name} hue={me.avatarHue} className="size-16 text-lg" />
            <div>
              <p className="font-display text-2xl">{me.name}</p>
              <Badge tone="gold">{me.type === "corporate" ? t.common.corporate : t.common.individual}</Badge>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.common.name}><input className="field" value={f.name} onChange={set("name")} /></Field>
            <Field label={t.common.email}><input className="field" dir="ltr" value={f.email} onChange={set("email")} /></Field>
            <Field label={t.common.phone}><input className="field" dir="ltr" value={f.phone} onChange={set("phone")} /></Field>
          </div>
        </Card>
        {me.type === "corporate" && (
          <Card title={t.account.profile.companyInfo}>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label={t.common.company} className="sm:col-span-3"><input className="field" value={f.company} onChange={set("company")} /></Field>
              <Field label={t.auth.crNumber}><input className="field" dir="ltr" value={f.cr} onChange={set("cr")} /></Field>
              <Field label={t.auth.vatNumber} className="sm:col-span-2"><input className="field" dir="ltr" value={f.vat} onChange={set("vat")} /></Field>
            </div>
          </Card>
        )}
        <Card title={t.account.profile.addresses}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.account.profile.street} className="sm:col-span-2"><input className="field" value={f.street} onChange={set("street")} /></Field>
            <Field label={t.common.city}><input className="field" value={f.city} onChange={set("city")} /></Field>
            <Field label={t.common.country}>
              <select className="field" value={f.country} onChange={set("country")}>
                {destinations.map((d) => (<option key={d.key} value={d.key}>{tx(d.name, locale)}</option>))}
              </select>
            </Field>
          </div>
        </Card>
        <Button size="lg" onClick={save}>{t.common.save}</Button>
      </div>
      <div className="space-y-6">
        <Card title={t.account.profile.security}>
          <Toggle checked={twoFA} onChange={setTwoFA} label={<span><span className="block">{t.account.profile.twoFactor}</span><span className="text-xs text-slate">{t.account.profile.twoFactorText}</span></span>} />
          <div className="my-3 h-px bg-ivory/6" />
          <Toggle checked={emails} onChange={setEmails} label={t.account.profile.notificationsPref} />
          <Button variant="outline" className="mt-4 w-full" onClick={() => toast(t.common.demoNote, "info")}>{t.account.profile.changePassword}</Button>
        </Card>
        <Card>
          <p className="text-xs text-slate">{t.common.demoNote}</p>
          <p className="mt-3 text-xs text-slate">{t.admin.joined}: {fmtDate(me.joined, locale)} · <span dir="ltr" className="font-mono">{me.id}</span></p>
          <ResetDemo />
        </Card>
      </div>
    </div>
  );
}

function ResetDemo() {
  const { t } = useI18n();
  const reset = useStore((s) => s.reset);
  const login = useStore((s) => s.login);
  const me = useSession();
  return (
    <Button
      variant="ghost"
      size="sm"
      className="mt-3 -ms-3"
      onClick={() => {
        const email = me?.email;
        reset();
        if (email) login(email);
        toast(t.common.resetDemo);
      }}
    >
      <Truck className="size-4 text-gold" />
      {t.common.resetDemo}
    </Button>
  );
}
