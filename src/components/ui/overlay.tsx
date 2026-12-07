"use client";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { create } from "zustand";

function useLockScroll(open: boolean) {
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && document.dispatchEvent(new CustomEvent("qf-close-overlay"));
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);
}

function useMounted() {
  const [m, setM] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setM(true), []);
  return m;
}

export function Dialog({ open, onClose, title, children, className, wide }: { open: boolean; onClose: () => void; title?: React.ReactNode; children: React.ReactNode; className?: string; wide?: boolean }) {
  useLockScroll(open);
  const mounted = useMounted();
  useEffect(() => {
    const h = () => onClose();
    document.addEventListener("qf-close-overlay", h);
    return () => document.removeEventListener("qf-close-overlay", h);
  }, [onClose]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
          <motion.div className="absolute inset-0 bg-ink/75" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            className={cn(
              "relative z-10 max-h-[92dvh] w-full overflow-y-auto overscroll-contain rounded-t-3xl border border-gold/20 bg-navy-900 shadow-2xl sm:rounded-3xl",
              wide ? "sm:max-w-3xl" : "sm:max-w-lg",
              className,
            )}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 40, opacity: 0, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-ivory/8 bg-navy-900/95 px-5 py-4 sm:px-7">
              <div className="font-display text-xl">{title}</div>
              <button onClick={onClose} className="grid size-11 place-items-center rounded-full text-mist hover:bg-ivory/5 hover:text-ivory" aria-label="Close">
                <X className="size-5" />
              </button>
            </div>
            <div className="px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 sm:px-7">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

export function Drawer({ open, onClose, children, side = "start", className }: { open: boolean; onClose: () => void; children: React.ReactNode; side?: "start" | "end"; className?: string }) {
  useLockScroll(open);
  const mounted = useMounted();
  useEffect(() => {
    const h = () => onClose();
    document.addEventListener("qf-close-overlay", h);
    return () => document.removeEventListener("qf-close-overlay", h);
  }, [onClose]);
  if (!mounted) return null;
  const rtl = document.documentElement.dir === "rtl";
  const fromLeft = (side === "start") !== rtl;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[80]">
          <motion.div className="absolute inset-0 bg-ink/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.aside
            className={cn("absolute inset-y-0 w-[86%] max-w-sm overflow-y-auto border-gold/15 bg-navy-950", fromLeft ? "left-0 border-r" : "right-0 border-l", className)}
            initial={{ x: fromLeft ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: fromLeft ? "-100%" : "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 34 }}
          >
            {children}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/* ---------- Toasts ---------- */
type Toast = { id: number; text: string; tone?: "success" | "info" | "danger" };
const useToasts = create<{ items: Toast[]; push: (t: Omit<Toast, "id">) => void; drop: (id: number) => void }>((set) => ({
  items: [],
  push: (t) => {
    const id = Date.now() + Math.random();
    set((s) => ({ items: [...s.items, { ...t, id }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((x) => x.id !== id) })), 3600);
  },
  drop: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
}));
export const toast = (text: string, tone: Toast["tone"] = "success") => useToasts.getState().push({ text, tone });

export function Toaster() {
  const items = useToasts((s) => s.items);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 px-4 sm:bottom-6">
      <AnimatePresence>
        {items.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            className="pointer-events-auto flex items-center gap-3 rounded-full border border-gold/30 bg-navy-900/95 px-5 py-3 text-sm shadow-2xl"
          >
            <span className={cn("size-2 rounded-full", t.tone === "danger" ? "bg-danger" : t.tone === "info" ? "bg-info" : "bg-success")} />
            {t.text}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
