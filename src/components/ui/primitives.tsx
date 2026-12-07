import Link from "next/link";
import { Fragment } from "react";
import { cn } from "@/lib/cn";

/** Renders *word* as gold italic emphasis. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\*[^*]+\*)/g);
  return (
    <span className={className}>
      {parts.map((p, i) =>
        p.startsWith("*") && p.endsWith("*") ? <em key={i}>{p.slice(1, -1)}</em> : <Fragment key={i}>{p}</Fragment>,
      )}
    </span>
  );
}

type BtnProps = {
  variant?: "gold" | "outline" | "ghost" | "dark" | "danger";
  size?: "sm" | "md" | "lg";
  className?: string;
  children: React.ReactNode;
};

export const btnClass = ({ variant = "gold", size = "md", className }: Omit<BtnProps, "children">) =>
  cn(
    "group/btn relative inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full font-semibold tracking-wide transition-[transform,background-color,border-color,color,box-shadow] duration-300 ease-[cubic-bezier(.16,1,.3,1)] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 whitespace-nowrap",
    size === "sm" && "min-h-10 px-4 text-[13px]",
    size === "md" && "min-h-12 px-6 text-sm",
    size === "lg" && "min-h-14 px-8 text-[15px]",
    variant === "gold" &&
      "bg-gradient-to-b from-gold-light to-gold text-ink shadow-[0_10px_30px_-10px_rgba(201,164,92,0.6),inset_0_1px_0_rgba(255,255,255,0.4)] hover:shadow-[0_16px_40px_-10px_rgba(201,164,92,0.75),inset_0_1px_0_rgba(255,255,255,0.5)]",
    variant === "outline" && "border border-gold/40 text-ivory hover:border-gold hover:bg-gold/10",
    variant === "ghost" && "text-ivory/80 hover:text-ivory hover:bg-ivory/5",
    variant === "dark" && "bg-navy-800 text-ivory border border-ivory/10 hover:border-gold/40",
    variant === "danger" && "border border-danger/40 text-danger hover:bg-danger/10",
    className,
  );

export function Button({ variant, size, className, children, ...rest }: BtnProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={btnClass({ variant, size, className })} {...rest}>
      {variant === "gold" || variant === undefined ? <Sheen /> : null}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </button>
  );
}

export function ButtonLink({ variant, size, className, children, href, ...rest }: BtnProps & { href: string } & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  return (
    <Link href={href} className={btnClass({ variant, size, className })} {...rest}>
      {variant === "gold" || variant === undefined ? <Sheen /> : null}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </Link>
  );
}

function Sheen() {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-y-0 -start-full w-1/2 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/50 to-transparent transition-[inset-inline-start] duration-700 ease-out group-hover/btn:start-[150%]"
    />
  );
}

export function SectionHead({
  eyebrow,
  title,
  sub,
  align = "start",
  className,
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  sub?: string;
  align?: "start" | "center";
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="eyebrow mb-5">{eyebrow}</p>}
      <Tag className={cn("display text-balance", Tag === "h1" ? "text-[2.6rem] sm:text-6xl lg:text-7xl" : "text-[2.1rem] sm:text-5xl lg:text-[3.6rem]")}>
        <Rich text={title} />
      </Tag>
      {sub && <p className={cn("mt-6 text-base leading-relaxed text-mist sm:text-lg", align === "center" && "mx-auto")}>{sub}</p>}
    </div>
  );
}

export function Badge({ children, tone = "gold", className }: { children: React.ReactNode; tone?: "gold" | "success" | "warning" | "danger" | "info" | "muted"; className?: string }) {
  const tones = {
    gold: "bg-gold/12 text-gold-light border-gold/25",
    success: "bg-success/12 text-success border-success/25",
    warning: "bg-warning/12 text-warning border-warning/25",
    danger: "bg-danger/12 text-danger border-danger/25",
    info: "bg-info/12 text-info border-info/25",
    muted: "bg-ivory/5 text-mist border-ivory/10",
  } as const;
  return (
    <span className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-wide", tones[tone], className)}>
      {children}
    </span>
  );
}

export function Field({ label, hint, error, children, className, htmlFor }: { label: string; hint?: string; error?: string; children: React.ReactNode; className?: string; htmlFor?: string }) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor} className="text-[13px] font-medium text-ivory/85">
        {label}
      </label>
      {children}
      {error ? <p className="text-xs text-danger">{error}</p> : hint ? <p className="text-xs text-slate">{hint}</p> : null}
    </div>
  );
}

export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-gold", className)} aria-label={`${value} / 5`}>
      <svg viewBox="0 0 20 20" className="size-3.5 fill-current" aria-hidden>
        <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L10 14.9 4.8 17.6l1-5.8L1.5 7.7l5.9-.8z" />
      </svg>
      <span className="text-xs font-semibold text-ivory">{value.toFixed(1)}</span>
    </span>
  );
}

export function Empty({ text, action }: { text: string; action?: React.ReactNode }) {
  return (
    <div className="panel-solid flex flex-col items-center justify-center gap-4 px-6 py-14 text-center">
      <div className="grid size-12 place-items-center rounded-full border border-gold/30 text-gold">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7" />
        </svg>
      </div>
      <p className="max-w-sm text-sm text-mist">{text}</p>
      {action}
    </div>
  );
}
