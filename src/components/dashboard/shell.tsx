"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Bell, LogOut, Menu, ArrowUpRight, X } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { useHydrated, useSession, useStore } from "@/lib/store";
import { Logo, LogoMark } from "@/components/site/logo";
import { LangSwitch } from "@/components/site/header";
import { Drawer } from "@/components/ui/overlay";
import { cn } from "@/lib/cn";

export type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number; group?: string };

export function Avatar({ name, hue = 38, className }: { name: string; hue?: number; className?: string }) {
  const initials = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-full text-sm font-bold text-ink", className)} style={{ background: `linear-gradient(135deg, hsl(${hue} 60% 78%), hsl(${hue} 45% 52%))` }}>
      {initials}
    </span>
  );
}

function NavList({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { href } = useI18n();
  return (
    <nav className="flex flex-col gap-0.5">
      {items.map((it, i) => {
        const full = href(it.href);
        const active = it.href.split("/").length <= 2 ? pathname === full : pathname.startsWith(full);
        const showGroup = it.group && it.group !== items[i - 1]?.group;
        return (
          <div key={it.href}>
            {showGroup && <p className="mb-1.5 mt-4 px-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-slate">{it.group}</p>}
            <Link
              href={full}
              onClick={onNavigate}
              className={cn("relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors lg:min-h-10", active ? "text-gold-light" : "text-ivory/70 hover:bg-ivory/[0.04] hover:text-ivory")}
            >
              {active && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-xl border border-gold/25 bg-gold/[0.08]" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
              <it.icon className="relative size-[18px]" />
              <span className="relative flex-1">{it.label}</span>
              {!!it.badge && <span className="relative grid min-w-5 place-items-center rounded-full bg-gold px-1.5 text-[10px] font-bold text-ink">{it.badge}</span>}
            </Link>
          </div>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  items,
  mobileTabs,
  title,
  children,
  requireRole,
  headerExtra,
}: {
  items: NavItem[];
  mobileTabs: NavItem[];
  title: string;
  children: React.ReactNode;
  requireRole?: "admin" | "customer";
  headerExtra?: React.ReactNode;
}) {
  const { t, href } = useI18n();
  const hydrated = useHydrated();
  const user = useSession();
  const logout = useStore((s) => s.logout);
  const router = useRouter();
  const pathname = usePathname();
  const [drawer, setDrawer] = useState(false);
  const unread = useStore((s) => s.notifications.filter((n) => n.userId === s.sessionId && !n.read).length);

  useEffect(() => {
    if (!hydrated) return;
    if (!user) router.replace(href("/login"));
    else if (requireRole === "admin" && user.role !== "admin") router.replace(href("/account"));
  }, [hydrated, user, requireRole, router, href]);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDrawer(false), [pathname]);

  const doLogout = () => {
    logout();
    router.push(href("/"));
  };

  if (!hydrated || !user || (requireRole === "admin" && user.role !== "admin")) {
    return (
      <div className="grid min-h-[100svh] place-items-center">
        <LogoMark className="size-14 animate-pulse" />
      </div>
    );
  }

  const Sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center px-5">
        <Link href={href("/")}><Logo /></Link>
      </div>
      <div className="mx-4 mb-4 flex items-center gap-3 rounded-2xl border border-ivory/8 bg-navy-900/60 p-3">
        <Avatar name={user.name} hue={user.avatarHue} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-[11px] text-slate">{user.company ?? user.email}</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-6">
        <NavList items={items} onNavigate={() => setDrawer(false)} />
      </div>
      <div className="grid grid-cols-2 gap-1 border-t border-ivory/8 p-3" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }}>
        <Link href={href("/")} className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm text-ivory/70 hover:bg-ivory/[0.04] hover:text-ivory">
          <ArrowUpRight className="size-[18px] rtl:-scale-x-100" />
          {t.nav.home}
        </Link>
        <button onClick={doLogout} className="flex min-h-11 w-full items-center gap-2.5 rounded-xl px-3 text-sm text-ivory/70 hover:bg-danger/10 hover:text-danger">
          <LogOut className="size-[18px] rtl:-scale-x-100" />
          {t.auth.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100svh] lg:ps-[272px]">
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-[272px] border-e border-gold/10 bg-navy-950 lg:block">{Sidebar}</aside>

      <header className="sticky top-0 z-30 border-b border-ivory/6 bg-midnight/90 lg:bg-midnight/70 glass" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-10">
          <button onClick={() => setDrawer(true)} className="grid size-11 place-items-center rounded-full border border-ivory/10 lg:hidden" aria-label={t.nav.menu}>
            <Menu className="size-5" />
          </button>
          <h1 className="min-w-0 flex-1 truncate font-display text-xl sm:text-2xl">{title}</h1>
          {headerExtra}
          <LangSwitch />
          {requireRole !== "admin" && (
            <Link href={href("/account/notifications")} className="relative grid size-11 place-items-center rounded-full border border-ivory/10 hover:border-gold/40" aria-label={t.account.nav.notifications}>
              <Bell className="size-[18px]" />
              {unread > 0 && <span className="absolute -end-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-gold text-[10px] font-bold text-ink">{unread}</span>}
            </Link>
          )}
        </div>
      </header>

      <main id="main" className="px-4 pb-[calc(96px+env(safe-area-inset-bottom))] pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">{children}</main>

      {/* mobile bottom tabs */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-gold/10 bg-navy-950/95 lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${mobileTabs.length}, minmax(0,1fr))` }}>
          {mobileTabs.map((it) => {
            const full = href(it.href);
            const active = it.href.split("/").length <= 2 ? pathname === full : pathname.startsWith(full);
            return (
              <Link key={it.href} href={full} className={cn("relative flex min-h-[60px] flex-col items-center justify-center gap-1 text-[10.5px] font-medium", active ? "text-gold-light" : "text-mist")}>
                {active && <motion.span layoutId="tab-active" className="absolute inset-x-4 top-0 h-0.5 rounded-full bg-gold" />}
                <span className="relative">
                  <it.icon className="size-5" />
                  {!!it.badge && <span className="absolute -end-2 -top-1.5 grid size-4 place-items-center rounded-full bg-gold text-[9px] font-bold text-ink">{it.badge}</span>}
                </span>
                <span className="max-w-full truncate px-1">{it.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <Drawer open={drawer} onClose={() => setDrawer(false)}>
        <button onClick={() => setDrawer(false)} className="absolute end-3 top-3 z-10 grid size-11 place-items-center rounded-full hover:bg-ivory/5" aria-label={t.nav.close}>
          <X className="size-5" />
        </button>
        {Sidebar}
      </Drawer>
    </div>
  );
}

/* ---------- shared dashboard pieces ---------- */
export function Kpi({ label, value, sub, icon: Icon, delay = 0 }: { label: string; value: React.ReactNode; sub?: React.ReactNode; icon: React.ComponentType<{ className?: string }>; delay?: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }} className="panel relative overflow-hidden p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs text-mist">{label}</p>
        <span className="grid size-9 place-items-center rounded-full bg-gold/10 text-gold"><Icon className="size-4" /></span>
      </div>
      <p className="mt-3 font-display text-3xl tabular-nums sm:text-[2.1rem]">{value}</p>
      {sub && <p className="mt-1 text-xs text-slate">{sub}</p>}
    </motion.div>
  );
}

export function Card({ title, action, children, className, bodyClass }: { title?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string; bodyClass?: string }) {
  return (
    <section className={cn("panel-solid overflow-hidden", className)}>
      {title && (
        <header className="flex min-h-14 items-center justify-between gap-3 border-b border-ivory/6 px-5">
          <h2 className="font-display text-lg">{title}</h2>
          {action}
        </header>
      )}
      <div className={cn("p-5", bodyClass)}>{children}</div>
    </section>
  );
}
