import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import type { LucideIcon } from "lucide-react";
import { TrendingUp, TrendingDown } from "lucide-react";

export function StatCard({
  label, value, icon: Icon, trend, tone = "default", hint,
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  trend?: number;
  tone?: "default" | "success" | "warning" | "destructive" | "primary";
  hint?: string;
}) {
  const toneMap = {
    default: "bg-muted text-foreground",
    primary: "bg-primary/10 text-primary",
    success: "bg-[oklch(0.68_0.17_155)]/10 text-[oklch(0.5_0.15_155)]",
    warning: "bg-[oklch(0.75_0.17_60)]/15 text-[oklch(0.55_0.16_60)]",
    destructive: "bg-destructive/10 text-destructive",
  };
  return (
    <Card className="p-5 rounded-3xl border-border/60 shadow-soft hover:shadow-elevated transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="min-w-0">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</div>
          <div className="text-2xl md:text-3xl font-semibold tracking-tight mt-2">{value}</div>
          {hint && <div className="text-xs text-muted-foreground mt-1">{hint}</div>}
          {typeof trend === "number" && (
            <div className={cn("flex items-center gap-1 text-xs font-medium mt-2", trend >= 0 ? "text-[oklch(0.5_0.15_155)]" : "text-destructive")}>
              {trend >= 0 ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
              {Math.abs(trend)}% this month
            </div>
          )}
        </div>
        <div className={cn("size-11 rounded-2xl grid place-items-center shrink-0", toneMap[tone])}>
          <Icon className="size-5" />
        </div>
      </div>
    </Card>
  );
}
