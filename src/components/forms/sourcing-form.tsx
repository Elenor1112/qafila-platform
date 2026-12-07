"use client";
import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Link as LinkIcon, FileText, Globe, ArrowRight, Check } from "lucide-react";
import { z } from "zod";
import { useI18n } from "@/i18n/provider";
import { useHydrated, useSession, useStore } from "@/lib/store";
import { Button, ButtonLink, Field } from "@/components/ui/primitives";
import { Honeypot, Segmented, SuccessCard } from "@/components/ui/form";
import { destinations } from "@/lib/data/reference";
import { tx } from "@/i18n/config";
import type { AccountType, DestKey } from "@/lib/types";

const STORES: Record<string, string> = { amazon: "Amazon", alibaba: "Alibaba", aliexpress: "AliExpress", noon: "Noon", ebay: "eBay", etsy: "Etsy", temu: "Temu", shein: "SHEIN", walmart: "Walmart", apple: "Apple", ikea: "IKEA", nike: "Nike" };

export function parseLink(raw: string) {
  try {
    const u = new URL(raw.trim());
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    const host = u.hostname.replace(/^www\./, "");
    const key = Object.keys(STORES).find((k) => host.includes(k));
    const store = key ? STORES[key] : host.split(".")[0].replace(/^\w/, (c) => c.toUpperCase());
    const seg = u.pathname.split("/").filter((s) => s && !/^(dp|p|product|item|itm|gp|products?)$/i.test(s) && !/^[A-Z0-9]{8,}$/.test(s) && !/^\d+(\.html)?$/.test(s));
    const title = (seg.sort((a, b) => b.length - a.length)[0] ?? "")
      .replace(/\.html?$/, "")
      .replace(/[-_+]+/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .slice(0, 80);
    return { host, store, title: title || store };
  } catch {
    return null;
  }
}

export function SourcingForm() {
  const { t, href, locale } = useI18n();
  const sp = useSearchParams();
  const hydrated = useHydrated();
  const me = useSession();
  const submit = useStore((s) => s.submitRequest);
  const [tab, setTab] = useState<"describe" | "link">(sp.get("tab") === "link" ? "link" : "describe");
  const [f, setF] = useState({ product: "", description: "", url: "", variant: "", qty: "1", target: "", dest: "SA" as DestKey, timeline: "", name: "", email: "", phone: "", account: "corporate" as AccountType, hp: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [done, setDone] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (hydrated && me) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setF((x) => ({ ...x, name: x.name || me.name, email: x.email || me.email, phone: x.phone || me.phone, account: me.type, dest: me.country }));
    }
  }, [hydrated, me]);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (tab === "link") setF((x) => ({ ...x, account: x.account === "corporate" && !me ? "individual" : x.account }));
  }, [tab, me]);

  const link = useMemo(() => (f.url ? parseLink(f.url) : null), [f.url]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: e.target.value }));

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (f.hp) return;
    const schema = z.object({
      product: tab === "describe" ? z.string().trim().min(3, t.common.minChars) : z.string(),
      description: tab === "describe" ? z.string().trim().min(10, t.common.minChars) : z.string(),
      url: tab === "link" ? z.string().refine((v) => !!parseLink(v), t.sourcing.linkInvalid) : z.string(),
      qty: z.string().refine((v) => +v > 0, t.common.required),
      name: z.string().trim().min(2, t.common.required),
      email: z.string().trim().email(t.common.invalidEmail),
    });
    const r = schema.safeParse(f);
    if (!r.success) {
      const errs: Record<string, string> = {};
      r.error.issues.forEach((i) => (errs[i.path[0] as string] = i.message));
      setErrors(errs);
      return;
    }
    setErrors({});
    setBusy(true);
    setTimeout(() => {
      const req = submit({
        kind: tab === "link" ? "link" : "sourcing",
        items: [{ name: tab === "link" ? link?.title ?? f.url : f.product, qty: +f.qty, unit: "piece", target: f.target ? +f.target : undefined, notes: f.variant || undefined }],
        url: tab === "link" ? f.url : undefined,
        description: tab === "describe" ? f.description : f.variant || undefined,
        mode: tab === "link" ? "express" : "sea",
        destination: f.dest,
        requiredBy: f.timeline || undefined,
        accountType: f.account,
        customerName: f.name,
      });
      setBusy(false);
      setDone(req.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 900);
  };

  if (done)
    return (
      <SuccessCard
        title={t.sourcing.successTitle}
        text={t.sourcing.successText}
        refId={done}
        actions={
          <>
            {me && <ButtonLink href={href("/account/requests")}>{t.sourcing.viewDashboard}</ButtonLink>}
            {!me && <ButtonLink href={href("/register")}>{t.nav.register}</ButtonLink>}
            <Button variant="outline" onClick={() => { setDone(null); setF((x) => ({ ...x, product: "", description: "", url: "", variant: "" })); }}>
              {t.sourcing.newRequest}
            </Button>
          </>
        }
      />
    );

  return (
    <form onSubmit={onSubmit} noValidate className="panel relative p-5 sm:p-9">
      <Honeypot value={f.hp} onChange={(v) => setF((x) => ({ ...x, hp: v }))} />
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "describe", label: <><FileText className="size-4" /> {t.sourcing.tabDescribe}</> },
          { value: "link", label: <><LinkIcon className="size-4" /> {t.sourcing.tabLink}</> },
        ]}
      />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.3 }} className="mt-8 grid gap-5 sm:grid-cols-2">
          {tab === "describe" ? (
            <>
              <Field label={t.sourcing.productName} error={errors.product} className="sm:col-span-2" htmlFor="sf-product">
                <input id="sf-product" className="field" value={f.product} onChange={set("product")} placeholder={t.sourcing.productNamePh} aria-invalid={!!errors.product} />
              </Field>
              <Field label={t.sourcing.description} error={errors.description} className="sm:col-span-2" htmlFor="sf-desc">
                <textarea id="sf-desc" className="field min-h-32 resize-y" value={f.description} onChange={set("description")} placeholder={t.sourcing.descriptionPh} aria-invalid={!!errors.description} />
              </Field>
            </>
          ) : (
            <>
              <Field label={t.sourcing.linkLabel} error={errors.url} hint={t.sourcing.linkHint} className="sm:col-span-2" htmlFor="sf-url">
                <div className="relative">
                  <Globe className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-slate" />
                  <input id="sf-url" type="url" inputMode="url" dir="ltr" className="field ps-11" value={f.url} onChange={set("url")} placeholder={t.sourcing.linkPh} aria-invalid={!!errors.url} />
                </div>
              </Field>
              <AnimatePresence>
                {link && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden sm:col-span-2">
                    <div className="flex items-center gap-4 rounded-2xl border border-gold/25 bg-gold/[0.06] p-4">
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-gold-light to-gold-deep font-display text-xl text-ink">{link.store.charAt(0)}</span>
                      <div className="min-w-0 flex-1">
                        <p className="flex items-center gap-1.5 text-xs font-semibold text-success"><Check className="size-3.5" />{t.sourcing.linkDetected} · {link.store}</p>
                        <p className="mt-1 truncate font-medium" dir="auto">{link.title}</p>
                        <p className="truncate font-mono text-[11px] text-slate" dir="ltr">{link.host}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <Field label={t.sourcing.variant} className="sm:col-span-2" htmlFor="sf-variant">
                <input id="sf-variant" className="field" value={f.variant} onChange={set("variant")} />
              </Field>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <Field label={t.common.quantity} error={errors.qty} htmlFor="sf-qty">
          <input id="sf-qty" type="number" min={1} inputMode="numeric" className="field" value={f.qty} onChange={set("qty")} />
        </Field>
        <Field label={t.sourcing.targetPrice} hint={t.common.optional} htmlFor="sf-target">
          <input id="sf-target" type="number" min={0} inputMode="decimal" className="field" value={f.target} onChange={set("target")} />
        </Field>
        <Field label={t.sourcing.destination} htmlFor="sf-dest">
          <select id="sf-dest" className="field" value={f.dest} onChange={set("dest")}>
            {destinations.map((d) => (
              <option key={d.key} value={d.key}>{tx(d.name, locale)}</option>
            ))}
          </select>
        </Field>
        <Field label={t.sourcing.timeline} hint={t.common.optional} htmlFor="sf-time">
          <input id="sf-time" type="date" className="field" value={f.timeline} onChange={set("timeline")} />
        </Field>
      </div>

      <div className="gold-rule my-8" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label={t.sourcing.accountType} className="sm:col-span-2">
          <Segmented value={f.account} onChange={(v) => setF((x) => ({ ...x, account: v }))} options={[{ value: "individual", label: t.common.individual }, { value: "corporate", label: t.common.corporate }]} />
        </Field>
        <Field label={t.common.name} error={errors.name} htmlFor="sf-name">
          <input id="sf-name" className="field" autoComplete="name" value={f.name} onChange={set("name")} aria-invalid={!!errors.name} />
        </Field>
        <Field label={t.common.email} error={errors.email} htmlFor="sf-email">
          <input id="sf-email" type="email" autoComplete="email" dir="ltr" className="field" value={f.email} onChange={set("email")} aria-invalid={!!errors.email} />
        </Field>
        <Field label={t.common.phone} hint={t.common.optional} className="sm:col-span-2" htmlFor="sf-phone">
          <input id="sf-phone" type="tel" autoComplete="tel" dir="ltr" className="field" value={f.phone} onChange={set("phone")} />
        </Field>
      </div>
      <Button type="submit" size="lg" className="mt-8 w-full" disabled={busy}>
        {busy ? t.common.loading : t.sourcing.submit}
        {!busy && <ArrowRight className="size-4 rtl:-scale-x-100" />}
      </Button>
    </form>
  );
}
