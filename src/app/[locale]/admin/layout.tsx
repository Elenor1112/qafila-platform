import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-ui";

export const metadata: Metadata = { robots: { index: false, follow: false }, title: "Operations Console" };

export default function AdminLayout({ children }: LayoutProps<"/[locale]/admin">) {
  return <AdminShell>{children}</AdminShell>;
}
