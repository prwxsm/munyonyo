import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { FINANCE_MONTHLY, ATTENDANCE_TREND, TEAMS_DATA, INVENTORY } from "@/lib/mock-data";
import { Download } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";

export const Route = createFileRoute("/reports")({ component: ReportsPage });

function ReportsPage() {
  const inventoryByCat = Object.entries(
    INVENTORY.reduce<Record<string, number>>((a, i) => { a[i.category] = (a[i.category] || 0) + i.quantity; return a; }, {})
  ).map(([name, value]) => ({ name, value }));
  const teamPerf = TEAMS_DATA.map(t => ({ name: t.name, Attendance: t.attendanceRate, Projects: t.activeProjects * 10 }));
  const COLORS = ["#2563EB","#059669","#D97706","#7C3AED","#DC2626","#0891B2"];

  return (
    <AppShell>
      <PageHeader
        title="Reports"
        description="Analytical reports across attendance, finance, teams and inventory."
        actions={<Button className="rounded-2xl h-10"><Download className="size-4" /> Download PDF</Button>}
      />

      <Tabs defaultValue="attendance">
        <TabsList className="rounded-2xl h-11 bg-muted p-1 mb-4">
          <TabsTrigger value="attendance" className="rounded-xl px-4">Attendance</TabsTrigger>
          <TabsTrigger value="finance" className="rounded-xl px-4">Finance</TabsTrigger>
          <TabsTrigger value="teams" className="rounded-xl px-4">Team performance</TabsTrigger>
          <TabsTrigger value="inventory" className="rounded-xl px-4">Inventory</TabsTrigger>
        </TabsList>

        <TabsContent value="attendance">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="text-sm font-semibold mb-4">Attendance rate — last 14 days</div>
            <div className="h-80">
              <ResponsiveContainer><AreaChart data={ATTENDANCE_TREND}>
                <defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563EB" stopOpacity={0.4}/><stop offset="100%" stopColor="#2563EB" stopOpacity={0}/></linearGradient></defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE" vertical={false}/>
                <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={11} stroke="#999"/>
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#999"/>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }}/>
                <Area type="monotone" dataKey="rate" stroke="#2563EB" strokeWidth={2.5} fill="url(#a)"/>
              </AreaChart></ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="finance">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="text-sm font-semibold mb-4">Collections by month (UGX M)</div>
            <div className="h-80">
              <ResponsiveContainer><BarChart data={FINANCE_MONTHLY.map(f => ({ month: f.month, total: Math.round(f.total/1e6) }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE" vertical={false}/>
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11}/>
                <YAxis tickLine={false} axisLine={false} fontSize={11}/>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }}/>
                <Bar dataKey="total" fill="#2563EB" radius={[8,8,0,0]}/>
              </BarChart></ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="teams">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="text-sm font-semibold mb-4">Team performance</div>
            <div className="h-80">
              <ResponsiveContainer><BarChart data={teamPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE" vertical={false}/>
                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11}/>
                <YAxis tickLine={false} axisLine={false} fontSize={11}/>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }}/>
                <Legend iconType="circle" wrapperStyle={{fontSize:12}}/>
                <Bar dataKey="Attendance" fill="#2563EB" radius={[8,8,0,0]}/>
                <Bar dataKey="Projects" fill="#059669" radius={[8,8,0,0]}/>
              </BarChart></ResponsiveContainer>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="inventory">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="text-sm font-semibold mb-4">Inventory quantity by category</div>
            <div className="h-80 grid md:grid-cols-2 gap-6 items-center">
              <ResponsiveContainer><PieChart>
                <Pie data={inventoryByCat} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100} paddingAngle={3}>
                  {inventoryByCat.map((_, i) => <Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }}/>
              </PieChart></ResponsiveContainer>
              <div className="space-y-2">
                {inventoryByCat.map((c, i) => (
                  <div key={c.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2"><div className="size-2.5 rounded-full" style={{ background: COLORS[i%COLORS.length] }}/><span>{c.name}</span></div>
                    <span className="font-medium">{c.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
