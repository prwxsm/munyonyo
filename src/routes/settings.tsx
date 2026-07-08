import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader } from "@/components/app-shell";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { resetDemoData } from "@/lib/data-service";
import { RotateCcw } from "lucide-react";
import { useState } from "react";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

const perms = [
  { role: "Super Admin", perms: ["All modules","User management","Billing","System settings"] },
  { role: "Team Leader", perms: ["Team management","Attendance","Reports"] },
  { role: "Finance Officer", perms: ["Finance","Reports"] },
  { role: "Team Member", perms: ["Attendance","Check in/out","Submit reports"] },
];

function SettingsPage() {
  const [resetOpen, setResetOpen] = useState(false);
  return (
    <AppShell>
      <PageHeader title="Settings" description="Configure the workspace, roles and preferences." />

      <Tabs defaultValue="general" className="space-y-4">
        <TabsList className="rounded-2xl h-11 bg-muted p-1 flex-wrap">
          <TabsTrigger value="general" className="rounded-xl px-4">General</TabsTrigger>
          <TabsTrigger value="roles" className="rounded-xl px-4">User roles</TabsTrigger>
          <TabsTrigger value="permissions" className="rounded-xl px-4">Permissions</TabsTrigger>
          <TabsTrigger value="church" className="rounded-xl px-4">Church info</TabsTrigger>
          <TabsTrigger value="notifs" className="rounded-xl px-4">Notifications</TabsTrigger>
          <TabsTrigger value="system" className="rounded-xl px-4">System</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft max-w-2xl space-y-4">
            <div><Label className="mb-1.5 block">Workspace name</Label><Input defaultValue="Munyonyo Martyrs Shrine" className="rounded-2xl h-10" /></div>
            <div><Label className="mb-1.5 block">Time zone</Label><Input defaultValue="Africa/Kampala (UTC+3)" className="rounded-2xl h-10" /></div>
            <div><Label className="mb-1.5 block">Language</Label><Input defaultValue="English" className="rounded-2xl h-10" /></div>
            <Button className="rounded-2xl" onClick={() => toast.success("Settings saved")}>Save changes</Button>
          </Card>
        </TabsContent>

        <TabsContent value="roles">
          <div className="grid md:grid-cols-2 gap-4">
            {perms.map(p => (
              <Card key={p.role} className="p-6 rounded-3xl border-border/60 shadow-soft">
                <div className="text-sm font-semibold">{p.role}</div>
                <div className="text-xs text-muted-foreground mt-1 mb-3">Assigned permissions</div>
                <div className="flex flex-wrap gap-1.5">
                  {p.perms.map(x => <Badge key={x} variant="secondary" className="rounded-full">{x}</Badge>)}
                </div>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="permissions">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft">
            <div className="text-sm font-semibold mb-4">Module permissions matrix</div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="text-left text-xs uppercase text-muted-foreground"><th className="py-2">Module</th><th>Admin</th><th>Leader</th><th>Finance</th><th>Member</th></tr></thead>
                <tbody>
                  {["Dashboard","Attendance","Check In/Out","Users","Teams","Reports","Finance","Inventory","Settings"].map(m => (
                    <tr key={m} className="border-t border-border">
                      <td className="py-3 font-medium">{m}</td>
                      {[true, m!=="Finance" && m!=="Users" && m!=="Settings" && m!=="Inventory", m==="Dashboard"||m==="Finance"||m==="Reports", m==="Dashboard"||m==="Attendance"||m==="Check In/Out"||m==="Reports"].map((v,i) => (
                        <td key={i}><Switch checked={!!v} /></td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="church">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft max-w-2xl space-y-4">
            <div><Label className="mb-1.5 block">Church name</Label><Input defaultValue="Munyonyo Martyrs Shrine" className="rounded-2xl h-10" /></div>
            <div><Label className="mb-1.5 block">Address</Label><Input defaultValue="Munyonyo, Kampala, Uganda" className="rounded-2xl h-10" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label className="mb-1.5 block">Phone</Label><Input defaultValue="+256 414 000000" className="rounded-2xl h-10" /></div>
              <div><Label className="mb-1.5 block">Email</Label><Input defaultValue="office@munyonyo.org" className="rounded-2xl h-10" /></div>
            </div>
            <div><Label className="mb-1.5 block">About</Label><Textarea rows={4} defaultValue="The Munyonyo Martyrs Shrine commemorates the site where the Uganda Martyrs began their journey of faith." className="rounded-2xl" /></div>
            <Button className="rounded-2xl" onClick={() => toast.success("Church information updated")}>Save</Button>
          </Card>
        </TabsContent>

        <TabsContent value="notifs">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft max-w-2xl">
            {[
              { l: "Attendance reminders", d: "Daily nudge to check in" },
              { l: "Inventory alerts", d: "Notify when stock is low" },
              { l: "New reports", d: "When a report is submitted" },
              { l: "Weekly digest", d: "Summary email every Monday" },
            ].map((x, i) => (
              <div key={i} className="flex items-center justify-between py-4 border-b last:border-0 border-border">
                <div>
                  <div className="text-sm font-medium">{x.l}</div>
                  <div className="text-xs text-muted-foreground">{x.d}</div>
                </div>
                <Switch defaultChecked={i < 3} />
              </div>
            ))}
          </Card>
        </TabsContent>

        <TabsContent value="system">
          <Card className="p-6 rounded-3xl border-border/60 shadow-soft max-w-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div><div className="text-sm font-medium">Theme</div><div className="text-xs text-muted-foreground">Light mode only in this prototype</div></div>
              <Badge variant="secondary" className="rounded-full">Light</Badge>
            </div>
            <div className="flex items-center justify-between">
              <div><div className="text-sm font-medium">Auto backup</div><div className="text-xs text-muted-foreground">Daily backups of records</div></div>
              <Switch defaultChecked />
            </div>
            <div className="pt-4 border-t border-border">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium">Reset demo data</div>
                  <div className="text-xs text-muted-foreground">Restore the original mock dataset. All local edits will be lost.</div>
                </div>
                <Button variant="outline" className="rounded-2xl" onClick={() => setResetOpen(true)}>
                  <RotateCcw className="size-4" /> Reset
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={resetOpen} onOpenChange={setResetOpen}
        title="Reset all demo data?"
        description="Every user, team, report, event, inventory item, finance record and notification will be restored to the original seed dataset."
        destructive confirmLabel="Reset everything"
        onConfirm={() => { resetDemoData(); toast.success("Demo data reset"); setResetOpen(false); }}
      />
    </AppShell>
  );
}
