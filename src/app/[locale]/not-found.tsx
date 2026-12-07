"use client";
import { useI18n } from "@/i18n/provider";
import { ButtonLink, Rich } from "@/components/ui/primitives";
import { Header } from "@/components/site/header";
import { LogoMark } from "@/components/site/logo";

export default function NotFound() {
  const { t, href } = useI18n();
  return (
    <>
      <Header />
      <main id="main" className="radial-glow relative grid min-h-[100svh] place-items-center px-6 text-center">
        <div className="max-w-xl">
          <LogoMark className="mx-auto size-16 animate-float" />
          <p className="eyebrow mt-8">404</p>
          <h1 className="display mt-4 text-5xl sm:text-6xl">
            <Rich text={t.notFound.title} />
          </h1>
          <p className="mt-6 text-mist">{t.notFound.text}</p>
          <ButtonLink href={href("/")} className="mt-10">
            {t.notFound.home}
          </ButtonLink>
        </div>
      </main>
    </>
  );
}
