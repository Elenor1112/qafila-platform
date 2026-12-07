"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Plus, Trash2, Ship, Plane, Truck, Package } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useHydrated, useSession, useStore } from "@/lib/store";
import { Button, ButtonLink, Field } from "@/components/ui/primitives";
import { Honeypot, Segmented, SuccessCard, Toggle, emailOk } from "@/components/ui/form";
import { destinations, destMap } from "@/lib/data/reference";
import { UNIT_KEYS, unitLabel } from "@/lib/data/products";
import { fmtNum, tx } from "@/i18n/config";
import type { AccountType, DestKey, Incoterm, Mode, RequestItem } from "@/lib/types";
import { cn } from "@/lib/cn";

export function RfqWizard() {
  const { t, href, locale, dir } = useI18n();
  const sp = useSearchParams();
  const hydrated = useHydrated();
  const me = useSession();
  const products = useStore((s) => s.products);
  const cart = useStore((s) => s.rfqCart);
  const clearCart = useStore((s) => s.clearCart);
  const submit = useStore((s) => s.submitRequest);

  const [step, setStep] = useState(0);
  const [dirn, setDirn] = useState(1);
  const [items, setItems] = useState<RequestItem[]>([{ name: "", qty: 1, unit: "piece" }]);
  const [prefilled, setPrefilled] = useState(false);
  const [ship, setShip] = useState({ incoterm: "DDP" as Incoterm, mode: "sea" as Mode, dest: "SA" as DestKey, city: "", requiredBy: "", inspection: true });
  const [c, setC] = useState({ name: "", company: "", email: "", phone: "", account: "corporate" as AccountType, hp: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);

  // prefill from ?product= and the RFQ cart
  useEffect(() => {
    if (!hydrated || prefilled) return;
    const slug = sp.get("product");
    const fromCart = cart.map((ci) => products.find((p) => p.id === ci.productId)).filter(Boolean);
    const fromSlug = slug ? products.find((p) => p.slug === slug) : undefined;
    const list = [...(fromSlug ? [fromSlug] : []), ...fromCart.filter((p) => p!.id !== fromSlug?.id)];
    if (list.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(list.map((p) => ({ name: tx(p!.name, locale), productId: p!.id, qty: p!.moq, unit: tx(p!.unit, "en") })));
    }
    if (me) setC((x) => ({ ...x, name: me.name, company: me.company ?? "", email: me.email, phone: me.phone, account: me.type }));
    if (me) setShip((s) => ({ ...s, dest: me.country, city: me.city }));
    setPrefilled(true);
  }, [hydrated, prefilled, sp, cart, products, locale, me]);

  const go = (n: number) => {
    setDirn(n > step ? 1 : -1);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (step === 0) items.forEach((it, i) => {
      if (it.name.trim().length < 2) e[`name${i}`] = t.common.required;
      if (!(it.qty > 0)) e[`qty${i}`] = t.common.required;
    });
    if (step === 1 && !ship.city.trim()) e.city = t.common.required;
    if (step === 2) {
      if (c.name.trim().length < 2) e.name = t.common.required;
      if (!emailOk(c.email)) e.email = t.common.invalidEmail;
      if (c.account === "corporate" && !c.company.trim()) e.company = t.common.required;
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = () => {
    if (c.hp) return;
    const req = submit({ kind: "rfq", items, incoterm: ship.incoterm, mode: ship.mode, destination: ship.dest, city: ship.city, requiredBy: ship.requiredBy || undefined, inspection: ship.inspection, accountType: c.account, customerName: c.name });
    clearCart();
    setDone(req.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (done)
    return (
      <SuccessCard
        title={t.rfq.successTitle}
        text={t.rfq.successText}
        refId={done}
        actions={me ? <ButtonLink href={href("/account/requests")}>{t.sourcing.viewDashboard}</ButtonLink> : <ButtonLink href={href("/register")}>{t.nav.register}</ButtonLink>}
      />
    );

  const modes: { v: Mode; icon: typeof Ship; l: string }[] = [
    { v: "sea", icon: Ship, l: t.common.sea },
    { v: "air", icon: Plane, l: t.common.air },
    { v: "land", icon: Truck, l: t.common.land },
    { v: "express", icon: Package, l: t.common.express },
  ];
  const sign = dir === "rtl" ? -1 : 1;

  return (
    <div className="panel relative overflow-hidden p-5 sm:p-9">
      {/* stepper */}
      <ol className="grid grid-cols-4 gap-2">
        {t.rfq.steps.map((s, i) => (
          <li key={s}>
            <button type="button" disabled={i > step} onClick={() => i < step && go(i)} className="flex w-full flex-col items-start gap-2 text-start disabled:cursor-default">
              <span className="relative h-1 w-full overflow-hidden rounded-full bg-ivory/10">
                <motion.span className="absolute inset-y-0 start-0 bg-gold" initial={false} animate={{ width: i <= step ? "100%" : "0%" }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
              </span>
              <span className={cn("text-[11px] font-semibold sm:text-xs", i <= step ? "text-ivory" : "text-slate")}>
                <span className="text-gold">{String(i + 1).padStart(2, "0")}</span> <span className="hidden sm:inline">{s}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
      <h2 className="mt-8 font-display text-3xl">{t.rfq.steps[step]}</h2>

      <Honeypot value={c.hp} onChange={(v) => setC((x) => ({ ...x, hp: v }))} />
      <AnimatePresence mode="wait" initial={false} custom={dirn}>
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 * dirn * sign }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 * dirn * sign }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6"
        >
          {step === 0 && (
            <div className="space-y-4">
              {items.map((it, i) => (
                <div key={i} className="rounded-2xl border border-ivory/8 bg-navy-950/50 p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-gold">#{i + 1} {it.productId && <span className="ms-2 rounded-full bg-gold/10 px-2 py-0.5 text-[10px] text-gold-light">{t.rfq.fromCatalog}</span>}</span>
                    {items.length > 1 && (
                      <button type="button" onClick={() => setItems((x) => x.filter((_, k) => k !== i))} className="grid size-10 place-items-center rounded-full text-slate hover:bg-danger/10 hover:text-danger" aria-label={t.common.remove}>
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-3 grid gap-4 sm:grid-cols-6">
                    <Field label={t.rfq.itemName} error={errors[`name${i}`]} className="sm:col-span-6">
                      <input className="field" value={it.name} placeholder={t.rfq.itemNamePh} onChange={(e) => setItems((x) => x.map((y, k) => (k === i ? { ...y, name: e.target.value, productId: undefined } : y)))} aria-invalid={!!errors[`name${i}`]} />
                    </Field>
                    <Field label={t.common.quantity} error={errors[`qty${i}`]} className="sm:col-span-2">
                      <input type="number" min={1} inputMode="numeric" className="field" value={it.qty} onChange={(e) => setItems((x) => x.map((y, k) => (k === i ? { ...y, qty: +e.target.value } : y)))} />
                    </Field>
                    <Field label={t.common.unit} className="sm:col-span-2">
                      <select className="field" value={it.unit} onChange={(e) => setItems((x) => x.map((y, k) => (k === i ? { ...y, unit: e.target.value } : y)))}>
                        {UNIT_KEYS.map((u) => (
                          <option key={u} value={u}>{unitLabel(u, locale)}</option>
                        ))}
                      </select>
                    </Field>
                    <Field label={`${t.rfq.targetPrice} (USD)`} hint={t.common.optional} className="sm:col-span-2">
                      <input type="number" min={0} inputMode="decimal" className="field" value={it.target ?? ""} onChange={(e) => setItems((x) => x.map((y, k) => (k === i ? { ...y, target: e.target.value ? +e.target.value : undefined } : y)))} />
                    </Field>
                    <Field label={t.common.notes} hint={t.common.optional} className="sm:col-span-6">
                      <input className="field" value={it.notes ?? ""} onChange={(e) => setItems((x) => x.map((y, k) => (k === i ? { ...y, notes: e.target.value } : y)))} />
                    </Field>
                  </div>
                </div>
              ))}
              <Button type="button" variant="outline" onClick={() => setItems((x) => [...x, { name: "", qty: 1, unit: "piece" }])} className="w-full">
                <Plus className="size-4" />
                {t.rfq.addItem}
              </Button>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-6">
              <Field label={t.rfq.incoterm}>
                <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {(Object.keys(t.rfq.incoterms) as Incoterm[]).map((k) => (
                    <button key={k} type="button" onClick={() => setShip((s) => ({ ...s, incoterm: k }))} className={cn("rounded-2xl border p-4 text-start transition", ship.incoterm === k ? "border-gold bg-gold/10" : "border-ivory/10 hover:border-gold/40")}>
                      <span className="font-display text-2xl text-gold-light">{k}</span>
                      <span className="mt-1 block text-[11px] leading-snug text-mist">{t.rfq.incoterms[k].split("—")[1]?.trim()}</span>
                    </button>
                  ))}
                </div>
              </Field>
              <Field label={t.rfq.mode}>
                <Segmented value={ship.mode} onChange={(v) => setShip((s) => ({ ...s, mode: v }))} options={modes.map((m) => ({ value: m.v, label: <><m.icon className="size-4" /><span className="hidden sm:inline">{m.l}</span></> }))} />
              </Field>
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label={t.rfq.destinationCountry}>
                  <select className="field" value={ship.dest} onChange={(e) => setShip((s) => ({ ...s, dest: e.target.value as DestKey }))}>
                    {destinations.map((d) => (
                      <option key={d.key} value={d.key}>{tx(d.name, locale)}</option>
                    ))}
                  </select>
                </Field>
                <Field label={t.rfq.destinationCity} error={errors.city}>
                  <input className="field" value={ship.city} onChange={(e) => setShip((s) => ({ ...s, city: e.target.value }))} aria-invalid={!!errors.city} />
                </Field>
                <Field label={t.rfq.requiredBy} hint={t.common.optional}>
                  <input type="date" className="field" value={ship.requiredBy} onChange={(e) => setShip((s) => ({ ...s, requiredBy: e.target.value }))} />
                </Field>
                <div className="flex items-end">
                  <div className="w-full rounded-2xl border border-ivory/10 px-4">
                    <Toggle checked={ship.inspection} onChange={(v) => setShip((s) => ({ ...s, inspection: v }))} label={t.rfq.inspection} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t.auth.accountType} className="sm:col-span-2">
                <Segmented value={c.account} onChange={(v) => setC((x) => ({ ...x, account: v }))} options={[{ value: "individual", label: t.common.individual }, { value: "corporate", label: t.common.corporate }]} />
              </Field>
              <Field label={t.common.name} error={errors.name}>
                <input className="field" autoComplete="name" value={c.name} onChange={(e) => setC((x) => ({ ...x, name: e.target.value }))} aria-invalid={!!errors.name} />
              </Field>
              {c.account === "corporate" && (
                <Field label={t.common.company} error={errors.company}>
                  <input className="field" autoComplete="organization" value={c.company} onChange={(e) => setC((x) => ({ ...x, company: e.target.value }))} aria-invalid={!!errors.company} />
                </Field>
              )}
              <Field label={t.common.email} error={errors.email}>
                <input type="email" dir="ltr" autoComplete="email" className="field" value={c.email} onChange={(e) => setC((x) => ({ ...x, email: e.target.value }))} aria-invalid={!!errors.email} />
              </Field>
              <Field label={t.common.phone} hint={t.common.optional}>
                <input type="tel" dir="ltr" autoComplete="tel" className="field" value={c.phone} onChange={(e) => setC((x) => ({ ...x, phone: e.target.value }))} />
              </Field>
              {!me && <p className="text-xs text-slate sm:col-span-2">{t.rfq.loginHint}</p>}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="overflow-hidden rounded-2xl border border-ivory/8">
                <table className="w-full text-sm">
                  <thead className="bg-navy-950/70 text-xs text-mist">
                    <tr>
                      <th className="px-4 py-3 text-start font-medium">{t.common.product}</th>
                      <th className="px-4 py-3 text-end font-medium">{t.common.quantity}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((it, i) => (
                      <tr key={i} className="border-t border-ivory/6">
                        <td className="px-4 py-3">{it.name}{it.notes && <span className="block text-xs text-slate">{it.notes}</span>}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-end tabular-nums">{fmtNum(it.qty, locale)} {unitLabel(it.unit, locale)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <dl className="grid gap-3 sm:grid-cols-2">
                {[
                  [t.rfq.incoterm, t.rfq.incoterms[ship.incoterm]],
                  [t.rfq.mode, t.common[ship.mode]],
                  [t.rfq.destinationCity, `${ship.city}, ${tx(destMap[ship.dest].name, locale)}`],
                  [t.rfq.requiredBy, ship.requiredBy || "—"],
                  [t.common.name, `${c.name}${c.company ? ` · ${c.company}` : ""}`],
                  [t.common.email, c.email],
                ].map(([k, v]) => (
                  <div key={k} className="panel-solid p-4">
                    <dt className="text-xs text-slate">{k}</dt>
                    <dd className="mt-1 text-sm font-medium" dir="auto">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-10 flex items-center justify-between gap-3 border-t border-ivory/8 pt-6">
        {step > 0 ? (
          <Button type="button" variant="ghost" onClick={() => go(step - 1)}>
            <ArrowLeft className="size-4 rtl:-scale-x-100" />
            {t.common.back}
          </Button>
        ) : (
          <span />
        )}
        {step < 3 ? (
          <Button type="button" onClick={() => validate() && go(step + 1)}>
            {t.common.next}
            <ArrowRight className="size-4 rtl:-scale-x-100" />
          </Button>
        ) : (
          <Button type="button" onClick={onSubmit}>
            {t.rfq.submit}
            <ArrowRight className="size-4 rtl:-scale-x-100" />
          </Button>
        )}
      </div>
    </div>
  );
}
