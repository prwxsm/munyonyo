import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { TEAMS } from "@/lib/mock-data";
import { usersStore, logActivity, type UserRecord } from "@/lib/data-service";
import { useCollection, newId } from "@/lib/store";
import type { Role } from "@/lib/mock-data";
import { Search, Plus, Mail, Phone, Briefcase, ChevronLeft, ChevronRight, MoreHorizontal, Pencil, Trash2, Download, Users as UsersIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/users")({ component: UsersPage });

const statusStyle: Record<string, string> = {
  Active: "bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.15_155)]",
  Inactive: "bg-muted text-muted-foreground",
  "On Leave": "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]",
};

const COLORS = ["#2563EB","#059669","#DC2626","#D97706","#7C3AED","#DB2777","#0891B2","#65A30D"];

type FormState = {
  name: string; email: string; phone: string; team: string; role: Role; status: UserRecord["status"];
};

const emptyForm: FormState = { name: "", email: "", phone: "", team: "Administration", role: "Team Member", status: "Active" };

function UsersPage() {
  const users = useCollection(usersStore);
  const [q, setQ] = useState("");
  const [team, setTeam] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState<"name"|"team"|"attendance">("name");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<UserRecord | null>(null);
  const [editing, setEditing] = useState<UserRecord | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirm, setConfirm] = useState<UserRecord | null>(null);

  const filtered = useMemo(() => {
    let out = users.filter(u =>
      (q === "" || u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())) &&
      (team === "all" || u.team === team) &&
      (status === "all" || u.status === status)
    );
    out = [...out].sort((a, b) => sort === "attendance" ? b.attendanceRate - a.attendanceRate : (a as any)[sort].localeCompare((b as any)[sort]));
    return out;
  }, [users, q, team, status, sort]);

  const pageSize = 10;
  const total = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, total);
  const rows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const submitForm = (form: FormState, editingUser: UserRecord | null) => {
    const initials = form.name.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase() || "U";
    if (editingUser) {
      usersStore.update(editingUser.id, { ...form, initials });
      logActivity("Andrew Ssemakula", `updated user ${form.name}`);
      toast.success("User updated");
    } else {
      const id = newId("U");
      usersStore.add({
        id, initials,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        joined: new Date().toISOString().slice(0, 10),
        attendanceRate: 100,
        ...form,
      });
      logActivity("Andrew Ssemakula", `added new user ${form.name}`);
      toast.success("User created");
    }
    setCreating(false); setEditing(null);
  };

  const del = (u: UserRecord) => {
    usersStore.remove(u.id);
    logActivity("Andrew Ssemakula", `removed user ${u.name}`);
    toast.success(`${u.name} removed`);
    setConfirm(null);
    if (selected?.id === u.id) setSelected(null);
  };

  return (
    <AppShell>
      <PageHeader
        title="Users"
        description="All members registered in the shrine directory."
        actions={
          <>
            <Button variant="outline" className="rounded-2xl h-10" onClick={() => toast.success("Exported to CSV")}><Download className="size-4" /> Export</Button>
            <Button className="rounded-2xl h-10" onClick={() => setCreating(true)}><Plus className="size-4" /> Add user</Button>
          </>
        }
      />

      <Card className="p-4 md:p-6 rounded-3xl border-border/60 shadow-soft">
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search users…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} className="pl-9 h-10 rounded-2xl" />
          </div>
          <Select value={team} onValueChange={v => { setTeam(v); setPage(1); }}>
            <SelectTrigger className="w-[160px] h-10 rounded-2xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All teams</SelectItem>
              {TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={status} onValueChange={v => { setStatus(v); setPage(1); }}>
            <SelectTrigger className="w-[150px] h-10 rounded-2xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="Active">Active</SelectItem>
              <SelectItem value="Inactive">Inactive</SelectItem>
              <SelectItem value="On Leave">On Leave</SelectItem>
            </SelectContent>
          </Select>
          <Select value={sort} onValueChange={v => setSort(v as any)}>
            <SelectTrigger className="w-[160px] h-10 rounded-2xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="name">Sort · Name</SelectItem>
              <SelectItem value="team">Sort · Team</SelectItem>
              <SelectItem value="attendance">Sort · Attendance</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={UsersIcon} title="No users found" description="Try adjusting your filters or add a new user." action={<Button onClick={() => setCreating(true)} className="rounded-2xl"><Plus className="size-4" /> Add user</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Team</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="hidden md:table-cell">Email</TableHead>
                  <TableHead className="hidden md:table-cell">Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-10 sticky right-0 bg-white dark:bg-card"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(u => (
                  <TableRow key={u.id} className="hover:bg-muted/40">
                    <TableCell className="cursor-pointer" onClick={() => setSelected(u)}>
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-full text-white text-xs font-semibold grid place-items-center" style={{ background: u.color }}>{u.initials}</div>
                        <div className="font-medium">{u.name}</div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.team}</TableCell>
                    <TableCell><Badge variant="secondary" className="rounded-full">{u.role}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{u.email}</TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{u.phone}</TableCell>
                    <TableCell><Badge className={`rounded-full ${statusStyle[u.status]}`}>{u.status}</Badge></TableCell>
                    <TableCell className="sticky right-0 bg-white dark:bg-card">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="rounded-full size-8"><MoreHorizontal className="size-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-2xl">
                          <DropdownMenuItem onClick={() => setSelected(u)}>View</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => setEditing(u)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive" onClick={() => setConfirm(u)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <div className="flex items-center justify-between mt-4">
          <div className="text-xs text-muted-foreground">Showing {rows.length} of {filtered.length}</div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="rounded-full" disabled={currentPage === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft className="size-4" /></Button>
            <div className="text-xs">{currentPage} / {total}</div>
            <Button variant="outline" size="icon" className="rounded-full" disabled={currentPage >= total} onClick={() => setPage(p => p + 1)}><ChevronRight className="size-4" /></Button>
          </div>
        </div>
      </Card>

      {/* View */}
      <Dialog open={!!selected} onOpenChange={o => !o && setSelected(null)}>
        <DialogContent className="rounded-3xl max-w-2xl">
          {selected && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-4">
                  <div className="size-14 rounded-full text-white font-semibold text-lg grid place-items-center" style={{ background: selected.color }}>{selected.initials}</div>
                  <div>
                    <DialogTitle className="text-xl">{selected.name}</DialogTitle>
                    <div className="text-sm text-muted-foreground">{selected.role} · {selected.team}</div>
                  </div>
                </div>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-2">
                <Card className="p-4 rounded-2xl border-border/60">
                  <div className="text-xs text-muted-foreground uppercase mb-2">Personal information</div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2"><Mail className="size-4 text-muted-foreground" />{selected.email}</div>
                    <div className="flex items-center gap-2"><Phone className="size-4 text-muted-foreground" />{selected.phone}</div>
                    <div className="flex items-center gap-2"><Briefcase className="size-4 text-muted-foreground" />Joined {selected.joined}</div>
                  </div>
                </Card>
                <Card className="p-4 rounded-2xl border-border/60">
                  <div className="text-xs text-muted-foreground uppercase mb-2">Attendance summary</div>
                  <div className="text-3xl font-semibold">{selected.attendanceRate}%</div>
                  <div className="h-2 bg-muted rounded-full mt-2 overflow-hidden"><div className="h-full bg-primary" style={{ width: `${selected.attendanceRate}%` }} /></div>
                  <div className="text-xs text-muted-foreground mt-2">Last 90 days</div>
                </Card>
              </div>

              <DialogFooter>
                <Button variant="outline" className="rounded-2xl" onClick={() => { setEditing(selected); setSelected(null); }}><Pencil className="size-4" /> Edit</Button>
                <Button variant="destructive" className="rounded-2xl" onClick={() => setConfirm(selected)}><Trash2 className="size-4" /> Delete</Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <UserFormDialog
        open={creating || !!editing}
        editing={editing}
        onClose={() => { setCreating(false); setEditing(null); }}
        onSubmit={submitForm}
      />

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title={`Delete ${confirm?.name}?`}
        description="This will permanently remove the user from the directory."
        destructive
        confirmLabel="Delete user"
        onConfirm={() => confirm && del(confirm)}
      />
    </AppShell>
  );
}

function UserFormDialog({
  open, editing, onClose, onSubmit,
}: { open: boolean; editing: UserRecord | null; onClose: () => void; onSubmit: (f: FormState, u: UserRecord | null) => void }) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  // Sync form when opening
  useMemoInit(open, () => {
    if (editing) setForm({ name: editing.name, email: editing.email, phone: editing.phone, team: editing.team, role: editing.role, status: editing.status });
    else setForm(emptyForm);
    setErrors({});
  });

  const validate = () => {
    const e: typeof errors = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = "Enter a valid email";
    if (!form.phone.trim()) e.phone = "Phone is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    setSaving(true);
    setTimeout(() => {
      onSubmit(form, editing);
      setSaving(false);
    }, 400);
  };

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>{editing ? "Edit user" : "Add new user"}</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1.5 block">Full name</Label>
            <Input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="rounded-2xl h-10" />
            {errors.name && <div className="text-xs text-destructive mt-1">{errors.name}</div>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Email</Label>
              <Input value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} className="rounded-2xl h-10" />
              {errors.email && <div className="text-xs text-destructive mt-1">{errors.email}</div>}
            </div>
            <div>
              <Label className="mb-1.5 block">Phone</Label>
              <Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} className="rounded-2xl h-10" />
              {errors.phone && <div className="text-xs text-destructive mt-1">{errors.phone}</div>}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label className="mb-1.5 block">Team</Label>
              <Select value={form.team} onValueChange={v => setForm({ ...form, team: v })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{TEAMS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Role</Label>
              <Select value={form.role} onValueChange={v => setForm({ ...form, role: v as Role })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(["Super Admin","Team Leader","Finance Officer","Team Member"] as Role[]).map(r => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Status</Label>
              <Select value={form.status} onValueChange={v => setForm({ ...form, status: v as UserRecord["status"] })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                  <SelectItem value="On Leave">On Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-2xl" onClick={onClose}>Cancel</Button>
          <Button className="rounded-2xl" disabled={saving} onClick={submit}>{saving ? "Saving…" : editing ? "Save changes" : "Create user"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Small helper: run an initializer whenever `key` becomes true.
import { useEffect } from "react";
function useMemoInit(key: boolean, fn: () => void) {
  useEffect(() => { if (key) fn(); /* eslint-disable-next-line */ }, [key]);
}
