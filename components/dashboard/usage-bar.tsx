"use client";

import { cn } from "@/lib/utils";

interface Props { label: string; current: number; max: number; }

export function UsageBar({ label, current, max }: Props) {
  const pct = max > 0 ? Math.min((current / max) * 100, 100) : 0;
  const isWarning = pct >= 80;
  const isFull = pct >= 100;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-text-dark">{label}</span>
        <span className={cn("text-xs font-medium", isFull ? "text-red-600" : isWarning ? "text-amber-600" : "text-muted-foreground")}>
          {current} / {max}
          {isFull && " — Limit reached"}
          {!isFull && isWarning && " — Almost full"}
        </span>
      </div>
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={cn("h-full rounded-full transition-all", isFull ? "bg-red-500" : isWarning ? "bg-amber-400" : "bg-primary-blue")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
