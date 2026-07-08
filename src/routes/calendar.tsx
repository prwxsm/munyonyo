import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { eventsStore, logActivity, type EventRecord } from "@/lib/data-service";
import { useCollection, newId } from "@/lib/store";
import { TEAMS } from "@/lib/mock-data";
import { ChevronLeft, ChevronRight, Plus, MoreHorizontal, Pencil, Trash2, CalendarDays } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/calendar")({ component: CalendarPage });

const COLORS = ["bg-primary/15 text-primary","bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.15_155)]","bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]","bg-destructive/10 text-destructive","bg-accent text-accent-foreground"];

type Form = { title: string; date: string; time: string; location: string; team: string };
const empty: Form = { title: "", date: new Date().toISOString().slice(0,10), time: "09:00", location: "Main Shrine", team: "Administration" };

function CalendarPage() {
  const events = useCollection(eventsStore);
  const [view, setView] = useState<"month"|"week"|"day">("month");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<EventRecord | null>(null);
  const [confirm, setConfirm] = useState<EventRecord | null>(null);

  const days = Array.from({ length: 35 }, (_, i) => i - 3);

  return (
    <AppShell>
      <PageHeader
        title="Calendar"
        description="Events, rehearsals and team schedules across the shrine."
        actions={<Button className="rounded-2xl h-10" onClick={() => setCreating(true)}><Plus className="size-4" /> New event</Button>}
      />

      <Card className="p-4 md:p-6 rounded-3xl border-border/60 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="rounded-full"><ChevronLeft className="size-4" /></Button>
            <div className="text-lg font-semibold">June 2026</div>
            <Button variant="ghost" size="icon" className="rounded-full"><ChevronRight className="size-4" /></Button>
          </div>
          <Tabs value={view} onValueChange={v => setView(v as any)}>
            <TabsList className="rounded-2xl h-10 bg-muted p-1">
              <TabsTrigger value="month" className="rounded-xl px-4">Month</TabsTrigger>
              <TabsTrigger value="week" className="rounded-xl px-4">Week</TabsTrigger>
              <TabsTrigger value="day" className="rounded-xl px-4">Day</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {view === "month" && (
          <div className="grid grid-cols-7 gap-2">
            {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d => (
              <div key={d} className="text-xs font-medium text-muted-foreground text-center py-2">{d}</div>
            ))}
            {days.map((d, i) => {
              const inMonth = d > 0 && d <= 30;
              const evs = events.filter((_, k) => (k * 3 + 1) % 30 === d);
              return (
                <div key={i} className={`min-h-[100px] rounded-2xl p-2 border border-border/50 hover:border-primary/30 transition-all ${inMonth ? "bg-white dark:bg-card" : "bg-muted/30 text-muted-foreground"}`}>
                  <div className="text-xs font-medium mb-1">{inMonth ? d : ""}</div>
                  <div className="space-y-1">
                    {evs.slice(0, 2).map((e, k) => (
                      <button key={e.id} onClick={() => setEditing(e)} className={`w-full text-left text-[10px] font-medium px-1.5 py-0.5 rounded-md truncate ${COLORS[k % COLORS.length]}`}>
                        {e.time} {e.title}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {view !== "month" && (
          events.length === 0 ? (
            <EmptyState icon={CalendarDays} title="No events yet" action={<Button className="rounded-2xl" onClick={() => setCreating(true)}><Plus className="size-4" /> New event</Button>} />
          ) : (
            <div className="space-y-2">
              {events.map((e, i) => (
                <div key={e.id} className="flex items-center gap-4 p-4 rounded-2xl hover:bg-muted/50 transition-colors">
                  <div className={`w-1.5 h-10 rounded-full ${["bg-primary","bg-green-500","bg-orange-500","bg-red-500"][i%4]}`} />
                  <div className="text-center w-14">
                    <div className="text-xs text-muted-foreground">{e.date.slice(5)}</div>
                    <div className="text-lg font-semibold">{e.time}</div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium">{e.title}</div>
                    <div className="text-xs text-muted-foreground">{e.location}</div>
                  </div>
                  <Badge variant="secondary" className="rounded-full">{e.team}</Badge>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="rounded-full"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-2xl">
                      <DropdownMenuItem onClick={() => setEditing(e)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => setConfirm(e)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ))}
            </div>
          )
        )}
      </Card>

      <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
          <div className="flex items-center justify-between mb-4">
            <div className="text-sm font-semibold">Upcoming this week</div>
            <Button variant="ghost" size="sm" className="rounded-full" onClick={() => setCreating(true)}><Plus className="size-3.5" /> Add</Button>
          </div>
          {events.length === 0 ? (
            <div className="text-xs text-muted-foreground text-center py-6">No events</div>
          ) : (
            <div className="space-y-3">
              {events.slice(0, 5).map(e => (
                <button key={e.id} onClick={() => setEditing(e)} className="w-full flex items-center gap-3 text-sm text-left hover:bg-muted/50 -mx-2 px-2 py-1.5 rounded-xl transition-colors">
                  <div className="size-2 rounded-full bg-primary" />
                  <div className="flex-1 min-w-0 truncate">{e.title}</div>
                  <div className="text-xs text-muted-foreground">{e.date}</div>
                </button>
              ))}
            </div>
          )}
        </Card>
        <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
          <div className="text-sm font-semibold mb-4">On leave</div>
          <div className="space-y-3">
            {["Ruth Nalubega — Jun 12–15","David Kizza — Jun 18","Mary Namugga — Jun 22–24"].map(l => (
              <div key={l} className="flex items-center gap-3 text-sm">
                <div className="size-2 rounded-full bg-[oklch(0.75_0.17_60)]" />
                <div>{l}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <EventFormDialog open={creating || !!editing} editing={editing} onClose={() => { setCreating(false); setEditing(null); }} />

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title="Delete this event?"
        description={confirm?.title}
        destructive confirmLabel="Delete event"
        onConfirm={() => {
          if (!confirm) return;
          eventsStore.remove(confirm.id);
          logActivity("Andrew Ssemakula", `deleted event "${confirm.title}"`);
          toast.success("Event deleted");
          setConfirm(null);
        }}
      />
    </AppShell>
  );
}

function EventFormDialog({ open, editing, onClose }: { open: boolean; editing: EventRecord | null; onClose: () => void }) {
  const [form, setForm] = useState<Form>(empty);
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (editing) setForm({ title: editing.title, date: editing.date, time: editing.time, location: editing.location, team: editing.team });
    else setForm(empty);
    setErr({});
  }, [open, editing]);

  const submit = () => {
    const e: typeof err = {};
    if (!form.title.trim()) e.title = "Title required";
    if (!form.date) e.date = "Date required";
    setErr(e);
    if (Object.keys(e).length) return;

    if (editing) {
      eventsStore.update(editing.id, form as any);
      logActivity("Andrew Ssemakula", `updated event "${form.title}"`);
      toast.success("Event updated");
    } else {
      eventsStore.add({ id: newId("E"), ...form } as any);
      logActivity("Andrew Ssemakula", `created event "${form.title}"`);
      toast.success("Event created");
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>{editing ? "Edit event" : "New event"}</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1.5 block">Title</Label>
            <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="rounded-2xl h-10" />
            {err.title && <div className="text-xs text-destructive mt-1">{err.title}</div>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Date</Label>
              <Input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} className="rounded-2xl h-10" />
              {err.date && <div className="text-xs text-destructive mt-1">{err.date}</div>}
            </div>
            <div>
              <Label className="mb-1.5 block">Time</Label>
              <Input type="time" value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className="rounded-2xl h-10" />
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block">Location</Label>
            <Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className="rounded-2xl h-10" />
          </div>
          <div>
            <Label className="mb-1.5 block">Team</Label>
            <Select value={form.team} onValueChange={v => setForm({ ...form, team: v })}>
              <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
              <SelectContent>{TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-2xl" onClick={onClose}>Cancel</Button>
          <Button className="rounded-2xl" onClick={submit}>{editing ? "Save changes" : "Create event"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
