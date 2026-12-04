import { cn } from "@/lib/utils";
import type { Enquiry } from "@/types/database";

const CONFIG: Record<Enquiry["status"], { label: string; className: string }> = {
  new:        { label: "New",        className: "bg-blue-100 text-blue-700" },
  contacted:  { label: "Contacted",  className: "bg-yellow-100 text-yellow-700" },
  follow_up:  { label: "Follow up",  className: "bg-orange-100 text-orange-700" },
  converted:  { label: "Converted",  className: "bg-emerald-100 text-emerald-700" },
  closed:     { label: "Closed",     className: "bg-slate-100 text-slate-500" },
};

export function EnquiryStatusBadge({ status }: { status: Enquiry["status"] }) {
  const c = CONFIG[status] ?? CONFIG.new;
  return (
    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", c.className)}>
      {c.label}
    </span>
  );
}
