import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ATTENDANCE, TEAMS, USERS } from "@/lib/mock-data";
import { useMemo, useState } from "react";
import { Search, Download } from "lucide-react";

export const Route = createFileRoute("/attendance")({ component: AttendancePage });

const statusStyle: Record<string, string> = {
  Present: "bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.15_155)]",
  Late: "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]",
  Absent: "bg-destructive/10 text-destructive",
  Leave: "bg-primary/10 text-primary",
  Sick: "bg-muted text-muted-foreground",
  Excused: "bg-accent text-accent-foreground",
};

function AttendancePage() {
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("all");
  const filtered = useMemo(() =>
    ATTENDANCE.filter(a =>
      (team === "all" || a.team === team) &&
      (q === "" || a.userName.toLowerCase().includes(q.toLowerCase()))
    ), [q, team]);

  const rate = Math.round(100 * ATTENDANCE.filter(a => a.status === "Present" || a.status === "Late").length / ATTENDANCE.length);

  // Monthly calendar grid — attendance for USERS[0] as illustrative
  const days = Array.from({ length: 30 }, (_, i) => i + 1);
  const dayStatus = (d: number) => {
    const r = (d * 7) % 10;
    return r < 6 ? "Present" : r < 7 ? "Late" : r < 8 ? "Excused" : r < 9 ? "Leave" : "Absent";
  };

  const mostActive = [...USERS].sort((a,b) => b.attendanceRate - a.attendanceRate).slice(0, 5);
  const frequentAbsent = [...USERS].sort((a,b) => a.attendanceRate - b.attendanceRate).slice(0, 5);
  const teamRates = TEAMS.map(t => ({ team: t, rate: 75 + (t.length * 3) % 20 }));

  return (
    <AppShell>
      <PageHeader
        title="Attendance"
        description="Track daily presence, view monthly patterns and identify trends."
        actions={<Button variant="outline" className="rounded-2xl h-10"><Download className="size-4" /> Export</Button>}
      />

      <Tabs defaultValue="daily" className="space-y-4">
        <TabsList className="rounded-2xl h-11 bg-muted p-1">
          <TabsTrigger value="daily" className="rounded-xl px-4">Daily</TabsTrigger>
          <TabsTrigger value="monthly" className="rounded-xl px-4">Monthly</TabsTrigger>
          <TabsTrigger value="stats" className="rounded-xl px-4">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="daily">
          <Card className="p-4 md:p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="flex flex-wrap gap-2 mb-4">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Search members…" value={q} onChange={e => setQ(e.target.value)} className="pl-9 h-10 rounded-2xl" />
              </div>
              <Select value={team} onValueChange={setTeam}>
                <SelectTrigger className="w-[180px] h-10 rounded-2xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All teams</SelectItem>
                  {TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Member</TableHead>
                    <TableHead>Team</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Check In</TableHead>
                    <TableHead>Check Out</TableHead>
                    <TableHead>Hours</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.slice(0, 20).map(a => (
                    <TableRow key={a.id} className="hover:bg-muted/40">
                      <TableCell className="font-medium">{a.userName}</TableCell>
                      <TableCell className="text-muted-foreground">{a.team}</TableCell>
                      <TableCell className="text-muted-foreground">{a.date}</TableCell>
                      <TableCell>{a.checkIn ?? "—"}</TableCell>
                      <TableCell>{a.checkOut ?? "—"}</TableCell>
                      <TableCell>{a.hours || "—"}</TableCell>
                      <TableCell><Badge className={`rounded-full ${statusStyle[a.status]}`}>{a.status}</Badge></TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="monthly">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="mb-4">
              <div className="text-sm font-semibold">June 2026</div>
              <div className="text-xs text-muted-foreground">Attendance for Andrew Ssemakula · Administration</div>
            </div>
            <div className="grid grid-cols-7 gap-2 text-xs">
              {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
                <div key={d} className="text-center font-medium text-muted-foreground py-2">{d}</div>
              ))}
              {days.map(d => {
                const s = dayStatus(d);
                return (
                  <div key={d} className={`aspect-square rounded-2xl grid place-items-center font-medium ${statusStyle[s]} border border-transparent hover:border-primary/30 transition-all cursor-default`}>
                    {d}
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3 mt-6 pt-4 border-t border-border">
              {Object.keys(statusStyle).map(s => (
                <div key={s} className="flex items-center gap-2 text-xs">
                  <div className={`size-3 rounded-md ${statusStyle[s]}`} />{s}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="stats">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
              <div className="text-xs text-muted-foreground uppercase tracking-wide">Overall attendance</div>
              <div className="text-4xl font-semibold tracking-tight mt-2">{rate}%</div>
              <div className="mt-4 h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${rate}%` }} />
              </div>
            </Card>
            <Card className="p-6 rounded-3xl border-border/60 shadow-soft md:col-span-2">
              <div className="text-sm font-semibold mb-4">Team comparison</div>
              <div className="space-y-3">
                {teamRates.map(t => (
                  <div key={t.team}>
                    <div className="flex justify-between text-sm mb-1">
                      <span>{t.team}</span><span className="font-medium">{t.rate}%</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${t.rate}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
              <div className="text-sm font-semibold mb-4">Most active members</div>
              <div className="space-y-3">
                {mostActive.map(u => (
                  <div key={u.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-8 rounded-full bg-accent text-primary text-xs font-semibold grid place-items-center">{u.initials}</div>
                      <div className="text-sm truncate">{u.name}</div>
                    </div>
                    <Badge className="rounded-full bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.15_155)]">{u.attendanceRate}%</Badge>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="p-6 rounded-3xl border-border/60 shadow-soft md:col-span-2">
              <div className="text-sm font-semibold mb-4">Frequent absentees</div>
              <div className="space-y-3">
                {frequentAbsent.map(u => (
                  <div key={u.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="size-8 rounded-full bg-muted text-muted-foreground text-xs font-semibold grid place-items-center">{u.initials}</div>
                      <div className="text-sm truncate">{u.name} <span className="text-muted-foreground">· {u.team}</span></div>
                    </div>
                    <Badge className="rounded-full bg-destructive/10 text-destructive">{u.attendanceRate}%</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
