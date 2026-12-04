"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronsUpDown, Plus, Check, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn, getInitials } from "@/lib/utils";
import { ROLE_LABELS } from "@/lib/permissions";
import type { BusinessWithRole } from "@/types/database";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface Props {
  businesses: BusinessWithRole[];
  currentBusinessId: string;
}

export function BusinessSwitcher({ businesses, currentBusinessId }: Props) {
  const router = useRouter();
  const current = businesses.find(b => b.id === currentBusinessId) ?? businesses[0];

  const switchTo = (businessId: string) => {
    // Store chosen business in a cookie so server can pick it up
    document.cookie = `biz_id=${businessId}; path=/; max-age=31536000; SameSite=Lax`;
    router.push("/dashboard");
    router.refresh();
  };

  if (!current) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          className="h-9 max-w-[180px] justify-between gap-2 px-2 border-slate-200 bg-white hover:bg-slate-50"
        >
          <div className="flex items-center gap-2 min-w-0">
            {current.logo_url ? (
              <img src={current.logo_url} alt="" className="h-5 w-5 rounded object-cover shrink-0" />
            ) : (
              <div className="h-5 w-5 rounded bg-primary-blue flex items-center justify-center shrink-0">
                <span className="text-[9px] font-bold text-white">{getInitials(current.name)}</span>
              </div>
            )}
            <span className="text-xs font-medium text-text-dark truncate">{current.name}</span>
          </div>
          <ChevronsUpDown className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent align="start" className="w-56">
        <DropdownMenuLabel className="text-xs text-muted-foreground">Your businesses</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {businesses.map((b) => (
          <DropdownMenuItem
            key={b.id}
            onClick={() => switchTo(b.id)}
            className="flex items-center gap-2 cursor-pointer"
          >
            {b.logo_url ? (
              <img src={b.logo_url} alt="" className="h-6 w-6 rounded object-cover shrink-0" />
            ) : (
              <div className="h-6 w-6 rounded bg-primary-blue/10 flex items-center justify-center shrink-0">
                <span className="text-[10px] font-bold text-primary-blue">{getInitials(b.name)}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{b.name}</p>
              <p className="text-xs text-muted-foreground">{ROLE_LABELS[b.role]}</p>
            </div>
            {b.id === currentBusinessId && <Check className="h-3.5 w-3.5 text-primary-blue shrink-0" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => router.push("/onboarding")} className="cursor-pointer">
          <Plus className="h-4 w-4 mr-2 text-muted-foreground" />
          <span className="text-sm">Add business</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
