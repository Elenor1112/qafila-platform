import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getDict } from "@/i18n";
import { tx } from "@/i18n/config";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { ContactForm } from "@/components/forms/contact-form";
import { brand } from "@/config/brand";
import { IMAGES } from "@/lib/data/reference";

export async function generateMetadata({ params }: PageProps<"/[locale]/contact">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/contact", t.nav.contact, t.contact.sub, IMAGES.towers);
}

export default async function ContactPage({ params }: PageProps<"/[locale]/contact">) {
  const l = await localeOf(params);
  const t = getDict(l);
  const rows = [
    { I: Mail, k: t.common.email, v: brand.email, href: `mailto:${brand.email}` },
    { I: Phone, k: t.common.phone, v: brand.phone, href: `tel:${brand.phone.replace(/\s/g, "")}`, ltr: true },
    { I: MessageCircle, k: t.contact.whatsapp, v: brand.whatsapp, href: "#", ltr: true },
    { I: Clock, k: t.contact.hours, v: t.contact.hoursValue },
    { I: MapPin, k: tx(brand.offices[0].role, l), v: tx(brand.address, l) },
  ];
  return (
    <>
      <PageHero eyebrow={t.contact.eyebrow} title={t.contact.title} sub={t.contact.sub} image={IMAGES.towers} compact />
      <section className="container-x grid gap-10 pb-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactForm />
        </div>
        <aside className="space-y-4 lg:col-span-5">
          <div className="panel divide-y divide-ivory/8">
            {rows.map((r) => (
              <div key={r.k} className="flex items-start gap-4 p-5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold/10 text-gold"><r.I className="size-4" /></span>
                <div>
                  <p className="text-xs text-slate">{r.k}</p>
                  {r.href ? <a href={r.href} className="mt-0.5 block text-sm font-medium hover:text-gold-light" dir={r.ltr ? "ltr" : undefined}>{r.v}</a> : <p className="mt-0.5 text-sm font-medium">{r.v}</p>}
                </div>
              </div>
            ))}
          </div>
          <p className="eyebrow pt-6">{t.contact.offices}</p>
          <div className="grid grid-cols-2 gap-3">
            {brand.offices.map((o) => (
              <div key={o.city.en} className="panel-solid p-4">
                <p className="font-display text-xl">{tx(o.city, l)}</p>
                <p className="text-xs text-mist">{tx(o.role, l)}</p>
              </div>
            ))}
          </div>
        </aside>
      </section>
    </>
  );
}
