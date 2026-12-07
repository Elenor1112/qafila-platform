"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { motion } from "motion/react";
import { Check, Eye, EyeOff, Lock, LayoutDashboard, ShieldCheck, User, Building } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore } from "@/lib/store";
import { Button, Field, Rich } from "@/components/ui/primitives";
import { emailOk } from "@/components/ui/form";
import { toast } from "@/components/ui/overlay";
import { DEMO_ADMIN_EMAIL, DEMO_CLIENT_EMAIL } from "@/lib/data/seed";
import { destinations, IMAGES } from "@/lib/data/reference";
import { tx } from "@/i18n/config";
import type { AccountType, DestKey } from "@/lib/types";
import { cn } from "@/lib/cn";

function AuthShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="grid min-h-[100svh] pt-[calc(72px+env(safe-area-inset-top))] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <Image src={IMAGES.portAerial} alt="" fill priority sizes="50vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/70 to-ink/30" />
        <div className="absolute inset-x-0 bottom-0 p-14">
          <h2 className="display text-5xl"><Rich text={t.auth.sideTitle} /></h2>
          <ul className="mt-8 space-y-3">
            {t.auth.sidePoints.map((p) => (
              <li key={p} className="flex items-center gap-3 text-ivory/85"><span className="grid size-6 place-items-center rounded-full bg-gold/20 text-gold"><Check className="size-3.5" /></span>{p}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="relative flex items-center justify-center px-5 py-12 sm:px-10">
        <div className="radial-glow pointer-events-none absolute inset-0" />
        <motion.div className="relative w-full max-w-md" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
          {children}
        </motion.div>
      </div>
    </div>
  );
}

function Password({ value, onChange, error, label, autoComplete }: { value: string; onChange: (v: string) => void; error?: string; label: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <Field label={label} error={error} htmlFor="pw">
      <div className="relative">
        <Lock className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-slate" />
        <input id="pw" type={show ? "text" : "password"} autoComplete={autoComplete} className="field ps-11 pe-12" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} dir="ltr" />
        <button type="button" onClick={() => setShow((s) => !s)} className="absolute end-1 top-1/2 grid size-11 -translate-y-1/2 place-items-center text-slate hover:text-ivory" aria-label="Toggle password">
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </Field>
  );
}

export function LoginForm() {
  const { t, href } = useI18n();
  const router = useRouter();
  const login = useStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const go = (em: string) => {
    setBusy(true);
    setTimeout(() => {
      const u = login(em);
      toast(`${t.account.hello} ${u.name.split(" ")[0]}`);
      router.push(href(u.role === "admin" ? "/admin" : "/account"));
    }, 700);
  };
  return (
    <AuthShell>
      <h1 className="display text-5xl"><Rich text={t.auth.loginTitle} /></h1>
      <p className="mt-4 text-mist">{t.auth.loginSub}</p>
      <form
        noValidate
        className="mt-10 space-y-5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!emailOk(email) || pw.length < 1) return setErr(t.auth.invalidLogin);
          setErr("");
          go(email);
        }}
      >
        <Field label={t.common.email} htmlFor="email">
          <div className="relative">
            <User className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-slate" />
            <input id="email" type="email" autoComplete="email" dir="ltr" className="field ps-11" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!err} />
          </div>
        </Field>
        <Password label={t.auth.password} value={pw} onChange={setPw} autoComplete="current-password" />
        {err && <p className="text-sm text-danger">{err}</p>}
        <div className="flex items-center justify-between text-sm">
          <label className="flex min-h-11 items-center gap-2 text-mist"><input type="checkbox" defaultChecked className="size-4 accent-[#c9a45c]" />{t.auth.remember}</label>
          <button type="button" className="min-h-11 text-gold-light hover:underline" onClick={() => toast(t.common.demoNote, "info")}>{t.auth.forgot}</button>
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? t.auth.signingIn : t.auth.signIn}</Button>
      </form>

      <div className="mt-10 rounded-2xl border border-gold/20 bg-gold/[0.05] p-5">
        <p className="eyebrow">{t.auth.demoTitle}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[
            { em: DEMO_CLIENT_EMAIL, label: t.auth.demoClient, I: LayoutDashboard },
            { em: DEMO_ADMIN_EMAIL, label: t.auth.demoAdmin, I: ShieldCheck },
          ].map((d) => (
            <button key={d.em} type="button" disabled={busy} onClick={() => { setEmail(d.em); setPw("demo1234"); go(d.em); }} className="flex min-h-14 items-center gap-3 rounded-xl border border-ivory/10 bg-navy-950/60 px-4 text-start transition hover:border-gold/50">
              <d.I className="size-5 shrink-0 text-gold" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold">{d.label}</span>
                <span className="block truncate font-mono text-[11px] text-slate" dir="ltr">{d.em}</span>
              </span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-slate">{t.auth.demoHint}</p>
      </div>
      <p className="mt-8 text-center text-sm text-mist">
        {t.auth.noAccount} <Link href={href("/register")} className="font-semibold text-gold-light hover:underline">{t.auth.createAccount}</Link>
      </p>
    </AuthShell>
  );
}

export function RegisterForm() {
  const { t, href, locale } = useI18n();
  const router = useRouter();
  const register = useStore((s) => s.register);
  const users = useStore((s) => s.users);
  const [type, setType] = useState<AccountType>("corporate");
  const [f, setF] = useState({ name: "", company: "", cr: "", vat: "", email: "", phone: "", country: "SA" as DestKey, city: "", pw: "", agree: false });
  const [e, setE] = useState<Record<string, string>>({});
  const set = (k: keyof typeof f) => (ev: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: ev.target.value }));
  const strength = Math.min(4, [/.{8,}/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(f.pw)).length);
  return (
    <AuthShell>
      <h1 className="display text-5xl"><Rich text={t.auth.registerTitle} /></h1>
      <p className="mt-4 text-mist">{t.auth.registerSub}</p>
      <form
        noValidate
        className="mt-10 space-y-5"
        onSubmit={(ev) => {
          ev.preventDefault();
          const errs: Record<string, string> = {};
          if (f.name.trim().length < 2) errs.name = t.common.required;
          if (!emailOk(f.email)) errs.email = t.common.invalidEmail;
          else if (users.some((u) => u.email.toLowerCase() === f.email.toLowerCase())) errs.email = locale === "ar" ? "هذا البريد مسجّل بالفعل" : "This email is already registered";
          if (type === "corporate" && !f.company.trim()) errs.company = t.common.required;
          if (!f.city.trim()) errs.city = t.common.required;
          if (f.pw.length < 8) errs.pw = t.auth.passwordHint;
          if (!f.agree) errs.agree = t.common.required;
          setE(errs);
          if (Object.keys(errs).length) return;
          const u = register({ name: f.name.trim(), email: f.email.trim().toLowerCase(), phone: f.phone, type, company: type === "corporate" ? f.company : undefined, cr: f.cr || undefined, vat: f.vat || undefined, country: f.country, city: f.city });
          toast(`${t.account.hello} ${u.name.split(" ")[0]}`);
          router.push(href("/account"));
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          {([
            { v: "individual", I: User, l: t.common.individual, d: t.auth.individualText },
            { v: "corporate", I: Building, l: t.common.corporate, d: t.auth.corporateText },
          ] as const).map((o) => (
            <button key={o.v} type="button" onClick={() => setType(o.v)} className={cn("rounded-2xl border p-4 text-start transition", type === o.v ? "border-gold bg-gold/10" : "border-ivory/10 hover:border-gold/40")}>
              <o.I className={cn("size-5", type === o.v ? "text-gold" : "text-mist")} />
              <span className="mt-3 block text-sm font-semibold">{o.l}</span>
              <span className="mt-1 block text-[11px] leading-snug text-mist">{o.d}</span>
            </button>
          ))}
        </div>
        <Field label={t.common.name} error={e.name} htmlFor="r-name"><input id="r-name" autoComplete="name" className="field" value={f.name} onChange={set("name")} aria-invalid={!!e.name} /></Field>
        {type === "corporate" && (
          <>
            <Field label={t.common.company} error={e.company} htmlFor="r-co"><input id="r-co" autoComplete="organization" className="field" value={f.company} onChange={set("company")} aria-invalid={!!e.company} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label={t.auth.crNumber} hint={t.common.optional} htmlFor="r-cr"><input id="r-cr" dir="ltr" inputMode="numeric" className="field" value={f.cr} onChange={set("cr")} /></Field>
              <Field label={t.auth.vatNumber} hint={t.common.optional} htmlFor="r-vat"><input id="r-vat" dir="ltr" inputMode="numeric" className="field" value={f.vat} onChange={set("vat")} /></Field>
            </div>
          </>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={t.common.email} error={e.email} htmlFor="r-email"><input id="r-email" type="email" dir="ltr" autoComplete="email" className="field" value={f.email} onChange={set("email")} aria-invalid={!!e.email} /></Field>
          <Field label={t.common.phone} hint={t.common.optional} htmlFor="r-phone"><input id="r-phone" type="tel" dir="ltr" autoComplete="tel" className="field" value={f.phone} onChange={set("phone")} /></Field>
          <Field label={t.common.country} htmlFor="r-country">
            <select id="r-country" className="field" value={f.country} onChange={set("country")}>
              {destinations.map((d) => (<option key={d.key} value={d.key}>{tx(d.name, locale)}</option>))}
            </select>
          </Field>
          <Field label={t.common.city} error={e.city} htmlFor="r-city"><input id="r-city" autoComplete="address-level2" className="field" value={f.city} onChange={set("city")} aria-invalid={!!e.city} /></Field>
        </div>
        <div>
          <Password label={t.auth.password} value={f.pw} onChange={(v) => setF((x) => ({ ...x, pw: v }))} error={e.pw} autoComplete="new-password" />
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {[0, 1, 2, 3].map((i) => (
              <span key={i} className={cn("h-1 rounded-full transition-colors", i < strength ? (strength < 2 ? "bg-danger" : strength < 4 ? "bg-warning" : "bg-success") : "bg-ivory/10")} />
            ))}
          </div>
        </div>
        <label className={cn("flex items-start gap-3 text-sm", e.agree ? "text-danger" : "text-mist")}>
          <input type="checkbox" checked={f.agree} onChange={(ev) => setF((x) => ({ ...x, agree: ev.target.checked }))} className="mt-0.5 size-4 shrink-0 accent-[#c9a45c]" />
          {t.auth.agree}
        </label>
        <Button type="submit" size="lg" className="w-full">{t.auth.createAccount}</Button>
        <p className="flex items-center justify-center gap-2 text-xs text-slate"><ShieldCheck className="size-3.5 text-success" />{t.auth.secure}</p>
      </form>
      <p className="mt-8 text-center text-sm text-mist">
        {t.auth.haveAccount} <Link href={href("/login")} className="font-semibold text-gold-light hover:underline">{t.auth.signIn}</Link>
      </p>
    </AuthShell>
  );
}
