"use client";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus, ArrowLeft } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore } from "@/lib/store";
import { tx, fmtDate } from "@/i18n/config";
import { PostCard } from "@/components/home/sections";
import { Reveal } from "@/components/ui/motion";
import { faqCats } from "@/lib/data/content";
import { posts as seedPosts } from "@/lib/data/content";
import { cn } from "@/lib/cn";
import type { Faq } from "@/lib/types";

export function BlogList() {
  const { t, locale } = useI18n();
  const posts = useStore((s) => s.posts).filter((p) => p.published);
  const cats = useMemo(() => Array.from(new Set(posts.map((p) => p.category.en))), [posts]);
  const [cat, setCat] = useState("");
  const list = posts.filter((p) => !cat || p.category.en === cat);
  const [first, ...rest] = list;
  return (
    <div className="container-x">
      <div className="no-scrollbar -mx-5 mb-10 flex gap-2 overflow-x-auto px-5">
        {["", ...cats].map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn("min-h-10 shrink-0 rounded-full border px-4 text-[13px] transition", cat === c ? "border-gold bg-gold text-ink" : "border-ivory/12 text-ivory/80 hover:border-gold/40")}>
            {c ? tx(posts.find((p) => p.category.en === c)!.category, locale) : t.blog.allTopics}
          </button>
        ))}
      </div>
      {first && (
        <Reveal>
          <Link href={`/${locale}/blog/${first.slug}`} className="group grid overflow-hidden rounded-3xl border border-ivory/8 lg:grid-cols-2">
            <div className="relative aspect-[16/10] overflow-hidden lg:aspect-auto">
              <Image src={first.image} alt="" fill priority sizes="(min-width:1024px) 50vw, 100vw" className="object-cover transition-transform duration-[1.6s] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-105" />
            </div>
            <div className="flex flex-col justify-center bg-navy-900/60 p-7 sm:p-12">
              <span className="eyebrow">{tx(first.category, locale)}</span>
              <h2 className="mt-4 font-display text-3xl leading-tight transition-colors group-hover:text-gold-light sm:text-4xl">{tx(first.title, locale)}</h2>
              <p className="mt-4 text-mist">{tx(first.excerpt, locale)}</p>
              <p className="mt-8 text-xs text-slate">{first.author} · {fmtDate(first.date, locale, { day: "numeric", month: "long", year: "numeric" })} · {first.readMin} {t.common.minRead}</p>
            </div>
          </Link>
        </Reveal>
      )}
      <div className="mt-14 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((p, i) => (
          <Reveal key={p.slug} delay={(i % 3) * 0.08}>
            <PostCard post={p} />
          </Reveal>
        ))}
      </div>
    </div>
  );
}

export function PostBody({ slug }: { slug: string }) {
  const { t, locale, href } = useI18n();
  const posts = useStore((s) => s.posts);
  const post = posts.find((p) => p.slug === slug) ?? seedPosts.find((p) => p.slug === slug);
  if (!post) return <div className="container-x py-40 text-center text-mist">404</div>;
  const more = posts.filter((p) => p.slug !== slug && p.published).slice(0, 3);
  return (
    <article className="pt-[calc(72px+env(safe-area-inset-top))]">
      <header className="container-x max-w-4xl pt-12 lg:pt-20">
        <Link href={href("/blog")} className="inline-flex min-h-10 items-center gap-2 text-sm text-mist hover:text-gold-light">
          <ArrowLeft className="size-4 rtl:-scale-x-100" />
          {t.nav.insights}
        </Link>
        <p className="eyebrow mt-8">{tx(post.category, locale)}</p>
        <h1 className="display mt-5 text-4xl leading-tight sm:text-6xl">{tx(post.title, locale)}</h1>
        <p className="mt-6 text-lg text-mist">{tx(post.excerpt, locale)}</p>
        <div className="mt-8 flex items-center gap-3 border-y border-ivory/8 py-5 text-sm">
          <span className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-gold-light to-gold-deep font-semibold text-ink">{post.author.charAt(0)}</span>
          <span>
            <span className="block font-semibold">{t.blog.by} {post.author}</span>
            <span className="text-xs text-slate">{fmtDate(post.date, locale, { day: "numeric", month: "long", year: "numeric" })} · {post.readMin} {t.common.minRead}</span>
          </span>
        </div>
      </header>
      <div className="container-x mt-10 max-w-5xl">
        <div className="relative aspect-[16/8] overflow-hidden rounded-3xl border border-ivory/8">
          <Image src={post.image} alt="" fill priority sizes="(min-width:1024px) 1024px, 100vw" className="object-cover" />
        </div>
      </div>
      <div className="container-x mt-14 max-w-3xl">
        {post.body.map((b, i) => (
          <Reveal key={i}>
            {b.h && <h2 className="mt-12 font-display text-3xl">{tx(b.h, locale)}</h2>}
            <p className={cn("mt-6 text-[1.08rem] leading-[1.85] text-ivory/85", i === 0 && "first-letter:float-start first-letter:me-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:text-gold-light")}>{tx(b.p, locale)}</p>
          </Reveal>
        ))}
      </div>
      {more.length > 0 && (
        <section className="container-x mt-28">
          <h2 className="font-display text-3xl">{t.blog.related}</h2>
          <div className="mt-8 grid gap-12 sm:grid-cols-2 lg:grid-cols-3">
            {more.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </section>
      )}
    </article>
  );
}

export function FaqView() {
  const { locale, t } = useI18n();
  const faqs = useStore((s) => s.faqs);
  const [cat, setCat] = useState<Faq["cat"] | "">("");
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  const list = faqs.filter((f) => !cat || f.cat === cat);
  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      <aside className="min-w-0 lg:col-span-3">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 lg:sticky lg:top-28 lg:mx-0 lg:flex-col lg:px-0">
          {(["", ...Object.keys(faqCats)] as (Faq["cat"] | "")[]).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cn("min-h-11 shrink-0 rounded-full border px-4 text-start text-sm transition lg:rounded-xl", cat === c ? "border-gold bg-gold/10 text-gold-light" : "border-ivory/10 text-ivory/80 hover:border-gold/40")}>
              {c ? tx(faqCats[c], locale) : t.common.all}
            </button>
          ))}
        </div>
      </aside>
      <div className="lg:col-span-9">
        <ul className="divide-y divide-ivory/8 border-y border-ivory/8">
          {list.map((f) => {
            const isOpen = open === f.id;
            return (
              <li key={f.id}>
                <button onClick={() => setOpen(isOpen ? null : f.id)} className="flex min-h-16 w-full items-center justify-between gap-6 py-5 text-start" aria-expanded={isOpen}>
                  <span className="font-display text-lg sm:text-xl">{tx(f.q, locale)}</span>
                  <motion.span animate={{ rotate: isOpen ? 45 : 0 }} className="grid size-9 shrink-0 place-items-center rounded-full border border-gold/30 text-gold">
                    <Plus className="size-4" />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                      <p className="max-w-3xl pb-6 leading-relaxed text-mist">{tx(f.a, locale)}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
