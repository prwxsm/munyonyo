import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ShrineLogo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      toast.success("Welcome back");
      navigate({ to: "/" });
    }, 700);
  };

  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-background-base">
      <div className="hidden md:flex flex-col justify-between p-12 bg-gradient-to-br from-primary/10 via-white dark:via-card to-accent dark:to-background">
        <div className="flex items-center gap-3">
          <ShrineLogo className="size-14" />
          <div>
            <div className="text-lg font-semibold tracking-tight">Munyonyo Martyrs Shrine</div>
            <div className="text-xs text-muted-foreground">Uganda Martyrs Catholic Shrine</div>
          </div>
        </div>
        <div className="max-w-md">
          <h1 className="text-3xl font-semibold tracking-tight leading-tight">
            Operations, quietly excellent.
          </h1>
          <p className="text-sm text-muted-foreground mt-3">
            Manage teams, attendance, inventory and finances for the shrine with clarity and care.
          </p>
        </div>
        <div className="text-xs text-muted-foreground">© {new Date().getFullYear()} Munyonyo Martyrs Shrine</div>
      </div>

      <div className="flex items-center justify-center p-6">
        <Card className="w-full max-w-md p-8 rounded-3xl border-border/60 shadow-soft">
          <div className="md:hidden flex flex-col items-center mb-6">
            <ShrineLogo className="size-20" />
            <div className="text-lg font-semibold mt-3">Munyonyo Martyrs Shrine</div>
          </div>
          <div className="mb-6">
            <div className="text-2xl font-semibold tracking-tight">Sign in</div>
            <div className="text-sm text-muted-foreground mt-1">Welcome back. Please enter your details.</div>
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label className="mb-1.5 block">Email</Label>
              <Input required type="email" defaultValue="andrew@munyonyo.org" className="rounded-2xl h-11" />
            </div>
            <div>
              <Label className="mb-1.5 block">Password</Label>
              <Input required type="password" defaultValue="demo1234" className="rounded-2xl h-11" />
            </div>
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2"><input type="checkbox" defaultChecked /> Remember me</label>
              <a className="text-primary hover:underline" href="#">Forgot password?</a>
            </div>
            <Button type="submit" disabled={loading} className="w-full rounded-2xl h-11">
              {loading ? <><Loader2 className="size-4 animate-spin" /> Signing in…</> : "Sign in"}
            </Button>
            <div className="text-xs text-muted-foreground text-center">
              Prototype demo — any credentials work. <Link to="/" className="text-primary hover:underline">Skip</Link>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
