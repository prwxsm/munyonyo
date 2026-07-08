import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { checkinsStore, usersStore, logActivity, type CheckinRecord } from "@/lib/data-service";
import { useCollection, newId } from "@/lib/store";
import { LogIn, LogOut, Clock, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/components/stat-card";
import { useMemo, useState } from "react";

export const Route = createFileRoute("/checkin")({ component: CheckinPage });

function nowTime() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
}

function durationBetween(start: string, end: string) {
  const [h1, m1] = start.split(":").map(Number);
  const [h2, m2] = end.split(":").map(Number);
  const mins = Math.max(0, h2 * 60 + m2 - (h1 * 60 + m1));
  return `${Math.floor(mins/60)}h ${mins%60}m`;
}

function CheckinPage() {
  const checkins = useCollection(checkinsStore);
  const users = useCollection(usersStore);
  const [q, setQ] = useState("");
  const [dialog, setDialog] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [confirm, setConfirm] = useState<CheckinRecord | null>(null);

  const onSite = checkins.filter(c => !c.checkOutTime);
  const filtered = useMemo(() =>
    checkins.filter(c => q === "" || c.userName.toLowerCase().includes(q.toLowerCase())),
  [checkins, q]);

  const checkOut = (id: string) => {
    const c = checkins.find(x => x.id === id);
    if (!c) return;
    checkinsStore.update(id, { checkOutTime: nowTime() });
    logActivity(c.userName, "checked out");
    toast.success(`${c.userName} checked out`);
  };

  const doCheckin = () => {
    const u = users.find(x => x.id === selectedUserId);
    if (!u) { toast.error("Select a member"); return; }
    const existing = onSite.find(c => c.userId === u.id);
    if (existing) { toast.error(`${u.name} is already checked in`); return; }
    checkinsStore.add({
      id: newId("CI"),
      userId: u.id, userName: u.name, team: u.team, color: u.color, initials: u.initials,
      checkInTime: nowTime(), checkOutTime: null,
      date: new Date().toISOString().slice(0, 10),
    });
    logActivity(u.name, "checked in");
    toast.success(`${u.name} checked in`);
    setDialog(false); setSelectedUserId("");
  };

  return (
    <AppShell>
      <PageHeader
        title="Check In / Out"
        description="Live view of who's currently serving at the shrine."
        actions={<Button className="rounded-2xl h-10" onClick={() => setDialog(true)}><LogIn className="size-4" /> Check in member</Button>}
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Checked in today" value={checkins.length} icon={LogIn} tone="primary" />
        <StatCard label="Currently on site" value={onSite.length} icon={Clock} tone="success" />
        <StatCard label="Total members" value={users.length} icon={Clock} tone="default" />
        <StatCard label="Avg. hours served" value="4.8h" icon={Clock} tone="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2 p-6 rounded-3xl border-border/60 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-semibold">Today's records</div>
              <div className="text-xs text-muted-foreground">All check-ins and check-outs</div>
            </div>
            <div className="relative w-56">
              <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input placeholder="Search…" value={q} onChange={e => setQ(e.target.value)} className="pl-9 h-9 rounded-2xl" />
            </div>
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={Clock} title="No check-ins yet" description="Check in a member to see them here." />
          ) : (
            <div className="space-y-2">
              {filtered.map(c => {
                const active = !c.checkOutTime;
                return (
                  <div key={c.id} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-muted/50 transition-colors">
                    <div className="size-10 rounded-full text-white font-semibold grid place-items-center shrink-0" style={{ background: c.color }}>{c.initials}</div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{c.userName}</div>
                      <div className="text-xs text-muted-foreground">{c.team}</div>
                    </div>
                    <div className="hidden sm:block text-center px-3">
                      <div className="text-xs text-muted-foreground">In</div>
                      <div className="text-sm font-medium">{c.checkInTime}</div>
                    </div>
                    <div className="hidden sm:block text-center px-3">
                      <div className="text-xs text-muted-foreground">Out</div>
                      <div className="text-sm font-medium text-muted-foreground">{c.checkOutTime ?? "—"}</div>
                    </div>
                    <div className="text-center px-3">
                      <div className="text-xs text-muted-foreground">Hours</div>
                      <div className="text-sm font-medium">{c.checkOutTime ? durationBetween(c.checkInTime, c.checkOutTime) : "—"}</div>
                    </div>
                    {active ? (
                      <Button size="sm" variant="outline" className="rounded-full" onClick={() => checkOut(c.id)}><LogOut className="size-3.5" /> Out</Button>
                    ) : (
                      <Badge variant="secondary" className="rounded-full">Done</Badge>
                    )}
                    <Button size="icon" variant="ghost" className="rounded-full" onClick={() => setConfirm(c)}><Trash2 className="size-4" /></Button>
                  </div>
                );
              })}
            </div>
          )}
        </Card>

        <Card className="p-6 rounded-3xl border-border/60 shadow-soft h-fit">
          <div className="flex items-center gap-2 mb-4">
            <span className="size-2 rounded-full bg-[oklch(0.5_0.15_155)] animate-pulse" />
            <div className="text-sm font-semibold">Currently on site</div>
          </div>
          <div className="text-4xl font-semibold tracking-tight mb-1">{onSite.length}</div>
          <div className="text-xs text-muted-foreground mb-6">Members serving right now</div>
          <div className="flex -space-x-2 mb-4">
            {onSite.slice(0, 8).map(c => (
              <div key={c.id} className="size-9 rounded-full text-white text-xs font-semibold grid place-items-center ring-2 ring-white" style={{ background: c.color }}>{c.initials}</div>
            ))}
            {onSite.length > 8 && <div className="size-9 rounded-full bg-muted text-muted-foreground text-xs font-semibold grid place-items-center ring-2 ring-white">+{onSite.length - 8}</div>}
          </div>
          <Button className="w-full rounded-2xl" onClick={() => setDialog(true)}><Plus className="size-4" /> Check in member</Button>
        </Card>
      </div>

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent className="rounded-3xl">
          <DialogHeader><DialogTitle>Check in a member</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <Label className="mb-1.5 block">Member</Label>
              <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue placeholder="Select member" /></SelectTrigger>
                <SelectContent>
                  {users.filter(u => u.status !== "Inactive").map(u => (
                    <SelectItem key={u.id} value={u.id}>{u.name} · {u.team}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="text-xs text-muted-foreground">Check-in time will be set to now ({nowTime()}).</div>
          </div>
          <DialogFooter>
            <Button variant="outline" className="rounded-2xl" onClick={() => setDialog(false)}>Cancel</Button>
            <Button className="rounded-2xl" onClick={doCheckin}><LogIn className="size-4" /> Check in</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title="Remove this check-in record?"
        destructive confirmLabel="Delete record"
        onConfirm={() => {
          if (!confirm) return;
          checkinsStore.remove(confirm.id);
          toast.success("Record deleted");
          setConfirm(null);
        }}
      />
    </AppShell>
  );
}
