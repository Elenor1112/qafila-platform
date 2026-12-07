import { AccountOrderDetail } from "@/components/dashboard/account-views";
export default async function Page({ params, searchParams }: PageProps<"/[locale]/account/orders/[id]">) {
  const { id } = await params;
  const sp = await searchParams;
  return <AccountOrderDetail id={id} autoPay={sp.pay === "1"} />;
}
