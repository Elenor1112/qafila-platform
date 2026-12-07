import Image from "next/image";
import { Rich } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/motion";
import { cn } from "@/lib/cn";

export function PageHero({ eyebrow, title, sub, image, children, compact }: { eyebrow: string; title: string; sub?: string; image?: string; children?: React.ReactNode; compact?: boolean }) {
  return (
    <section className={cn("relative overflow-hidden pt-[calc(72px+env(safe-area-inset-top))]", compact ? "pb-8 lg:pb-12" : "pb-14 lg:pb-24")}>
      {image ? (
        <div aria-hidden className="absolute inset-0">
          <Image src={image} alt="" fill priority sizes="100vw" className="object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-midnight/70 via-midnight/85 to-midnight" />
        </div>
      ) : (
        <div aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_80%_0%,rgba(31,44,82,0.6),transparent_70%)]" />
      )}
      <div aria-hidden className="radial-glow absolute inset-0 opacity-70" />
      <div className={cn("container-x relative", compact ? "pt-10 lg:pt-16" : "pt-14 lg:pt-24")}>
        <Reveal>
          <p className="eyebrow flex items-center gap-3">
            <span className="h-px w-10 bg-gold/60" />
            {eyebrow}
          </p>
          <h1 className="display mt-6 max-w-4xl text-balance text-[2.6rem] sm:text-6xl lg:text-[4.6rem]">
            <Rich text={title} />
          </h1>
          {sub && <p className="mt-6 max-w-2xl text-base leading-relaxed text-mist sm:text-lg">{sub}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  );
}
