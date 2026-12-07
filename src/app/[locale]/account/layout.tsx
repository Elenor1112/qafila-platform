import type { Metadata } from "next";
import { AccountShell } from "@/components/dashboard/account-shell";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Dashboard" };

export default function AccountLayout({ children }: LayoutProps<"/[locale]/account">) {
  return <AccountShell>{children}</AccountShell>;
}
