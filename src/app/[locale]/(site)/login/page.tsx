import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { LoginForm } from "@/components/forms/auth";

export async function generateMetadata({ params }: PageProps<"/[locale]/login">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return { ...pageMeta(l, "/login", t.nav.login), robots: { index: false } };
}

export default function Page() {
  return <LoginForm />;
}
