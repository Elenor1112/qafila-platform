import { Suspense } from "react";
import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/site/page-hero";
import { TrackView } from "@/components/forms/track-view";
import { IMAGES } from "@/lib/data/reference";

export async function generateMetadata({ params }: PageProps<"/[locale]/track">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return pageMeta(l, "/track", t.nav.track, t.track.sub, IMAGES.ship);
}

export default async function TrackPage({ params }: PageProps<"/[locale]/track">) {
  const t = getDict(await localeOf(params));
  return (
    <>
      <PageHero eyebrow={t.track.eyebrow} title={t.track.title} sub={t.track.sub} image={IMAGES.ship} compact />
      <section className="container-x pb-10">
        <Suspense fallback={<div className="panel mx-auto h-16 max-w-2xl" />}>
          <TrackView />
        </Suspense>
      </section>
    </>
  );
}
