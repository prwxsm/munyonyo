import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { StatCard } from "@/components/stat-card";
import { Wallet, TrendingUp, Calendar, PiggyBank, Download, Plus, MoreHorizontal, Pencil, Trash2, Printer } from "lucide-react";
import { COLLECTION_SOURCES } from "@/lib/mock-data";
import { financeStore, logActivity, type FinanceRecord } from "@/lib/data-service";
import { useCollection, newId } from "@/lib/store";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, Legend } from "recharts";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/finance")({ component: FinancePage });

const fmt = (n: number) => `UGX ${(n/1e6).toFixed(1)}M`;

type Form = { month: string; tithes: number; offerings: number; donations: number; fundraising: number; special: number };
const empty: Form = { month: "", tithes: 0, offerings: 0, donations: 0, fundraising: 0, special: 0 };

function FinancePage() {
  const finance = useCollection(financeStore);
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<FinanceRecord | null>(null);
  const [confirm, setConfirm] = useState<FinanceRecord | null>(null);

  const latest = finance[finance.length - 1];
  const prev = finance[finance.length - 2];
  const growth = latest && prev ? Math.round(((latest.total - prev.total) / prev.total) * 100) : 0;
  const annual = finance.reduce((s, r) => s + r.total, 0);
  const trend = finance.map(f => ({ month: f.month, Tithes: Math.round(f.tithes/1e6), Offerings: Math.round(f.offerings/1e6), Donations: Math.round(f.donations/1e6) }));

  return (
    <AppShell>
      <PageHeader
        title="Finance"
        description="Collections, contribution sources and monthly trends."
        actions={
          <>
            <Button variant="outline" className="rounded-2xl h-10" onClick={() => window.print()}><Printer className="size-4" /> Print</Button>
            <Button variant="outline" className="rounded-2xl h-10" onClick={() => toast.success("Exported to PDF")}><Download className="size-4" /> Export</Button>
            <Button className="rounded-2xl h-10" onClick={() => setCreating(true)}><Plus className="size-4" /> Add entry</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Today's collection" value="UGX 1.2M" icon={Wallet} tone="primary" trend={5} />
        <StatCard label="This week" value="UGX 8.4M" icon={Calendar} tone="success" trend={3} />
        <StatCard label="Latest month" value={latest ? fmt(latest.total) : "—"} icon={TrendingUp} tone="success" trend={growth} />
        <StatCard label="Year to date" value={fmt(annual)} icon={PiggyBank} tone="default" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <Card className="lg:col-span-2 p-6 rounded-3xl border-border/60 shadow-soft">
          <div className="text-sm font-semibold mb-1">Income trend</div>
          <div className="text-xs text-muted-foreground mb-4">Monthly collections by type, UGX millions</div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEE" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={11} stroke="#999" />
                <YAxis tickLine={false} axisLine={false} fontSize={11} stroke="#999" />
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="Tithes" fill="#2563EB" radius={[8,8,0,0]} />
                <Bar dataKey="Offerings" fill="#059669" radius={[8,8,0,0]} />
                <Bar dataKey="Donations" fill="#D97706" radius={[8,8,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
          <div className="text-sm font-semibold mb-4">Collection sources</div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={COLLECTION_SOURCES} dataKey="value" nameKey="name" innerRadius={50} outerRadius={80} paddingAngle={3}>
                  {COLLECTION_SOURCES.map(c => <Cell key={c.name} fill={c.color} />)}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #eee" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {COLLECTION_SOURCES.map(c => (
              <div key={c.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2"><div className="size-2.5 rounded-full" style={{ background: c.color }} /><span>{c.name}</span></div>
                <span className="font-medium">{c.value}%</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
        <div className="text-sm font-semibold mb-4">Monthly breakdown</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-xs text-muted-foreground uppercase text-left">
                <th className="py-2">Month</th><th>Tithes</th><th>Offerings</th><th>Donations</th><th>Fundraising</th><th>Special</th><th>Total</th><th className="w-10"></th>
              </tr>
            </thead>
            <tbody>
              {finance.map(m => (
                <tr key={m.id} className="border-t border-border hover:bg-muted/40">
                  <td className="py-3 font-medium">{m.month}</td>
                  <td>{fmt(m.tithes)}</td><td>{fmt(m.offerings)}</td>
                  <td>{fmt(m.donations)}</td><td>{fmt(m.fundraising)}</td>
                  <td>{fmt(m.special)}</td>
                  <td><Badge className="rounded-full bg-primary/10 text-primary">{fmt(m.total)}</Badge></td>
                  <td>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="rounded-full size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="rounded-2xl">
                        <DropdownMenuItem onClick={() => setEditing(m)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive" onClick={() => setConfirm(m)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <FinanceFormDialog open={creating || !!editing} editing={editing} onClose={() => { setCreating(false); setEditing(null); }} />

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title={`Delete ${confirm?.month} entry?`}
        destructive confirmLabel="Delete entry"
        onConfirm={() => {
          if (!confirm) return;
          financeStore.remove(confirm.id);
          logActivity("Grace Nakato", `deleted finance entry for ${confirm.month}`);
          toast.success("Entry deleted");
          setConfirm(null);
        }}
      />
    </AppShell>
  );
}

function FinanceFormDialog({ open, editing, onClose }: { open: boolean; editing: FinanceRecord | null; onClose: () => void }) {
  const [form, setForm] = useState<Form>(empty);
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (editing) setForm({ month: editing.month, tithes: editing.tithes, offerings: editing.offerings, donations: editing.donations, fundraising: editing.fundraising, special: editing.special });
    else setForm(empty);
    setErr({});
  }, [open, editing]);

  const total = form.tithes + form.offerings + form.donations + form.fundraising + form.special;

  const submit = () => {
    const e: typeof err = {};
    if (!form.month.trim()) e.month = "Month required";
    setErr(e);
    if (Object.keys(e).length) return;

    if (editing) {
      financeStore.update(editing.id, { ...form, total });
      logActivity("Grace Nakato", `updated finance entry for ${form.month}`);
      toast.success("Entry updated");
    } else {
      financeStore.add({ id: newId("F"), ...form, total });
      logActivity("Grace Nakato", `added finance entry for ${form.month}`);
      toast.success("Entry added");
    }
    onClose();
  };

  const numField = (k: keyof Form, l: string) => (
    <div>
      <Label className="mb-1.5 block">{l}</Label>
      <Input type="number" min={0} value={form[k] as number} onChange={e => setForm({ ...form, [k]: Number(e.target.value) })} className="rounded-2xl h-10" />
    </div>
  );

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>{editing ? "Edit finance entry" : "Add finance entry"}</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1.5 block">Month</Label>
            <Input value={form.month} onChange={e => setForm({ ...form, month: e.target.value })} placeholder="e.g. Jul" className="rounded-2xl h-10" />
            {err.month && <div className="text-xs text-destructive mt-1">{err.month}</div>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {numField("tithes","Tithes (UGX)")}
            {numField("offerings","Offerings (UGX)")}
            {numField("donations","Donations (UGX)")}
            {numField("fundraising","Fundraising (UGX)")}
            {numField("special","Special (UGX)")}
          </div>
          <div className="rounded-2xl bg-muted p-3 text-sm flex justify-between">
            <span className="text-muted-foreground">Total</span>
            <span className="font-semibold">{fmt(total)}</span>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-2xl" onClick={onClose}>Cancel</Button>
          <Button className="rounded-2xl" onClick={submit}>{editing ? "Save changes" : "Add entry"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
