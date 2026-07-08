import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { teamsStore, logActivity, usersStore, type TeamRecord } from "@/lib/data-service";
import { useCollection, newId } from "@/lib/store";
import { Plus, ArrowUpRight, MoreHorizontal, Pencil, Trash2, Users2, Search } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/teams")({ component: TeamsPage });

type Form = { name: string; leader: string; description: string; activeProjects: number };
const empty: Form = { name: "", leader: "", description: "", activeProjects: 0 };

function TeamsPage() {
  const teams = useCollection(teamsStore);
  const users = useCollection(usersStore);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<TeamRecord | null>(null);
  const [confirm, setConfirm] = useState<TeamRecord | null>(null);

  const filtered = useMemo(() =>
    teams.filter(t => q === "" || t.name.toLowerCase().includes(q.toLowerCase()) || t.leader.toLowerCase().includes(q.toLowerCase())),
  [teams, q]);

  const teamMemberCount = (name: string) => users.filter(u => u.team === name).length;

  return (
    <AppShell>
      <PageHeader
        title="Teams"
        description="Ministries and operational teams across the shrine."
        actions={<Button className="rounded-2xl h-10" onClick={() => setCreating(true)}><Plus className="size-4" /> New team</Button>}
      />

      <Card className="p-4 rounded-3xl border-border/60 shadow-soft mb-4">
        <div className="relative max-w-md">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search teams…" value={q} onChange={e => setQ(e.target.value)} className="pl-9 h-10 rounded-2xl" />
        </div>
      </Card>

      {filtered.length === 0 ? (
        <Card className="rounded-3xl border-border/60 shadow-soft">
          <EmptyState icon={Users2} title="No teams yet" description="Create your first team to organize members." action={<Button onClick={() => setCreating(true)} className="rounded-2xl"><Plus className="size-4" /> New team</Button>} />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(t => {
            const members = teamMemberCount(t.name) || t.members;
            return (
              <Card key={t.id} className="p-6 rounded-3xl border-border/60 shadow-soft hover:shadow-elevated transition-all duration-300 hover:-translate-y-0.5">
                <div className="flex items-start justify-between mb-4">
                  <div className="min-w-0">
                    <div className="text-lg font-semibold tracking-tight truncate">{t.name}</div>
                    <div className="text-xs text-muted-foreground mt-1">Led by {t.leader}</div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full"><MoreHorizontal className="size-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-2xl">
                      <DropdownMenuItem onClick={() => setEditing(t)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive" onClick={() => setConfirm(t)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-sm text-muted-foreground mb-5 line-clamp-2 min-h-[40px]">{t.description}</p>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-2xl bg-muted p-3">
                    <div className="text-lg font-semibold">{members}</div>
                    <div className="text-[10px] text-muted-foreground uppercase mt-0.5">Members</div>
                  </div>
                  <div className="rounded-2xl bg-muted p-3">
                    <div className="text-lg font-semibold">{t.attendanceRate}%</div>
                    <div className="text-[10px] text-muted-foreground uppercase mt-0.5">Attend.</div>
                  </div>
                  <div className="rounded-2xl bg-muted p-3">
                    <div className="text-lg font-semibold">{t.activeProjects}</div>
                    <div className="text-[10px] text-muted-foreground uppercase mt-0.5">Projects</div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between">
                  <div className="flex -space-x-2">
                    {Array.from({ length: Math.min(5, members) }).map((_, i) => (
                      <div key={i} className="size-7 rounded-full ring-2 ring-white text-white text-[10px] font-semibold grid place-items-center" style={{ background: `hsl(${(i*70 + t.name.length*30)%360} 70% 55%)` }}>
                        {String.fromCharCode(65+i)}
                      </div>
                    ))}
                  </div>
                  <Badge variant="secondary" className="rounded-full">Active <ArrowUpRight className="size-3 ml-1" /></Badge>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <TeamFormDialog open={creating || !!editing} editing={editing} onClose={() => { setCreating(false); setEditing(null); }} />

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title={`Delete ${confirm?.name}?`}
        description="Removing a team does not delete its members."
        destructive
        confirmLabel="Delete team"
        onConfirm={() => {
          if (!confirm) return;
          teamsStore.remove(confirm.id);
          logActivity("Andrew Ssemakula", `deleted team ${confirm.name}`);
          toast.success(`${confirm.name} deleted`);
          setConfirm(null);
        }}
      />
    </AppShell>
  );
}

function TeamFormDialog({ open, editing, onClose }: { open: boolean; editing: TeamRecord | null; onClose: () => void }) {
  const [form, setForm] = useState<Form>(empty);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (editing) setForm({ name: editing.name, leader: editing.leader, description: editing.description, activeProjects: editing.activeProjects });
    else setForm(empty);
    setErrors({});
  }, [open, editing]);

  const submit = () => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.leader.trim()) e.leader = "Leader is required";
    setErrors(e);
    if (Object.keys(e).length) return;

    if (editing) {
      teamsStore.update(editing.id, form);
      logActivity("Andrew Ssemakula", `updated team ${form.name}`);
      toast.success("Team updated");
    } else {
      teamsStore.add({ id: newId("T"), members: 0, attendanceRate: 100, ...form });
      logActivity("Andrew Ssemakula", `created team ${form.name}`);
      toast.success("Team created");
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>{editing ? "Edit team" : "Create team"}</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1.5 block">Team name</Label>
            <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="rounded-2xl h-10" />
            {errors.name && <div className="text-xs text-destructive mt-1">{errors.name}</div>}
          </div>
          <div>
            <Label className="mb-1.5 block">Leader</Label>
            <Input value={form.leader} onChange={e => setForm({ ...form, leader: e.target.value })} className="rounded-2xl h-10" />
            {errors.leader && <div className="text-xs text-destructive mt-1">{errors.leader}</div>}
          </div>
          <div>
            <Label className="mb-1.5 block">Active projects</Label>
            <Input type="number" min={0} value={form.activeProjects} onChange={e => setForm({ ...form, activeProjects: Number(e.target.value) })} className="rounded-2xl h-10" />
          </div>
          <div>
            <Label className="mb-1.5 block">Description</Label>
            <Textarea rows={3} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="rounded-2xl" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-2xl" onClick={onClose}>Cancel</Button>
          <Button className="rounded-2xl" onClick={submit}>{editing ? "Save changes" : "Create team"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
