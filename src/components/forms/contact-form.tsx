"use client";
import { useState } from "react";
import { Send } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { Button, Field } from "@/components/ui/primitives";
import { Honeypot, SuccessCard, emailOk } from "@/components/ui/form";

export function ContactForm() {
  const { t } = useI18n();
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", subject: "general", message: "", hp: "" });
  const [e, setE] = useState<Record<string, string>>({});
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof f) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF((x) => ({ ...x, [k]: ev.target.value }));
  if (sent) return <SuccessCard title={t.contact.sentTitle} text={t.contact.sentText} />;
  return (
    <form
      noValidate
      className="panel relative grid gap-5 p-5 sm:grid-cols-2 sm:p-9"
      onSubmit={(ev) => {
        ev.preventDefault();
        if (f.hp) return;
        const errs: Record<string, string> = {};
        if (f.name.trim().length < 2) errs.name = t.common.required;
        if (!emailOk(f.email)) errs.email = t.common.invalidEmail;
        if (f.message.trim().length < 10) errs.message = t.common.minChars;
        setE(errs);
        if (Object.keys(errs).length) return;
        setBusy(true);
        setTimeout(() => setSent(true), 800);
      }}
    >
      <Honeypot value={f.hp} onChange={(v) => setF((x) => ({ ...x, hp: v }))} />
      <Field label={t.common.name} error={e.name} htmlFor="c-name"><input id="c-name" autoComplete="name" className="field" value={f.name} onChange={set("name")} aria-invalid={!!e.name} /></Field>
      <Field label={t.common.email} error={e.email} htmlFor="c-email"><input id="c-email" type="email" dir="ltr" autoComplete="email" className="field" value={f.email} onChange={set("email")} aria-invalid={!!e.email} /></Field>
      <Field label={t.common.phone} hint={t.common.optional} htmlFor="c-phone"><input id="c-phone" type="tel" dir="ltr" autoComplete="tel" className="field" value={f.phone} onChange={set("phone")} /></Field>
      <Field label={t.common.company} hint={t.common.optional} htmlFor="c-company"><input id="c-company" autoComplete="organization" className="field" value={f.company} onChange={set("company")} /></Field>
      <Field label={t.contact.subject} className="sm:col-span-2" htmlFor="c-subject">
        <select id="c-subject" className="field" value={f.subject} onChange={set("subject")}>
          {Object.entries(t.contact.subjects).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
      </Field>
      <Field label={t.common.message} error={e.message} className="sm:col-span-2" htmlFor="c-msg"><textarea id="c-msg" className="field min-h-36 resize-y" value={f.message} onChange={set("message")} aria-invalid={!!e.message} /></Field>
      <Button type="submit" size="lg" className="sm:col-span-2" disabled={busy}>
        {busy ? t.common.loading : t.contact.send}
        {!busy && <Send className="size-4 rtl:-scale-x-100" />}
      </Button>
    </form>
  );
}
