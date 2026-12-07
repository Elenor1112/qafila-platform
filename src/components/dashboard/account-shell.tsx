"use client";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Inbox, FileSearch, Package, FolderOpen, Bell, UserRound } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore } from "@/lib/store";
import { DashboardShell, type NavItem } from "./shell";

export function AccountShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const pending = useStore((s) => s.quotes.filter((q) => q.customerId === s.sessionId && q.status === "sent").length);
  const unread = useStore((s) => s.notifications.filter((n) => n.userId === s.sessionId && !n.read).length);
  const n = t.account.nav;
  const items: NavItem[] = [
    { href: "/account", label: n.overview, icon: LayoutDashboard },
    { href: "/account/requests", label: n.requests, icon: Inbox },
    { href: "/account/quotations", label: n.quotations, icon: FileSearch, badge: pending },
    { href: "/account/orders", label: n.orders, icon: Package },
    { href: "/account/documents", label: n.documents, icon: FolderOpen },
    { href: "/account/notifications", label: n.notifications, icon: Bell, badge: unread },
    { href: "/account/profile", label: n.profile, icon: UserRound },
  ];
  const tabs = [items[0], items[2], items[3], items[4], items[6]];
  const seg = pathname.split("/")[3] as keyof typeof n | undefined;
  const map: Record<string, string> = { requests: n.requests, quotations: n.quotations, orders: n.orders, documents: n.documents, notifications: n.notifications, profile: n.profile };
  const title = seg ? (map[seg] ?? n.overview) : n.overview;
  return (
    <DashboardShell items={items} mobileTabs={tabs} title={title} requireRole="customer">
      {children}
    </DashboardShell>
  );
}
