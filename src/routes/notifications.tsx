import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { notificationsStore, type NotificationRecord } from "@/lib/data-service";
import { useCollection } from "@/lib/store";
import { Bell, Check, Trash2, Package, MessageSquareWarning, CalendarCheck, Users, CheckCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/notifications")({ component: NotificationsPage });

const icons: Record<string, any> = {
  attendance: CalendarCheck, inventory: Package, report_assigned: MessageSquareWarning,
  report_resolved: MessageSquareWarning, meeting: Users, event: CalendarCheck,
};

function NotificationsPage() {
  const items = useCollection(notificationsStore);
  const [tab, setTab] = useState("all");
  const [confirmAll, setConfirmAll] = useState(false);

  const shown = items.filter(n => tab === "all" ? true : tab === "unread" ? !n.read : n.read);

  const markAll = () => {
    items.filter(n => !n.read).forEach(n => notificationsStore.update(n.id, { read: true }));
    toast.success("All marked as read");
  };
  const clearAll = () => {
    notificationsStore.replaceAll([]);
    toast.success("Notifications cleared");
    setConfirmAll(false);
  };
  const remove = (n: NotificationRecord) => { notificationsStore.remove(n.id); toast.success("Notification removed"); };
  const toggleRead = (n: NotificationRecord) => notificationsStore.update(n.id, { read: !n.read });

  const unread = items.filter(n => !n.read).length;

  return (
    <AppShell>
      <PageHeader
        title="Notifications"
        description={`You have ${unread} unread notification${unread === 1 ? "" : "s"}.`}
        actions={
          <>
            <Button variant="outline" className="rounded-2xl h-10" onClick={markAll} disabled={unread === 0}><CheckCheck className="size-4" /> Mark all read</Button>
            <Button variant="outline" className="rounded-2xl h-10" onClick={() => setConfirmAll(true)} disabled={items.length === 0}><Trash2 className="size-4" /> Clear all</Button>
          </>
        }
      />

      <Tabs value={tab} onValueChange={setTab} className="space-y-4">
        <TabsList className="rounded-2xl h-11 bg-muted p-1">
          <TabsTrigger value="all" className="rounded-xl px-4">All ({items.length})</TabsTrigger>
          <TabsTrigger value="unread" className="rounded-xl px-4">Unread ({unread})</TabsTrigger>
          <TabsTrigger value="read" className="rounded-xl px-4">Read</TabsTrigger>
        </TabsList>

        <TabsContent value={tab}>
          <Card className="rounded-3xl border-border/60 shadow-soft overflow-hidden">
            {shown.length === 0 ? (
              <EmptyState icon={Bell} title="You're all caught up" description="No notifications to show." />
            ) : (
              <div>
                {shown.map(n => {
                  const Icon = icons[n.type] || Bell;
                  return (
                    <div key={n.id} className={`flex items-start gap-4 p-5 border-b last:border-0 border-border/60 hover:bg-muted/30 transition-colors ${!n.read ? "bg-primary/5" : ""}`}>
                      <div className={`size-10 rounded-2xl grid place-items-center shrink-0 ${!n.read ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                        <Icon className="size-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <div className="text-sm font-medium">{n.title}</div>
                          {!n.read && <div className="size-1.5 rounded-full bg-primary" />}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">{n.msg}</div>
                        <div className="text-[10px] text-muted-foreground mt-1">{n.time}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="rounded-full size-8" onClick={() => toggleRead(n)}><Check className="size-4" /></Button>
                        <Button variant="ghost" size="icon" className="rounded-full size-8 text-muted-foreground hover:text-destructive" onClick={() => remove(n)}><Trash2 className="size-4" /></Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={confirmAll} onOpenChange={setConfirmAll}
        title="Clear all notifications?" description="This cannot be undone."
        destructive confirmLabel="Clear all"
        onConfirm={clearAll}
      />
    </AppShell>
  );
}
