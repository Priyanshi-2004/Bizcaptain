import React from "react";
import { cn } from "@/lib/utils";

interface StudioLogoProps {
  variant?: "default" | "white" | "compact";
  size?: "sm" | "md" | "lg" | "xl";
  showTagline?: boolean;
  className?: string;
}

export function BizCaptainLogo({
  variant = "default",
  size = "md",
  showTagline = false,
  className,
}: StudioLogoProps) {
  const isWhite = variant === "white";
  const isCompact = variant === "compact";

  const iconSizes = { sm: 32, md: 40, lg: 52, xl: 68 };
  const textSizes = { sm: "text-base", md: "text-lg", lg: "text-2xl", xl: "text-3xl" };
  const subSizes  = { sm: "text-[9px]", md: "text-[10px]", lg: "text-xs", xl: "text-sm" };
  const iconSize  = iconSizes[size];

  // TechYanshi "TY" monogram icon
  const fill   = isWhite ? "rgba(255,255,255,0.15)" : "#1264D8";
  const accent = isWhite ? "white"                  : "#7EC8FD";
  const text1  = "white";

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* TY Monogram Icon */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="TechYanshi Business Suite logo"
      >
        <rect width="48" height="48" rx="11" fill={fill === "rgba(255,255,255,0.15)" ? fill : "#1264D8"} />

        {/* "T" */}
        <line x1="8"  y1="13" x2="23" y2="13" stroke={text1} strokeWidth="3.2" strokeLinecap="round" />
        <line x1="15.5" y1="13" x2="15.5" y2="30" stroke={text1} strokeWidth="3.2" strokeLinecap="round" />

        {/* "Y" */}
        <line x1="26" y1="13" x2="32" y2="22" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
        <line x1="40" y1="13" x2="32" y2="22" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />
        <line x1="32" y1="22" x2="32" y2="30" stroke={accent} strokeWidth="3.2" strokeLinecap="round" />

        {/* Underline bar */}
        <line x1="8" y1="36" x2="40" y2="36" stroke={accent} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
      </svg>

      {!isCompact && (
        <div className="flex flex-col leading-none">
          <span className={cn(textSizes[size], "font-extrabold tracking-tight", isWhite ? "text-white" : "text-navy")}>
            TechYanshi
          </span>
          <span className={cn(subSizes[size], "font-semibold tracking-wide uppercase", isWhite ? "text-white/70" : "text-primary-blue")}>
            Business Suite
          </span>
          {showTagline && (
            <span className={cn("text-[9px] font-normal mt-0.5", isWhite ? "text-white/50" : "text-muted-foreground")}>
              Your Business. In Control.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
