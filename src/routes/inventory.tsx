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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { StatCard } from "@/components/stat-card";
import { inventoryStore, logActivity, inventoryStatus, type InventoryRecord } from "@/lib/data-service";
import { useCollection, newId } from "@/lib/store";
import { Package, AlertTriangle, XCircle, Clock, Search, Plus, MoreHorizontal, Pencil, Trash2, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/inventory")({ component: InventoryPage });

const statusStyle: Record<string, string> = {
  Healthy: "bg-[oklch(0.68_0.17_155)]/15 text-[oklch(0.5_0.15_155)]",
  "Running Low": "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]",
  "Out of Stock": "bg-destructive/10 text-destructive",
};

type Form = { item: string; category: string; quantity: number; unit: string; minQuantity: number };
const empty: Form = { item: "", category: "Liturgical", quantity: 0, unit: "pcs", minQuantity: 10 };

function InventoryPage() {
  const items = useCollection(inventoryStore);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [st, setSt] = useState("all");
  const [page, setPage] = useState(1);

  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<InventoryRecord | null>(null);
  const [confirm, setConfirm] = useState<InventoryRecord | null>(null);

  const cats = useMemo(() => Array.from(new Set(items.map(i => i.category))), [items]);
  const low = items.filter(i => i.status === "Running Low").length;
  const out = items.filter(i => i.status === "Out of Stock").length;

  const filtered = useMemo(() =>
    items.filter(i =>
      (q === "" || i.item.toLowerCase().includes(q.toLowerCase())) &&
      (cat === "all" || i.category === cat) &&
      (st === "all" || i.status === st)
    ), [items, q, cat, st]);

  const pageSize = 12;
  const total = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, total);
  const rows = filtered.slice((current - 1) * pageSize, current * pageSize);

  return (
    <AppShell>
      <PageHeader
        title="Inventory"
        description="Track supplies, equipment and stock across the shrine."
        actions={
          <>
            <Button variant="outline" className="rounded-2xl h-10" onClick={() => toast.success("Exported to CSV")}><Download className="size-4" /> Export</Button>
            <Button className="rounded-2xl h-10" onClick={() => setCreating(true)}><Plus className="size-4" /> Add item</Button>
          </>
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total items" value={items.length} icon={Package} tone="primary" />
        <StatCard label="Running low" value={low} icon={AlertTriangle} tone="warning" />
        <StatCard label="Out of stock" value={out} icon={XCircle} tone="destructive" />
        <StatCard label="Updated this week" value={38} icon={Clock} tone="default" />
      </div>

      <Card className="p-4 md:p-6 rounded-3xl border-border/60 shadow-soft">
        <div className="flex flex-wrap gap-2 mb-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search items…" value={q} onChange={e => { setQ(e.target.value); setPage(1); }} className="pl-9 h-10 rounded-2xl" />
          </div>
          <Select value={cat} onValueChange={v => { setCat(v); setPage(1); }}>
            <SelectTrigger className="w-[160px] h-10 rounded-2xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {cats.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={st} onValueChange={v => { setSt(v); setPage(1); }}>
            <SelectTrigger className="w-[160px] h-10 rounded-2xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="Healthy">Healthy</SelectItem>
              <SelectItem value="Running Low">Running Low</SelectItem>
              <SelectItem value="Out of Stock">Out of Stock</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={Package} title="No items found" description="Adjust your filters or add stock." action={<Button className="rounded-2xl" onClick={() => setCreating(true)}><Plus className="size-4" /> Add item</Button>} />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit</TableHead>
                  <TableHead>Min</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">Updated</TableHead>
                  <TableHead className="w-10 sticky right-0 bg-white dark:bg-card"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map(i => (
                  <TableRow key={i.id} className="hover:bg-muted/40">
                    <TableCell className="font-medium">{i.item}</TableCell>
                    <TableCell className="text-muted-foreground">{i.category}</TableCell>
                    <TableCell className="font-medium">{i.quantity}</TableCell>
                    <TableCell className="text-muted-foreground">{i.unit}</TableCell>
                    <TableCell className="text-muted-foreground">{i.minQuantity}</TableCell>
                    <TableCell><Badge className={`rounded-full ${statusStyle[i.status]}`}>{i.status}</Badge></TableCell>
                    <TableCell className="hidden md:table-cell text-muted-foreground">{i.lastUpdated}</TableCell>
                    <TableCell className="sticky right-0 bg-white dark:bg-card">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="rounded-full size-8"><MoreHorizontal className="size-4" /></Button></DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-2xl">
                          <DropdownMenuItem onClick={() => setEditing(i)}><Pencil className="size-4" /> Edit</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" onClick={() => setConfirm(i)}><Trash2 className="size-4" /> Delete</DropdownMenuItem>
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
            <Button variant="outline" size="icon" className="rounded-full" disabled={current === 1} onClick={() => setPage(p => p - 1)}><ChevronLeft className="size-4" /></Button>
            <div className="text-xs">{current} / {total}</div>
            <Button variant="outline" size="icon" className="rounded-full" disabled={current >= total} onClick={() => setPage(p => p + 1)}><ChevronRight className="size-4" /></Button>
          </div>
        </div>
      </Card>

      <InventoryFormDialog open={creating || !!editing} editing={editing} onClose={() => { setCreating(false); setEditing(null); }} />

      <ConfirmDialog
        open={!!confirm}
        onOpenChange={o => !o && setConfirm(null)}
        title={`Delete ${confirm?.item}?`}
        description="This item will be removed from inventory records."
        destructive confirmLabel="Delete item"
        onConfirm={() => {
          if (!confirm) return;
          inventoryStore.remove(confirm.id);
          logActivity("Andrew Ssemakula", `removed inventory item ${confirm.item}`);
          toast.success("Item removed");
          setConfirm(null);
        }}
      />
    </AppShell>
  );
}

function InventoryFormDialog({ open, editing, onClose }: { open: boolean; editing: InventoryRecord | null; onClose: () => void }) {
  const [form, setForm] = useState<Form>(empty);
  const [err, setErr] = useState<Partial<Record<keyof Form, string>>>({});

  useEffect(() => {
    if (!open) return;
    if (editing) setForm({ item: editing.item, category: editing.category, quantity: editing.quantity, unit: editing.unit, minQuantity: editing.minQuantity });
    else setForm(empty);
    setErr({});
  }, [open, editing]);

  const submit = () => {
    const e: typeof err = {};
    if (!form.item.trim()) e.item = "Item name required";
    if (form.quantity < 0) e.quantity = "Must be ≥ 0";
    if (form.minQuantity < 0) e.minQuantity = "Must be ≥ 0";
    setErr(e);
    if (Object.keys(e).length) return;

    const status = inventoryStatus(form.quantity, form.minQuantity);
    const today = new Date().toISOString().slice(0, 10);
    if (editing) {
      inventoryStore.update(editing.id, { ...form, status, lastUpdated: today });
      logActivity("Andrew Ssemakula", `updated inventory item ${form.item}`);
      toast.success("Item updated");
    } else {
      inventoryStore.add({ id: newId("I"), ...form, status, lastUpdated: today });
      logActivity("Andrew Ssemakula", `added inventory item ${form.item}`);
      toast.success("Item added");
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="rounded-3xl">
        <DialogHeader><DialogTitle>{editing ? "Edit item" : "Add inventory item"}</DialogTitle></DialogHeader>
        <div className="space-y-3 py-2">
          <div>
            <Label className="mb-1.5 block">Item name</Label>
            <Input value={form.item} onChange={e => setForm({ ...form, item: e.target.value })} className="rounded-2xl h-10" />
            {err.item && <div className="text-xs text-destructive mt-1">{err.item}</div>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Category</Label>
              <Select value={form.category} onValueChange={v => setForm({ ...form, category: v })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{["Liturgical","Facilities","Cleaning","Media","Office","Safety"].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1.5 block">Unit</Label>
              <Select value={form.unit} onValueChange={v => setForm({ ...form, unit: v })}>
                <SelectTrigger className="rounded-2xl h-10"><SelectValue /></SelectTrigger>
                <SelectContent>{["pcs","kg","liters","packs","boxes","rolls"].map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="mb-1.5 block">Quantity</Label>
              <Input type="number" min={0} value={form.quantity} onChange={e => setForm({ ...form, quantity: Number(e.target.value) })} className="rounded-2xl h-10" />
              {err.quantity && <div className="text-xs text-destructive mt-1">{err.quantity}</div>}
            </div>
            <div>
              <Label className="mb-1.5 block">Min quantity</Label>
              <Input type="number" min={0} value={form.minQuantity} onChange={e => setForm({ ...form, minQuantity: Number(e.target.value) })} className="rounded-2xl h-10" />
              {err.minQuantity && <div className="text-xs text-destructive mt-1">{err.minQuantity}</div>}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" className="rounded-2xl" onClick={onClose}>Cancel</Button>
          <Button className="rounded-2xl" onClick={submit}>{editing ? "Save changes" : "Add item"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
