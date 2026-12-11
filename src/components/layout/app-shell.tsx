"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Building2,
  ChevronLeft,
  LayoutDashboard,
  LogOut,
  Menu,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import type { CurrentUser } from "@/domain/auth";
import { signOut } from "@/infrastructure/auth/actions";
import { usePageMeta } from "@/components/layout/page-meta";
import { GroupePonceletLogo } from "@/components/shared/brand-mark";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard, exact: true },
  { href: "/entreprises", label: "Entreprises", icon: Building2, exact: false },
  { href: "/import", label: "Import CSV", icon: Upload, exact: false },
  { href: "/parametres", label: "Paramètres de notation", icon: SlidersHorizontal, exact: false },
] as const;

const COLLAPSE_KEY = "sidebar-collapsed";
const collapseListeners = new Set<() => void>();

function subscribeCollapsed(listener: () => void) {
  collapseListeners.add(listener);
  return () => {
    collapseListeners.delete(listener);
  };
}

function readCollapsed() {
  return window.localStorage.getItem(COLLAPSE_KEY) === "true";
}

function writeCollapsed(value: boolean) {
  window.localStorage.setItem(COLLAPSE_KEY, String(value));
  collapseListeners.forEach((listener) => listener());
}

export function AppShell({ user, children }: { user: CurrentUser; children: React.ReactNode }) {
  const pathname = usePathname();
  const { breadcrumbs } = usePageMeta();
  const collapsed = useSyncExternalStore(subscribeCollapsed, readCollapsed, () => false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuPath, setMenuPath] = useState(pathname);

  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMobileOpen(false);
  }

  function toggleCollapsed() {
    writeCollapsed(!collapsed);
  }

  return (
    <div className="flex h-svh overflow-hidden bg-background">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-card focus:px-3 focus:py-2"
      >
        Aller au contenu
      </a>
      <div className="hidden h-full shrink-0 md:block">
        <Sidebar
          user={user}
          pathname={pathname}
          collapsed={collapsed}
          onToggle={toggleCollapsed}
        />
      </div>
      {mobileOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-foreground/40"
            aria-label="Fermer le menu"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0">
            <Sidebar user={user} pathname={pathname} collapsed={false} onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      ) : null}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <AppHeader
          user={user}
          breadcrumbs={breadcrumbs}
          onOpenMenu={() => setMobileOpen(true)}
        />
        <main id="contenu" className="min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({
  user,
  pathname,
  collapsed,
  onToggle,
  onClose,
}: {
  user: CurrentUser;
  pathname: string;
  collapsed: boolean;
  onToggle?: () => void;
  onClose?: () => void;
}) {
  return (
    <aside
      className={cn(
        "relative flex h-full flex-col bg-sidebar text-sidebar-foreground",
        collapsed ? "w-16" : "w-64",
      )}
    >
      <div className={cn("px-3 py-4", collapsed && "hidden")}>
        <GroupePonceletLogo surface="dark" />
        {onClose ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="absolute top-3 right-3 text-sidebar-foreground hover:bg-sidebar-accent"
            aria-label="Fermer le menu"
            onClick={onClose}
          >
            <X />
          </Button>
        ) : null}
      </div>
      <nav aria-label="Navigation principale" className="flex flex-1 flex-col gap-1 px-2">
        {NAV_ITEMS.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-2 rounded-xl px-2 py-2 text-sm hover:bg-sidebar-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",
                active && "bg-sidebar-accent font-medium shadow-[inset_2px_0_0_0_var(--copper)]",
                collapsed && "justify-center",
              )}
            >
              <Icon aria-hidden="true" className="size-4 shrink-0" />
              {collapsed ? <span className="sr-only">{item.label}</span> : <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
      <div className="space-y-1 border-t border-sidebar-border p-3">
        {collapsed ? null : (
          <div className="mb-2 min-w-0 px-2">
            <p className="truncate text-sm">{user.displayName}</p>
            <p className="truncate text-[0.65rem] tracking-[0.14em] text-sidebar-foreground/60 uppercase">{user.entity.name}</p>
          </div>
        )}
        <Link
          href="/connexion"
          title="Changer de compte"
          aria-label="Changer de compte"
          className={cn(
            "flex items-center gap-2 px-2 py-1.5 text-xs text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sidebar-ring",
            collapsed && "justify-center",
          )}
        >
          <ArrowLeftRight aria-hidden="true" className="size-3.5 shrink-0" />
          {collapsed ? <span className="sr-only">Changer de compte</span> : "Changer de compte"}
        </Link>
        <form action={signOut}>
          <Button
            type="submit"
            variant="ghost"
            size={collapsed ? "icon-sm" : "sm"}
            className={cn(
              "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
              !collapsed && "w-full justify-start",
            )}
            aria-label="Quitter la session"
          >
            <LogOut aria-hidden="true" />
            {collapsed ? null : "Quitter"}
          </Button>
        </form>
        {onToggle ? (
          <Button
            type="button"
            variant="ghost"
            size={collapsed ? "icon-sm" : "sm"}
            className={cn(
              "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground",
              !collapsed && "w-full justify-start",
            )}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Déplier le menu" : "Réduire le menu"}
            onClick={onToggle}
          >
            <ChevronLeft aria-hidden="true" className={cn("transition-transform", collapsed && "rotate-180")} />
            {collapsed ? null : "Réduire"}
          </Button>
        ) : null}
      </div>
    </aside>
  );
}

function AppHeader({
  user,
  breadcrumbs,
  onOpenMenu,
}: {
  user: CurrentUser;
  breadcrumbs: { label: string; href?: string }[];
  onOpenMenu: () => void;
}) {
  const trail = breadcrumbs.length > 1 ? breadcrumbs : [];

  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/90 px-4 py-3 sm:px-6">
      <Button
        type="button"
        variant="outline"
        size="icon"
        className="md:hidden"
        aria-label="Ouvrir le menu"
        onClick={onOpenMenu}
      >
        <Menu />
      </Button>
      <div className="min-w-0 flex-1">
        {trail.length > 0 ? (
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            {trail.map((crumb, index) => {
              const last = index === trail.length - 1;
              return (
                <span key={`${crumb.label}-${index}`} className="flex items-center gap-1">
                  {index > 0 ? <span aria-hidden="true">·</span> : null}
                  {crumb.href && !last ? (
                    <Link href={crumb.href} className="hover:text-foreground hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className={last ? "font-medium text-foreground" : undefined}>{crumb.label}</span>
                  )}
                </span>
              );
            })}
          </nav>
        ) : null}
      </div>
      <div className="hidden items-center gap-3 sm:flex">
        <span className="text-[0.68rem] tracking-[0.16em] text-copper uppercase">{user.entity.code}</span>
        <span className="max-w-40 truncate text-sm">{user.displayName}</span>
      </div>
    </header>
  );
}
