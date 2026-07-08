import { Link, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import {
  LayoutDashboard, CalendarCheck, LogIn, Calendar, Users2, Users,
  MessageSquareWarning, Package, Wallet, Bell, FileBarChart, Settings,
  Search, ChevronsLeft, ChevronsRight, Menu, X, Sun, Moon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
  DropdownMenuRadioGroup, DropdownMenuRadioItem,
} from "@/components/ui/dropdown-menu";
import { useRole, ROLE_ACCESS } from "@/lib/role-context";
import { useTheme } from "@/lib/theme-context";
import type { Role } from "@/lib/mock-data";
import { notificationsStore } from "@/lib/data-service";
import { useCollection } from "@/lib/store";
import { ShrineLogo } from "@/components/logo";
import { cn } from "@/lib/utils";

const NAV = [
  { key: "dashboard", to: "/", label: "Dashboard", icon: LayoutDashboard },
  { key: "attendance", to: "/attendance", label: "Attendance", icon: CalendarCheck },
  { key: "checkin", to: "/checkin", label: "Check In / Out", icon: LogIn },
  { key: "calendar", to: "/calendar", label: "Calendar", icon: Calendar },
  { key: "teams", to: "/teams", label: "Teams", icon: Users2 },
  { key: "users", to: "/users", label: "Users", icon: Users },
  { key: "reports-inbox", to: "/suggestions", label: "Suggestions & Reports", icon: MessageSquareWarning },
  { key: "inventory", to: "/inventory", label: "Inventory", icon: Package },
  { key: "finance", to: "/finance", label: "Finance", icon: Wallet },
  { key: "notifications", to: "/notifications", label: "Notifications", icon: Bell },
  { key: "reports", to: "/reports", label: "Reports", icon: FileBarChart },
  { key: "settings", to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { role, setRole } = useRole();
  const { theme, toggleTheme } = useTheme();
  const pathname = useRouterState({ select: s => s.location.pathname });
  const allowed = ROLE_ACCESS[role];
  const notifications = useCollection(notificationsStore);
  const unread = notifications.filter(n => !n.read).length;

  const items = NAV.filter(n => allowed.includes(n.key));

  return (
    <div className="min-h-screen flex bg-background-base">
      {/* Sidebar - desktop */}
      <aside
        className={cn(
          "hidden md:flex fixed inset-y-0 left-0 z-30 flex-col bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-out",
          collapsed ? "w-[76px]" : "w-64",
        )}
      >
        <Link to="/" className="h-16 flex items-center gap-3 px-4 border-b border-sidebar-border hover:bg-muted/40 transition-colors">
          <ShrineLogo className="size-10" />
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">Munyonyo Martyrs Shrine</div>
              <div className="text-[11px] text-muted-foreground truncate">Operations</div>
            </div>
          )}
        </Link>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {items.map(item => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            const Icon = item.icon;
            return (
              <Link
                key={item.key}
                to={item.to}
                className={cn(
                  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "bg-accent text-accent-foreground shadow-soft"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )}
              >
                <Icon className="size-[18px] shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
                {!collapsed && item.key === "notifications" && unread > 0 && (
                  <Badge className="ml-auto bg-primary text-primary-foreground h-5 px-1.5 text-[10px]">{unread}</Badge>
                )}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <button
            onClick={() => setCollapsed(c => !c)}
            className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
          >
            {collapsed ? <ChevronsRight className="size-4" /> : <><ChevronsLeft className="size-4" /> Collapse</>}
          </button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-black/40 backdrop-blur-sm" onClick={() => setMobileOpen(false)}>
          <aside className="w-72 h-full bg-sidebar border-r border-sidebar-border flex flex-col animate-in slide-in-from-left duration-300" onClick={e => e.stopPropagation()}>
            <div className="h-16 flex items-center justify-between px-4 border-b border-sidebar-border">
              <div className="flex items-center gap-3">
                <ShrineLogo className="size-10" />
                <div className="text-sm font-semibold">Munyonyo Martyrs Shrine</div>
              </div>
              <button onClick={() => setMobileOpen(false)}><X className="size-5" /></button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {items.map(item => {
                const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.key}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium",
                      active ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-muted",
                    )}
                  >
                    <Icon className="size-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className={cn("flex-1 min-w-0 flex flex-col transition-all duration-300", collapsed ? "md:ml-[76px]" : "md:ml-64")}>
        <header className="sticky top-0 z-20 h-16 glass border-b border-border/60 flex items-center gap-3 px-4 md:px-6">
          <button className="md:hidden" onClick={() => setMobileOpen(true)}><Menu className="size-5" /></button>
          <div className="relative flex-1 max-w-md">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search users, teams, reports…"
              className="pl-9 h-10 rounded-2xl bg-muted/50 border-transparent focus-visible:bg-white dark:focus-visible:bg-zinc-800"
            />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="rounded-full hidden sm:flex text-xs font-medium">
                  {role}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl">
                <DropdownMenuLabel>Switch role (prototype)</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuRadioGroup value={role} onValueChange={v => setRole(v as Role)}>
                  {(["Super Admin","Team Leader","Finance Officer","Team Member"] as Role[]).map(r => (
                    <DropdownMenuRadioItem key={r} value={r}>{r}</DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="ghost" size="icon" className="rounded-full relative" aria-label="Notifications">
              <Bell className="size-5" />
              {unread > 0 && <span className="absolute top-2 right-2 size-2 rounded-full bg-primary" />}
            </Button>
            <Button onClick={toggleTheme} variant="ghost" size="icon" className="rounded-full" aria-label="Theme">
              {theme === "dark" ? <Moon className="size-5" /> : <Sun className="size-5" />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="size-9 rounded-full bg-gradient-to-br from-primary to-blue-400 text-white text-sm font-semibold grid place-items-center hover:scale-105 transition-transform">AN</button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl">
                <DropdownMenuLabel>
                  <div className="text-sm font-semibold">Andrew Ssemakula</div>
                  <div className="text-xs text-muted-foreground font-normal">andrew@munyonyo.org</div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Profile</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>Sign out</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 max-w-[1400px] w-full mx-auto animate-in fade-in duration-300">
          {children}
        </main>
      </div>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
      <div className="min-w-0">
        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground mt-1">{description}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}
