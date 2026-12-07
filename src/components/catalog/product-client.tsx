"use client";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, Plus, Calculator, ArrowRight } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore } from "@/lib/store";
import { ButtonLink, Button } from "@/components/ui/primitives";
import { toast } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";
import { tx } from "@/i18n/config";
import type { Product } from "@/lib/types";

export function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-ivory/8 bg-navy-900">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}>
            <Image src={images[i]} alt={alt} fill priority={i === 0} sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-3">
        {images.map((im, k) => (
          <button key={k} onClick={() => setI(k)} className={cn("relative aspect-[4/3] overflow-hidden rounded-xl border transition", k === i ? "border-gold" : "border-ivory/8 opacity-60 hover:opacity-100")} aria-label={`Image ${k + 1}`}>
            <Image src={im} alt="" fill sizes="20vw" className="object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function ProductActions({ p }: { p: Product }) {
  const { t, href, locale } = useI18n();
  const add = useStore((s) => s.addToCart);
  const inCart = useStore((s) => s.rfqCart.some((c) => c.productId === p.id));
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <ButtonLink href={href(`/rfq?product=${p.slug}`)} size="lg" className="flex-1">
        {t.product.requestQuote}
        <ArrowRight className="size-4 rtl:-scale-x-100" />
      </ButtonLink>
      <Button
        variant="outline"
        size="lg"
        className="flex-1"
        onClick={() => {
          add(p.id, p.moq);
          toast(`${t.product.addedToRfq} · ${tx(p.name, locale)}`);
        }}
      >
        {inCart ? <Check className="size-4" /> : <Plus className="size-4" />}
        {inCart ? t.product.addedToRfq : t.product.addToRfq}
      </Button>
    </div>
  );
}

export function EstimateLink({ p }: { p: Product }) {
  const { t, href } = useI18n();
  const goods = Math.round(p.price * p.moq);
  const qs = new URLSearchParams({ goods: String(goods), kg: String(Math.round(p.weightKg * p.moq)), cbm: String(+(p.cbmPerUnit * p.moq).toFixed(2)), origin: p.origin, cat: p.category });
  return (
    <ButtonLink href={href(`/calculator?${qs}`)} variant="ghost" size="sm" className="-ms-4">
      <Calculator className="size-4 text-gold" />
      {t.product.estimateLanded}
    </ButtonLink>
  );
}
