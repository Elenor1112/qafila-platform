"use client";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { Ship, Plane, Truck, Package, ArrowRight, Info } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { calcLanded, modeAvailable } from "@/lib/cost";
import { categories, destinations, origins, originMap, destMap } from "@/lib/data/reference";
import { fmtMoney, fmtNum, tx } from "@/i18n/config";
import type { AccountType, CategoryKey, DestKey, Mode, OriginKey } from "@/lib/types";
import { Field, ButtonLink } from "@/components/ui/primitives";
import { Segmented, Toggle } from "@/components/ui/form";
import { AnimatedMoney, LINE_COLORS } from "@/components/home/sections";
import { cn } from "@/lib/cn";

function Donut({ lines, total }: { lines: { key: string; amount: number }[]; total: number }) {
  const R = 70;
  const C = 2 * Math.PI * R;
  const starts = lines.reduce<number[]>((a, l, i) => [...a, (a[i - 1] ?? 0) + (i ? (total ? lines[i - 1].amount / total : 0) : 0)], []);
  return (
    <svg viewBox="0 0 180 180" className="size-full -rotate-90">
      <circle cx="90" cy="90" r={R} fill="none" stroke="rgba(243,238,227,0.06)" strokeWidth="16" />
      {lines.map((l, i) => {
        const frac = total ? l.amount / total : 0;
        const dash = Math.max(0, frac * C - 2);
        const off = -starts[i] * C;
        return (
          <motion.circle
            key={l.key}
            cx="90"
            cy="90"
            r={R}
            fill="none"
            stroke={LINE_COLORS[l.key]}
            strokeWidth="16"
            initial={false}
            animate={{ strokeDasharray: `${dash} ${C}`, strokeDashoffset: off }}
            transition={{ type: "spring", stiffness: 90, damping: 20 }}
          />
        );
      })}
    </svg>
  );
}

export function Calculator() {
  const { t, href, locale } = useI18n();
  const sp = useSearchParams();
  const [s, setS] = useState({
    goods: +(sp.get("goods") ?? 25000),
    kg: +(sp.get("kg") ?? 1800),
    cbm: +(sp.get("cbm") ?? 9),
    origin: (sp.get("origin") ?? "CN") as OriginKey,
    dest: "SA" as DestKey,
    mode: "sea" as Mode,
    cat: (sp.get("cat") ?? "electronics") as CategoryKey,
    insurance: true,
    account: "corporate" as AccountType,
  });
  const res = useMemo(
    () => calcLanded({ goods: s.goods, weightKg: s.kg, cbm: s.cbm, origin: s.origin, destination: s.dest, mode: s.mode, category: s.cat, insurance: s.insurance, account: s.account }),
    [s],
  );
  const num = (k: "goods" | "kg" | "cbm") => (e: React.ChangeEvent<HTMLInputElement>) => setS((x) => ({ ...x, [k]: Math.max(0, +e.target.value) }));
  const modes: { v: Mode; icon: typeof Ship; l: string }[] = [
    { v: "sea", icon: Ship, l: t.common.sea },
    { v: "air", icon: Plane, l: t.common.air },
    { v: "land", icon: Truck, l: t.common.land },
    { v: "express", icon: Package, l: t.common.express },
  ];
  const lines = res.lines.filter((l) => l.amount > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="panel p-5 sm:p-8 lg:col-span-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label={t.calc.goodsValue} className="sm:col-span-2">
            <div className="flex items-center gap-4">
              <input type="number" inputMode="decimal" min={0} className="field max-w-44" value={s.goods} onChange={num("goods")} />
              <input type="range" min={500} max={500000} step={500} value={s.goods} onChange={num("goods")} className="w-full accent-[#c9a45c]" style={{ touchAction: "pan-y" }} aria-label={t.calc.goodsValue} />
            </div>
          </Field>
          <Field label={t.calc.weight}>
            <input type="number" inputMode="decimal" min={0} className="field" value={s.kg} onChange={num("kg")} />
          </Field>
          <Field label={t.calc.volume}>
            <input type="number" inputMode="decimal" min={0} step={0.1} className="field" value={s.cbm} onChange={num("cbm")} />
          </Field>
          <Field label={t.calc.origin}>
            <select
              className="field"
              value={s.origin}
              onChange={(e) => {
                const o = e.target.value as OriginKey;
                setS((x) => ({ ...x, origin: o, mode: modeAvailable(o, x.mode) ? x.mode : "sea" }));
              }}
            >
              {origins.map((o) => (
                <option key={o.key} value={o.key}>{tx(o.name, locale)} — {tx(o.port, locale)}</option>
              ))}
            </select>
          </Field>
          <Field label={t.calc.destination}>
            <select className="field" value={s.dest} onChange={(e) => setS((x) => ({ ...x, dest: e.target.value as DestKey }))}>
              {destinations.map((d) => (
                <option key={d.key} value={d.key}>{tx(d.name, locale)} — {tx(d.port, locale)}</option>
              ))}
            </select>
          </Field>
          <Field label={t.calc.mode} className="sm:col-span-2">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {modes.map((m) => {
                const ok = modeAvailable(s.origin, m.v);
                return (
                  <button
                    key={m.v}
                    type="button"
                    disabled={!ok}
                    onClick={() => setS((x) => ({ ...x, mode: m.v }))}
                    className={cn(
                      "flex min-h-14 flex-col items-center justify-center gap-1 rounded-2xl border text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-30",
                      s.mode === m.v ? "border-gold bg-gold/10 text-gold-light" : "border-ivory/10 text-mist hover:border-gold/40",
                    )}
                  >
                    <m.icon className="size-4" />
                    {m.l}
                  </button>
                );
              })}
            </div>
          </Field>
          <Field label={t.calc.category} className="sm:col-span-2">
            <select className="field" value={s.cat} onChange={(e) => setS((x) => ({ ...x, cat: e.target.value as CategoryKey }))}>
              {categories.map((c) => (
                <option key={c.key} value={c.key}>{tx(c.name, locale)} — {Math.round(c.duty * 100)}%</option>
              ))}
            </select>
          </Field>
          <Field label={t.calc.accountType}>
            <Segmented value={s.account} onChange={(v) => setS((x) => ({ ...x, account: v }))} options={[{ value: "individual", label: t.common.individual }, { value: "corporate", label: t.common.corporate }]} />
          </Field>
          <div className="flex items-end">
            <div className="w-full rounded-2xl border border-ivory/10 px-4">
              <Toggle checked={s.insurance} onChange={(v) => setS((x) => ({ ...x, insurance: v }))} label={t.calc.insurance} />
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="panel relative overflow-hidden p-5 sm:p-8 lg:sticky lg:top-28">
          <div className="radial-glow pointer-events-none absolute inset-0" />
          <div className="relative">
            <p className="eyebrow">{t.calc.landed}</p>
            <div className="mt-6 flex items-center gap-6">
              <div className="relative size-36 shrink-0 sm:size-40">
                <Donut lines={lines} total={res.total} />
                <div className="absolute inset-0 grid place-items-center text-center">
                  <span className="text-[10px] uppercase tracking-widest text-slate">{t.common.total}</span>
                </div>
              </div>
              <div className="min-w-0">
                <p className="font-display text-4xl leading-none text-gold-light sm:text-5xl">
                  <AnimatedMoney value={res.total} />
                </p>
                <p className="mt-3 text-xs text-mist">
                  {tx(originMap[s.origin].port, locale)} → {tx(destMap[s.dest].port, locale)}
                </p>
                <p className="mt-1 text-xs text-mist">
                  {t.calc.transit}: <span className="text-ivory">{res.transit ? `${res.transit[0]}–${res.transit[1]} ${t.common.days}` : "—"}</span>
                </p>
                <p className="mt-1 text-xs text-mist">
                  {t.calc.chargeable}: <span className="text-ivory tabular-nums">{fmtNum(res.chargeableKg, locale)} {t.common.kg}</span>
                </p>
              </div>
            </div>
            <ul className="mt-8 divide-y divide-ivory/6 border-y border-ivory/6">
              {res.lines.map((l) => (
                <li key={l.key} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="flex min-w-0 items-center gap-2.5 text-ivory/85">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: LINE_COLORS[l.key] }} />
                    {t.calc.lines[l.key]}
                    {l.key === "duty" && <span className="text-xs text-slate">({Math.round(res.dutyRate * 100)}%)</span>}
                    {l.key === "vat" && <span className="text-xs text-slate">({Math.round(res.vatRate * 100)}%)</span>}
                  </span>
                  <span className="flex shrink-0 items-baseline gap-3 tabular-nums">
                    <span className="hidden text-xs text-slate sm:inline">{res.total ? ((l.amount / res.total) * 100).toFixed(1) : 0}%</span>
                    <span>{fmtMoney(l.amount, locale, "USD", 0)}</span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex gap-2 text-xs leading-relaxed text-slate">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {t.calc.disclaimer}
            </p>
            <ButtonLink href={href("/rfq")} className="mt-6 w-full">
              {t.calc.quoteThis}
              <ArrowRight className="size-4 rtl:-scale-x-100" />
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
