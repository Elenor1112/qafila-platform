import { getDict } from "@/i18n";
import { localeOf, pageMeta } from "@/lib/seo";
import { RegisterForm } from "@/components/forms/auth";

export async function generateMetadata({ params }: PageProps<"/[locale]/register">) {
  const l = await localeOf(params);
  const t = getDict(l);
  return { ...pageMeta(l, "/register", t.nav.register), robots: { index: false } };
}

export default function Page() {
  return <RegisterForm />;
}
