import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { REPORT_CATEGORIES, REPORT_PRIORITIES, REPORT_STATUSES, TEAMS } from "@/lib/mock-data";
import { reportsStore, logActivity, type ReportRecord } from "@/lib/data-service";
import { useCollection, newId } from "@/lib/store";
import { useMemo, useState, useEffect } from "react";
import { Plus, MapPin, MoreHorizontal, Pencil, Trash2, Search, MessageSquareWarning, X } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/suggestions")({ component: SuggestionsPage });

const statusStyle: Record<string, string> = {
  Submitted: "bg-muted text-foreground",
  Assigned: "bg-primary/10 text-primary",
  "In Progress": "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]",
  Resolved: "bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.15_155)]",
  Closed: "bg-muted text-muted-foreground",
};
const priStyle: Record<string, string> = {
  Low: "bg-muted text-muted-foreground",
  Medium: "bg-primary/10 text-primary",
  High: "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]",
  Critical: "bg-destructive/10 text-destructive",
};

type Form = {
  title: string;
  category: ReportRecord["category"];
  priority: ReportRecord["priority"];
  status: ReportRecord["status"];
  location: string;
  team: string;
  reportedBy: string;
  description: string;
  image?: string;
};

const empty: Form = {
  title: "", category: "Suggestion", priority: "Medium", status: "Submitted",
  location: "Main Shrine", team: "Administration", reportedBy: "Andrew Ssemakula",
  description: "", image: "",
};

function SuggestionsPage() {
  const reports = useCollection(reportsStore);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [pri, setPri] = useState("all");
  const [st, setSt] = useState("all");
  const [team, setTeam] = useState("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ReportRecord | null>(null);
  const [confirm, setConfirm] = useState<ReportRecord | null>(null);

  const filtered = useMemo(() =>
    reports.filter(r =>
      (q === "" || r.title.toLowerCase().includes(q.toLowerCase())) &&
      (cat === "all" || r.category === cat) &&
      (pri === "all" || r.priority === pri) &&
      (st === "all" || r.status === st) &&
      (team === "all" || r.team === team)
    ), [reports, q, cat, pri, st, team]);

  return (
    <AppShell>
      <PageHeader
        title="Suggestions & Reports"
        description="Submit and track suggestions, incidents and maintenance requests."
        actions={<Button className="rounded-2xl h-10" onClick={() => setCreating(true)}><Plus className="size-4" /> New report</Button>}
      />

      <Card className="p-4 md:p-6 rounded-3xl border-border/60 shadow-soft mb-4">
        <div className="flex flex-wrap gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search reports…" value={q} onChange={e => setQ(e.target.value)} className="pl-9 h-10 rounded-2xl" />
          </div>
          {[
            { v: cat, s: setCat, ph: "Category", opts: REPORT_CATEGORIES },
            { v: pri, s: setPri, ph: "Priority", opts: REPORT_PRIORITIES },
            { v: st, s: setSt, ph: "Status", opts: REPORT_STATUSES },
            { v: team, s: setTeam, ph: "Team", opts: TEAMS },
          ].map((f, i) => (
            <Select key={i} value={f.v} onValueChange={f.s as any}>
              <SelectTrigger className="w-[150px] h-10 rounded-2xl"><SelectValue placeholder={f.ph} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All {f.ph.toLowerCase()}</SelectItem>
                {(f.opts as readonly string[]).map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
              </SelectContent>
            </Select>
          ))}
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="rounded-3xl border-border/60 shadow-soft">
          <EmptyState icon={MessageSquareWarning} title="No reports match your filters" action={<Button className="rounded-2xl" onClick={() => setCreating(true)}><Plus className="size-4" /> New report</Button>} />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map(r => (
            <Card key={r.id} className="p-5 rounded-3xl border-border/60 shadow-soft hover:shadow-elevated transition-all hover:-translate-y-0.5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold">{r.title}</div>
                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                      <MapPin className="size-3" />{r.location} · {r.team}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={`rounded-full ${priStyle[r.priority]}`}>{r.priority}</Badge>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="rounded-full size-7"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-2xl">
                        <DropdownMenuItem onClick={() => setEditing(r)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setConfirm(r)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground mb-3">Reported by {r.reportedBy} · {r.date}</div>
                
                {(r as any).description && (
                  <p className="text-xs text-muted-foreground mb-3 whitespace-pre-wrap">{(r as any).description}</p>
                )}
                
                {(r as any).image && (
                  <div className="mb-3 rounded-2xl overflow-hidden max-h-48 border border-border">
                    <img src={(r as any).image} alt={r.title} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
              
              <div>
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="rounded-full">{r.category}</Badge>
                  <Badge className={`rounded-full ${statusStyle[r.status]}`}>{r.status}</Badge>
                </div>
                <div className="mt-4 flex items-center gap-1">
                  {REPORT_STATUSES.map((_s, i) => {
                    const idx = REPORT_STATUSES.indexOf(r.status);
                    const done = i <= idx;
                    return (
                      <div key={i} className="flex items-center gap-1 flex-1">
                        <div className={`size-2 rounded-full ${done ? "bg-primary" : "bg-muted"}`} />
                        {i < REPORT_STATUSES.length - 1 && <div className={`h-0.5 flex-1 ${i < idx ? "bg-primary" : "bg-muted"}`} />}
                      </div>
                    );
                  })}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ReportFormDialog open={creating || !!editing} editing={editing} onClose={() => { setCreating(false); setEditing(null); }} />

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title="Delete this report?"
        description={confirm?.title}
        destructive confirmLabel="Delete report"
        onConfirm={() => {
          if (!confirm) return;
          reportsStore.remove(confirm.id);
          logActivity("Andrew Ssemakula", `deleted report "${confirm.title}"`);
          toast.success("Report deleted");
          setConfirm(null);
        }}
      />
    </AppShell>
  );
}

function ReportFormDialog({ open, editing, onClose }: { open: boolean; editing: ReportRecord | null; onClose: () => void }) {
  const [form, setForm] = useState<Form>(empty);
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (editing) setForm({
      title: editing.title, category: editing.category, priority: editing.priority,
      status: editing.status, location: editing.location, team: editing.team, reportedBy: editing.reportedBy,
      description: (editing as any).description || "", image: (editing as any).image || "",
    });
    else setForm(empty);
    setErr({});
  }, [open, editing]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm(f => ({ ...f, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const submit = () => {
    const e: typeof err = {};
    if (!form.title.trim()) e.title = "Title required";
    if (!form.location.trim()) e.location = "Location required";
    setErr(e);
    if (Object.keys(e).length) return;

    if (editing) {
      reportsStore.update(editing.id, form);
      logActivity(form.reportedBy, `updated report "${form.title}"`);
      toast.success("Report updated");
    } else {
      reportsStore.add({ id: newId("R"), ...form, date: new Date().toISOString().slice(0, 10) });
      logActivity(form.reportedBy, `submitted report "${form.title}"`);
      toast.success("Report submitted");
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="rounded-3xl max-w-lg">
        <DialogHeader><DialogTitle>{editing ? "Edit report" : "Submit a report"}</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1.5 block">Title</Label>
            <Input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="rounded-2xl h-10" placeholder="Brief title" />
            {err.title && <div className="text-xs text-destructive mt-1">{err.title}</div>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Category</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v as any })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{REPORT_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Priority</Label>
              <Select value={form.priority} onValueChange={v => setForm({ ...form, priority: v as any })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{REPORT_PRIORITIES.map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v as any })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{REPORT_STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Team</Label>
              <Select value={form.team} onValueChange={v => setForm({ ...form, team: v })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label className="mb-1.5 block">Location</Label>
            <Input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className="rounded-2xl h-10" />
            {err.location && <div className="text-xs text-destructive mt-1">{err.location}</div>}
          </div>
          <div>
            <Label className="mb-1.5 block">Reported by</Label>
            <Input value={form.reportedBy} onChange={e => setForm({ ...form, reportedBy: e.target.value })} className="rounded-2xl h-10" />
          </div>
          <div>
            <Label className="mb-1.5 block">Description</Label>
            <Textarea 
              rows={3} 
              value={form.description} 
              onChange={e => setForm({ ...form, description: e.target.value })} 
              className="rounded-2xl" 
              placeholder="Add context (optional)…" 
            />
          </div>
          <div>
            <Label className="mb-1.5 block">Attach Image</Label>
            <Input 
              type="file" 
              accept="image/*" 
              onChange={handleImageChange} 
              className="rounded-2xl h-10 pt-1.5 cursor-pointer file:mr-4 file:py-0 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90" 
            />
            {form.image && (
              <div className="mt-2 relative size-20 rounded-2xl overflow-hidden border border-border">
                <img src={form.image} className="size-full object-cover" />
                <button 
                  type="button" 
                  onClick={() => setForm({ ...form, image: "" })} 
                  className="absolute top-1 right-1 bg-background/80 hover:bg-background rounded-full p-1 shadow-soft"
                >
                  <X className="size-3 text-foreground" />
                </button>
              </div>
            )}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-2xl" onClick={onClose}>Cancel</Button>
          <Button className="rounded-2xl" onClick={submit}>{editing ? "Save changes" : "Submit report"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
