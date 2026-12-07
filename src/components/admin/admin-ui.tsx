"use client";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Users, Boxes, Factory, Inbox, FileSearch, Package, CreditCard, Ship, PenSquare, ShieldCheck, BarChart3, Lock } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useStore } from "@/lib/store";
import { DashboardShell, type NavItem } from "@/components/dashboard/shell";
import type { AdminRole, AdminSection, PermAction } from "@/lib/types";
import { cn } from "@/lib/cn";

export const SECTION_ICONS: Record<AdminSection, NavItem["icon"]> = {
  dashboard: LayoutDashboard,
  customers: Users,
  products: Boxes,
  suppliers: Factory,
  requests: Inbox,
  quotations: FileSearch,
  orders: Package,
  payments: CreditCard,
  shipments: Ship,
  content: PenSquare,
  users: ShieldCheck,
  reports: BarChart3,
};

const GROUPS: { g: "overview" | "commerce" | "operations" | "system"; s: AdminSection[] }[] = [
  { g: "overview", s: ["dashboard", "reports"] },
  { g: "commerce", s: ["requests", "quotations", "customers", "products", "suppliers"] },
  { g: "operations", s: ["orders", "payments", "shipments"] },
  { g: "system", s: ["content", "users"] },
];

export function useCan() {
  const role = useStore((s) => s.adminRole);
  const perms = useStore((s) => s.perms);
  return (section: AdminSection, action: PermAction = "view") => perms[role][section]?.includes(action) ?? false;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const can = useCan();
  const role = useStore((s) => s.adminRole);
  const setRole = useStore((s) => s.setAdminRole);
  const newReq = useStore((s) => s.requests.filter((r) => r.status === "new").length);
  const items: NavItem[] = GROUPS.flatMap(({ g, s }) =>
    s.filter((sec) => can(sec)).map((sec) => ({
      href: sec === "dashboard" ? "/admin" : `/admin/${sec}`,
      label: t.admin.nav[sec],
      icon: SECTION_ICONS[sec],
      group: t.admin.groups[g],
      badge: sec === "requests" ? newReq : undefined,
    })),
  );
  const tabs = items.filter((i) => ["/admin", "/admin/requests", "/admin/orders", "/admin/shipments", "/admin/content"].includes(i.href)).slice(0, 5);
  const seg = (pathname.split("/")[3] ?? "dashboard") as AdminSection;
  const title = t.admin.nav[seg] ?? t.admin.title;
  return (
    <DashboardShell
      items={items}
      mobileTabs={tabs.length ? tabs : items.slice(0, 4)}
      title={title}
      requireRole="admin"
      headerExtra={
        <label className="hidden items-center gap-2 text-xs text-slate md:flex">
          {t.admin.role}
          <select className="field min-h-10 w-auto rounded-full py-1.5 text-xs" value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
            {(Object.keys(t.admin.roles) as AdminRole[]).map((r) => (
              <option key={r} value={r}>{t.admin.roles[r]}</option>
            ))}
          </select>
        </label>
      }
    >
      <div className="mb-5 flex items-center gap-2 md:hidden">
        <span className="text-xs text-slate">{t.admin.role}</span>
        <select className="field min-h-10 flex-1 rounded-full py-1.5 text-sm" value={role} onChange={(e) => setRole(e.target.value as AdminRole)}>
          {(Object.keys(t.admin.roles) as AdminRole[]).map((r) => (
            <option key={r} value={r}>{t.admin.roles[r]}</option>
          ))}
        </select>
      </div>
      {can(seg) ? (
        children
      ) : (
        <div className="panel-solid flex flex-col items-center gap-4 px-6 py-20 text-center">
          <Lock className="size-8 text-gold" />
          <p className="text-mist">{t.admin.noAccess}</p>
        </div>
      )}
    </DashboardShell>
  );
}

export type Col<T> = { key: string; header: React.ReactNode; render: (row: T) => React.ReactNode; className?: string; mobile?: "title" | "hide" | "meta" };

/** Table on md+, stacked cards on phones. */
export function DataTable<T>({ rows, cols, rowKey, onRow, empty }: { rows: T[]; cols: Col<T>[]; rowKey: (r: T) => string; onRow?: (r: T) => void; empty?: string }) {
  if (!rows.length) return <p className="panel-solid p-10 text-center text-sm text-mist">{empty ?? "—"}</p>;
  const title = cols.find((c) => c.mobile === "title") ?? cols[0];
  return (
    <>
      <div className="panel-solid hidden overflow-x-auto md:block">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-ivory/8 text-xs text-mist">
              {cols.map((c) => (
                <th key={c.key} className={cn("whitespace-nowrap px-4 py-3.5 text-start font-medium", c.className)}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={rowKey(r)} onClick={onRow ? () => onRow(r) : undefined} className={cn("border-b border-ivory/6 last:border-0 transition-colors", onRow && "cursor-pointer hover:bg-gold/[0.04]")}>
                {cols.map((c) => (
                  <td key={c.key} className={cn("px-4 py-3.5 align-middle", c.className)}>{c.render(r)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="grid gap-3 md:hidden">
        {rows.map((r) => (
          <li key={rowKey(r)}>
            <div role={onRow ? "button" : undefined} tabIndex={onRow ? 0 : undefined} onClick={onRow ? () => onRow(r) : undefined} className="panel-solid block p-4 text-start">
              <div className="font-medium">{title.render(r)}</div>
              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                {cols.filter((c) => c !== title && c.mobile !== "hide").map((c) => (
                  <div key={c.key} className="min-w-0">
                    <dt className="text-[11px] text-slate">{c.header}</dt>
                    <dd className="mt-0.5 truncate text-sm">{c.render(r)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Tabs<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: React.ReactNode; count?: number }[] }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} className={cn("flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] transition", value === o.value ? "border-gold bg-gold text-ink" : "border-ivory/12 text-ivory/80 hover:border-gold/40")}>
          {o.label}
          {o.count != null && <span className={cn("rounded-full px-1.5 text-[10px] font-bold", value === o.value ? "bg-ink/15" : "bg-ivory/10")}>{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export const chartTheme = {
  gold: "#c9a45c",
  grid: "rgba(243,238,227,0.06)",
  axis: "#6d7590",
  tooltip: { background: "#0e1730", border: "1px solid rgba(201,164,92,0.3)", borderRadius: 12, color: "#f3eee3", fontSize: 12, padding: "8px 12px" },
};
