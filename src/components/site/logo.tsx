import { brand } from "@/config/brand";
import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-9", className)} aria-hidden>
      <defs>
        <linearGradient id="qf-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5e3b5" />
          <stop offset="0.5" stopColor="#c9a45c" />
          <stop offset="1" stopColor="#9c7a3c" />
        </linearGradient>
      </defs>
      <circle cx="20" cy="20" r="18.6" fill="none" stroke="url(#qf-g)" strokeWidth="1.1" />
      <circle cx="20" cy="20" r="14.2" fill="none" stroke="#c9a45c" strokeOpacity="0.28" strokeWidth="0.6" strokeDasharray="1.2 2.2" />
      <path d="M20 7.5 L22.1 17.9 L32.5 20 L22.1 22.1 L20 32.5 L17.9 22.1 L7.5 20 L17.9 17.9 Z" fill="url(#qf-g)" />
      <path d="M8.5 27.5 Q19 9 32 12.5" fill="none" stroke="#e6cc8f" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="32" cy="12.5" r="1.6" fill="#f5e3b5" />
    </svg>
  );
}

export function Logo({ className, compact }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoMark />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-[1.35rem] tracking-[0.22em] text-ivory" style={{ fontFamily: "var(--font-fraunces), serif" }}>
            {brand.name}
          </span>
          <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.34em] text-gold/80" style={{ fontFamily: "var(--font-manrope), sans-serif" }}>
            {brand.tagline.en}
          </span>
        </span>
      )}
    </span>
  );
}
