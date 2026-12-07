"use client";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CreditCard, Landmark, Lock, ShieldCheck } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore } from "@/lib/store";
import { Dialog } from "@/components/ui/overlay";
import { Badge, Button, Field } from "@/components/ui/primitives";
import { Segmented, SuccessCard } from "@/components/ui/form";
import { fmtMoney } from "@/i18n/config";
import { brand } from "@/config/brand";
import type { Order } from "@/lib/types";

export function PaymentDialog({ order, open, onClose }: { order: Order; open: boolean; onClose: () => void }) {
  const { t, locale } = useI18n();
  const pay = useStore((s) => s.pay);
  const [method, setMethod] = useState<"card" | "bank">("card");
  const [stage, setStage] = useState<"form" | "processing" | "done">("form");
  const balance = +(order.total - order.paid).toFixed(2);
  const amount = order.paid === 0 ? +(order.total / 2).toFixed(2) : balance;

  const close = () => {
    onClose();
    setTimeout(() => setStage("form"), 300);
  };
  const submit = () => {
    setStage("processing");
    setTimeout(() => {
      pay(order.id, amount, method);
      setStage("done");
    }, 1600);
  };

  return (
    <Dialog open={open} onClose={close} title={<span className="flex items-center gap-2"><Lock className="size-4 text-gold" />{t.account.pay.title}</span>}>
      <AnimatePresence mode="wait">
        {stage === "done" ? (
          <motion.div key="done" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <SuccessCard title={t.account.pay.success} text={t.account.pay.successText} refId={fmtMoney(amount, locale, "USD", 2)} actions={<Button onClick={close}>{t.account.pay.done}</Button>} />
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Badge tone="warning" className="mb-5">{t.account.pay.demoBadge}</Badge>
            <div className="flex items-end justify-between rounded-2xl border border-gold/20 bg-gold/[0.06] p-5">
              <div>
                <p className="text-xs text-mist">{order.paid === 0 ? t.account.order.payDeposit : t.account.order.payBalance} · <span dir="ltr">{order.id}</span></p>
                <p className="mt-1 font-display text-4xl text-gold-light tabular-nums">{fmtMoney(amount, locale, "USD", 2)}</p>
              </div>
              <p className="text-end text-xs text-slate">{t.common.total}<br /><span className="tabular-nums text-ivory/80">{fmtMoney(order.total, locale, "USD", 2)}</span></p>
            </div>
            <Field label={t.account.pay.method} className="mt-6">
              <Segmented value={method} onChange={setMethod} options={[{ value: "card", label: <><CreditCard className="size-4" />{t.account.pay.card}</> }, { value: "bank", label: <><Landmark className="size-4" />{t.account.pay.bank}</> }]} />
            </Field>
            {method === "card" ? (
              <div className="mt-5 space-y-4">
                <div className="relative overflow-hidden rounded-2xl border border-gold/25 bg-gradient-to-br from-navy-700 via-navy-800 to-navy-950 p-5">
                  <div className="absolute -end-10 -top-10 size-40 rounded-full bg-gold/10" />
                  <div className="flex items-center justify-between">
                    <span className="h-7 w-10 rounded-md bg-gradient-to-br from-gold-light to-gold-deep" />
                    <span className="font-display text-sm tracking-[0.3em] text-gold-light">{brand.name}</span>
                  </div>
                  <p className="mt-6 font-mono text-lg tracking-[0.2em]" dir="ltr">4242 4242 4242 4242</p>
                  <div className="mt-3 flex justify-between text-[11px] text-mist" dir="ltr"><span>DEMO CARDHOLDER</span><span>12/30</span></div>
                </div>
                <div className="grid grid-cols-3 gap-3" dir="ltr">
                  <Field label={t.account.pay.cardNumber} className="col-span-3"><input className="field font-mono" value="4242 4242 4242 4242" readOnly /></Field>
                  <Field label={t.account.pay.expiry}><input className="field font-mono" value="12 / 30" readOnly /></Field>
                  <Field label={t.account.pay.cvc}><input className="field font-mono" value="•••" readOnly /></Field>
                  <Field label={t.account.pay.holder}><input className="field" value="Demo" readOnly /></Field>
                </div>
                <p className="text-xs text-slate">{t.account.pay.testCard}</p>
              </div>
            ) : (
              <div className="mt-5 space-y-3">
                <p className="text-sm text-mist">{t.account.pay.bankText}</p>
                <dl className="divide-y divide-ivory/8 rounded-2xl border border-ivory/10 text-sm">
                  {[
                    [t.account.pay.beneficiary, brand.legalName.en],
                    [t.account.pay.bankName, "Demo National Bank"],
                    [t.account.pay.iban, "SA00 0000 0000 0000 0000 0000"],
                    [t.common.reference, order.id],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-4 px-4 py-3">
                      <dt className="text-mist">{k}</dt>
                      <dd className="font-mono text-xs" dir="ltr">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            <Button size="lg" className="mt-7 w-full" onClick={submit} disabled={stage === "processing"}>
              {stage === "processing" ? (
                <>
                  <motion.span className="size-4 rounded-full border-2 border-ink/30 border-t-ink" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} />
                  {t.account.pay.processing}
                </>
              ) : method === "card" ? (
                `${t.account.pay.payAmount} ${fmtMoney(amount, locale, "USD", 2)}`
              ) : (
                t.account.pay.confirmTransfer
              )}
            </Button>
            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-slate"><ShieldCheck className="size-3.5 text-success" />PCI-DSS · 3-D Secure · 256-bit TLS</p>
          </motion.div>
        )}
      </AnimatePresence>
    </Dialog>
  );
}
