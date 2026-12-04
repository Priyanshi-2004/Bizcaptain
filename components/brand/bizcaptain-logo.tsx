import React from "react";
import { cn } from "@/lib/utils";

interface BizCaptainLogoProps {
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
}: BizCaptainLogoProps) {
  const isWhite = variant === "white";
  const isCompact = variant === "compact";

  const iconSizes = { sm: 32, md: 40, lg: 52, xl: 68 };
  const textSizes = { sm: "text-lg", md: "text-xl", lg: "text-2xl", xl: "text-3xl" };
  const iconSize = iconSizes[size];

  // Colors
  const wheelColor   = isWhite ? "white"         : "#1264D8";
  const barColor1    = isWhite ? "white"          : "#1264D8";
  const barColor2    = isWhite ? "rgba(255,255,255,0.8)" : "#168BFF";
  const barColor3    = isWhite ? "rgba(255,255,255,0.6)" : "#7EC8FD";
  const waveColor    = isWhite ? "rgba(255,255,255,0.4)" : "#168BFF";
  const spokeColor   = isWhite ? "rgba(255,255,255,0.7)" : "#0d4fa8";

  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      {/* Ship Wheel + Bar Chart Icon */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="BizCaptain logo"
      >
        {/* ── Outer rim of ship wheel ── */}
        <circle cx="32" cy="30" r="22" stroke={wheelColor} strokeWidth="3" fill="none" />

        {/* ── Hub (center circle) ── */}
        <circle cx="32" cy="30" r="6" fill={wheelColor} />

        {/* ── 8 spokes ── */}
        {[0,45,90,135,180,225,270,315].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const x1 = 32 + 7 * Math.cos(rad);
          const y1 = 30 + 7 * Math.sin(rad);
          const x2 = 32 + 20 * Math.cos(rad);
          const y2 = 30 + 20 * Math.sin(rad);
          return (
            <line
              key={i}
              x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={i % 2 === 0 ? wheelColor : spokeColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          );
        })}

        {/* ── 8 grip knobs at rim tips ── */}
        {[0,45,90,135,180,225,270,315].map((angle, i) => {
          const rad = (angle * Math.PI) / 180;
          const cx = 32 + 22 * Math.cos(rad);
          const cy = 30 + 22 * Math.sin(rad);
          return <circle key={i} cx={cx} cy={cy} r="2.8" fill={wheelColor} />;
        })}

        {/* ── Bar chart inside hub area (3 mini bars) ── */}
        {/* bar 1 — left, short */}
        <rect x="27.5" y="29" width="2.5" height="4" rx="0.5" fill={barColor3} />
        {/* bar 2 — center, tallest */}
        <rect x="30.5" y="26.5" width="2.5" height="6.5" rx="0.5" fill={barColor2} />
        {/* bar 3 — right, medium */}
        <rect x="33.5" y="27.5" width="2.5" height="5.5" rx="0.5" fill={barColor1} />

        {/* ── Wave beneath wheel ── */}
        <path
          d="M12 54 Q17 50 22 54 Q27 58 32 54 Q37 50 42 54 Q47 58 52 54"
          stroke={waveColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M18 59 Q23 55 28 59 Q33 63 38 59 Q43 55 48 59"
          stroke={waveColor}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
          opacity="0.5"
        />
      </svg>

      {!isCompact && (
        <div className="flex flex-col leading-none">
          <span
            className={cn(
              textSizes[size],
              "font-extrabold tracking-tight",
              isWhite ? "text-white" : "text-navy"
            )}
          >
            BizCaptain
          </span>
          {showTagline && (
            <span
              className={cn(
                "text-xs font-normal mt-0.5",
                isWhite ? "text-white/60" : "text-muted-foreground"
              )}
            >
              by TechYanshi
            </span>
          )}
        </div>
      )}
    </div>
  );
}
