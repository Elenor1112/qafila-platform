"use client";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { useId } from "react";

export function Segmented<T extends string>({ value, onChange, options, className, size = "md" }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode }[]; className?: string; size?: "sm" | "md" }) {
  const id = useId();
  return (
    <div role="radiogroup" className={cn("relative grid gap-1 rounded-full border border-ivory/10 bg-navy-950/60 p-1", className)} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("relative flex items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors", size === "sm" ? "min-h-9" : "min-h-11", value === o.value ? "text-ink" : "text-mist hover:text-ivory")}
        >
          {value === o.value && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
          <span className="relative inline-flex items-center gap-1.5">{o.label}</span>
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center justify-between gap-4">
      <span className="text-sm text-ivory/85">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={cn("relative h-7 w-12 shrink-0 rounded-full border transition-colors", checked ? "border-gold bg-gold" : "border-ivory/15 bg-navy-950")}
      >
        <motion.span className={cn("absolute top-0.5 size-[22px] rounded-full", checked ? "bg-ink" : "bg-mist")} animate={{ insetInlineStart: checked ? 22 : 2 }} transition={{ type: "spring", stiffness: 500, damping: 34 }} />
      </button>
    </label>
  );
}

/** Invisible honeypot field for bot submissions. */
export function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden className="absolute -start-[9999px] h-0 w-0 overflow-hidden">
      <label>
        Website
        <input tabIndex={-1} autoComplete="off" value={value} onChange={(e) => onChange(e.target.value)} name="company_website" />
      </label>
    </div>
  );
}

export function SuccessCard({ title, text, refId, actions }: { title: string; text: string; refId?: string; actions?: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }} className="panel relative overflow-hidden p-8 text-center sm:p-12">
      <div className="radial-glow pointer-events-none absolute inset-0" />
      <svg viewBox="0 0 52 52" className="relative mx-auto size-16">
        <motion.circle cx="26" cy="26" r="24" fill="none" stroke="#c9a45c" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />
        <motion.path d="M15 27l7 7 15-16" fill="none" stroke="#e6cc8f" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 0.6 }} />
      </svg>
      <h2 className="relative mt-6 font-display text-3xl sm:text-4xl">{title}</h2>
      <p className="relative mx-auto mt-4 max-w-md text-mist">{text}</p>
      {refId && (
        <p className="relative mt-6 inline-flex rounded-full border border-gold/30 bg-gold/10 px-4 py-2 font-mono text-sm text-gold-light" dir="ltr">
          {refId}
        </p>
      )}
      {actions && <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">{actions}</div>}
    </motion.div>
  );
}

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
