import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Users, Users2, CalendarCheck, LogIn, MessageSquareWarning,
  Package, Wallet, CalendarDays, Plus, ArrowUpRight,
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from "recharts";
import { ATTENDANCE_TREND } from "@/lib/mock-data";
import {
  usersStore, teamsStore, attendanceStore, checkinsStore, reportsStore,
  inventoryStore, financeStore, eventsStore, activitiesStore, relativeTime,
} from "@/lib/data-service";
import { useCollection } from "@/lib/store";
import { useRole, ROLE_ACCESS } from "@/lib/role-context";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({ component: Dashboard });

function Dashboard() {
  const { role } = useRole();
  const allowed = ROLE_ACCESS[role];

  const users = useCollection(usersStore);
  const teams = useCollection(teamsStore);
  const attendance = useCollection(attendanceStore);
  const checkins = useCollection(checkinsStore);
  const reports = useCollection(reportsStore);
  const inventory = useCollection(inventoryStore);
  const finance = useCollection(financeStore);
  const events = useCollection(eventsStore);
  const activities = useCollection(activitiesStore);

  const today = new Date().toISOString().slice(0, 10);
  const todayAtt = attendance.filter(a => a.date === today).length;
  const onSite = checkins.filter(c => !c.checkOutTime).length;
  const openReports = reports.filter(r => r.status !== "Resolved" && r.status !== "Closed").length;
  const lowStock = inventory.filter(i => i.status !== "Healthy").length;
  const monthly = finance[finance.length - 1]?.total ?? 0;

  const allStats = [
    { label: "Total Users", value: users.length, icon: Users, tone: "primary" as const, trend: 4, module: "users" },
    { label: "Teams", value: teams.length, icon: Users2, tone: "default" as const, module: "teams" },
    { label: "Attendance Today", value: todayAtt, icon: CalendarCheck, tone: "success" as const, trend: 6, module: "attendance" },
    { label: "Currently Checked In", value: onSite, icon: LogIn, tone: "primary" as const, module: "checkin" },
    { label: "Open Reports", value: openReports, icon: MessageSquareWarning, tone: "warning" as const, module: "reports-inbox" },
    { label: "Inventory Alerts", value: lowStock, icon: Package, tone: "destructive" as const, module: "inventory" },
    { label: "Monthly Collections", value: `UGX ${(monthly/1e6).toFixed(1)}M`, icon: Wallet, tone: "success" as const, trend: 8, module: "finance" },
    { label: "Upcoming Events", value: events.length, icon: CalendarDays, tone: "default" as const, module: "calendar" },
  ];

  const stats = allStats.filter(s => allowed.includes(s.module));

  const financeSeries = finance.map(f => ({ month: f.month, value: Math.round(f.total / 1e6) }));

  const filterActivity = (act: typeof activities[number]) => {
    const action = act.action.toLowerCase();
    if (action.includes("collection") || action.includes("finance")) {
      return allowed.includes("finance");
    }
    if (action.includes("member") || action.includes("user")) {
      return allowed.includes("users") || allowed.includes("teams");
    }
    if (action.includes("rehearsal") || action.includes("event") || action.includes("photo")) {
      return allowed.includes("calendar");
    }
    if (action.includes("report") || action.includes("suggestion")) {
      return allowed.includes("reports-inbox");
    }
    if (action.includes("check") || action.includes("attendance")) {
      return allowed.includes("checkin") || allowed.includes("attendance");
    }
    return true; // default fallback
  };

  const recentActivities = [...activities]
    .sort((a, b) => b.timestamp - a.timestamp)
    .filter(filterActivity)
    .slice(0, 6);

  const showAttendanceTrend = allowed.includes("attendance");
  const showFinanceTrend = allowed.includes("finance");

  const showRecentReports = allowed.includes("reports-inbox");
  const showLowStockAlerts = allowed.includes("inventory");
  const showRecentActivity = true; // visible to all, but filtered above!

  const showUpcomingEvents = allowed.includes("calendar");

  const quickActions = [
    { label: "Check In", to: "/checkin", icon: LogIn, module: "checkin" },
    { label: "New Report", to: "/suggestions", icon: MessageSquareWarning, module: "reports-inbox" },
    { label: "Add Event", to: "/calendar", icon: CalendarDays, module: "calendar" },
    { label: "Add User", to: "/users", icon: Users, module: "users" },
    { label: "Inventory", to: "/inventory", icon: Package, module: "inventory" },
    { label: "Collections", to: "/finance", icon: Wallet, module: "finance" },
  ].filter(a => allowed.includes(a.module));

  const visibleWidgetsCount = (showRecentActivity ? 1 : 0) + (showRecentReports ? 1 : 0) + (showLowStockAlerts ? 1 : 0);

  return (
    <AppShell>
      <PageHeader
        title="Welcome back, Andrew"
        description="Here's what's happening across the shrine today."
        actions={
          allowed.includes("calendar") ? (
            <Link to="/calendar">
              <Button className="rounded-2xl h-10">
                <Plus className="size-4" /> New event
              </Button>
            </Link>
          ) : null
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>

      {(showAttendanceTrend || showFinanceTrend) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
          {showAttendanceTrend && (
            <Card className={cn(
              "p-6 rounded-3xl border-border/60 shadow-soft",
              showFinanceTrend ? "lg:col-span-2" : "lg:col-span-3"
            )}>
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-sm font-semibold">Attendance trend</div>
                  <div className="text-xs text-muted-foreground">Last 14 days · daily attendance rate</div>
                </div>
                <Badge variant="secondary" className="rounded-full">Live</Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={ATTENDANCE_TREND}>
                    <defs>
                      <linearGradient id="att" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563EB" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#2563EB" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEE" vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} stroke="#999" />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#999" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee", boxShadow: "0 10px 30px -10px rgba(0,0,0,0.1)" }} />
                    <Area type="monotone" dataKey="rate" stroke="#2563EB" strokeWidth={2.5} fill="url(#att)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}

          {showFinanceTrend && (
            <Card className={cn(
              "p-6 rounded-3xl border-border/60 shadow-soft",
              showAttendanceTrend ? "lg:col-span-1" : "lg:col-span-3"
            )}>
              <div className="text-sm font-semibold mb-1">Finance trend</div>
              <div className="text-xs text-muted-foreground mb-4">Monthly, in UGX millions</div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={financeSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#EEE" vertical={false} />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} stroke="#999" />
                    <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#999" />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }} />
                    <Line type="monotone" dataKey="value" stroke="#059669" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {showRecentActivity && (
          <Card className={cn(
            "p-6 rounded-3xl border-border/60 shadow-soft",
            visibleWidgetsCount === 3 ? "lg:col-span-1" : visibleWidgetsCount === 2 ? "lg:col-span-2" : "lg:col-span-3"
          )}>
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-semibold">Recent activity</div>
              <Badge variant="secondary" className="rounded-full text-[10px]">Live</Badge>
            </div>
            {recentActivities.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6">No activity yet</div>
            ) : (
              <div className="space-y-4">
                {recentActivities.map(a => (
                  <div key={a.id} className="flex items-start gap-3">
                    <div className="size-8 rounded-full bg-accent text-primary text-xs font-semibold grid place-items-center shrink-0">
                      {a.user.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm"><span className="font-medium">{a.user}</span> <span className="text-muted-foreground">{a.action}</span></div>
                      <div className="text-xs text-muted-foreground mt-0.5">{relativeTime(a.timestamp)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {showRecentReports && (
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-semibold">Recent reports</div>
              <Link to="/suggestions" className="text-xs text-primary hover:underline">Open</Link>
            </div>
            {reports.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6">No reports yet</div>
            ) : (
              <div className="space-y-3">
                {reports.slice(0, 5).map(r => (
                  <div key={r.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{r.title}</div>
                      <div className="text-xs text-muted-foreground">{r.team} · {r.location}</div>
                    </div>
                    <StatusBadge status={r.status} />
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        {showLowStockAlerts && (
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-semibold">Low stock alerts</div>
              <Link to="/inventory" className="text-xs text-primary hover:underline">Inventory</Link>
            </div>
            {inventory.filter(i => i.status !== "Healthy").length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6">All stock is healthy</div>
            ) : (
              <div className="space-y-3">
                {inventory.filter(i => i.status !== "Healthy").slice(0, 5).map(i => (
                  <div key={i.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{i.item}</div>
                      <div className="text-xs text-muted-foreground">{i.category}</div>
                    </div>
                    <Badge className={i.status === "Out of Stock" ? "bg-destructive/10 text-destructive rounded-full" : "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)] rounded-full"}>
                      {i.quantity} {i.unit}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {showUpcomingEvents && (
          <Card className="lg:col-span-2 p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="flex items-center justify-between mb-4">
              <div className="text-sm font-semibold">Upcoming events</div>
              <Link to="/calendar" className="text-xs text-primary hover:underline">Calendar</Link>
            </div>
            {events.length === 0 ? (
              <div className="text-xs text-muted-foreground text-center py-6">No upcoming events</div>
            ) : (
              <div className="space-y-3">
                {events.slice(0, 5).map(e => (
                  <div key={e.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-muted/60 transition-colors">
                    <div className="text-center shrink-0 w-14">
                      <div className="text-xs text-muted-foreground">{e.date.slice(5)}</div>
                      <div className="text-lg font-semibold">{e.time}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{e.title}</div>
                      <div className="text-xs text-muted-foreground">{e.team} · {e.location}</div>
                    </div>
                    <Button variant="ghost" size="icon" className="rounded-full"><ArrowUpRight className="size-4" /></Button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}

        <Card className={cn(
          "p-6 rounded-3xl border-border/60 shadow-soft",
          showUpcomingEvents ? "lg:col-span-1" : "lg:col-span-3"
        )}>
          <div className="text-sm font-semibold mb-4">Quick actions</div>
          <div className={cn(
            "grid gap-2",
            showUpcomingEvents ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-6"
          )}>
            {quickActions.map(a => (
              <Link key={a.label} to={a.to} className="flex flex-col items-start gap-2 p-3 rounded-2xl border border-border/60 hover:border-primary/30 hover:bg-accent transition-all">
                <a.icon className="size-5 text-primary" />
                <div className="text-xs font-medium">{a.label}</div>
              </Link>
            ))}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Submitted: "bg-muted text-foreground",
    Assigned: "bg-primary/10 text-primary",
    "In Progress": "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]",
    Resolved: "bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.15_155)]",
    Closed: "bg-muted text-muted-foreground",
  };
  return <Badge className={`rounded-full ${map[status] || "bg-muted"}`}>{status}</Badge>;
}
