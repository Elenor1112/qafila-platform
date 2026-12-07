"use client";
import { animate, motion, useInView, useReducedMotion, type HTMLMotionProps } from "motion/react";
import { useEffect, useRef, useState } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 28,
  className,
  as = "div",
  ...rest
}: { children: React.ReactNode; delay?: number; y?: number; className?: string; as?: "div" | "li" | "section" | "article" } & Omit<HTMLMotionProps<"div">, "children">) {
  const reduce = useReducedMotion();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      className={className}
      initial={reduce ? false : { opacity: 0, y, filter: "blur(6px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

export function Stagger({ children, className, gap = 0.08 }: { children: React.ReactNode; className?: string; gap?: number }) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }: { children: React.ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={{
        hidden: reduce ? { opacity: 1 } : { opacity: 0, y: 24 },
        show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function Counter({ value, decimals = 0, prefix = "", suffix = "", locale = "en" }: { value: number; decimals?: number; prefix?: string; suffix?: string; locale?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const fmt = (n: number) =>
    new Intl.NumberFormat(locale === "ar" ? "ar-SA-u-nu-latn" : "en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(n);
  const [display, setDisplay] = useState(() => fmt(0));
  useEffect(() => {
    if (!inView) return;
    if (reduce) return;
    const c = animate(0, value, { duration: 2.2, ease: EASE, onUpdate: (v) => setDisplay(fmt(v)) });
    return () => c.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, reduce]);
  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {reduce && inView ? fmt(value) : display}
      {suffix}
    </span>
  );
}

/** Pointer-follow "magnetic" wrapper; inert on touch devices. */
export function Magnetic({ children, strength = 0.25, className }: { children: React.ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  return (
    <motion.div
      ref={ref}
      className={className}
      animate={pos}
      transition={{ type: "spring", stiffness: 250, damping: 18, mass: 0.5 }}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse" || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        setPos({ x: (e.clientX - r.left - r.width / 2) * strength, y: (e.clientY - r.top - r.height / 2) * strength });
      }}
      onPointerLeave={() => setPos({ x: 0, y: 0 })}
    >
      {children}
    </motion.div>
  );
}

/** Splits a headline into words that rise in sequence. Keeps *emphasis* markers. */
export function SplitHeadline({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  const tokens: { w: string; em: boolean }[] = [];
  text.split(/(\*[^*]+\*)/g).forEach((chunk) => {
    const em = chunk.startsWith("*") && chunk.endsWith("*");
    const clean = em ? chunk.slice(1, -1) : chunk;
    clean.split(/(\s+)/).forEach((w) => w && tokens.push({ w, em }));
  });
  let i = 0;
  return (
    <span className={className}>
      {tokens.map((t, k) => {
        if (/^\s+$/.test(t.w)) return <span key={k}> </span>;
        const d = delay + i++ * 0.07;
        const inner = t.em ? <em>{t.w}</em> : t.w;
        return (
          <span key={k} className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom">
            <motion.span
              className="inline-block"
              initial={reduce ? false : { y: "110%", opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              transition={{ duration: 1.1, ease: EASE, delay: d }}
            >
              {inner}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
