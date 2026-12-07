import { AccountQuoteDetail } from "@/components/dashboard/account-views";
export default async function Page({ params }: PageProps<"/[locale]/account/quotations/[id]">) {
  const { id } = await params;
  return <AccountQuoteDetail id={id} />;
}
